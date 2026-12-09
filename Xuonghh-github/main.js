// Vỏ ứng dụng máy tính (Electron) cho Xưởng Hoạt Hình.
// Chỉ nạp file giao diện nằm trong ứng dụng, không nạp trang web nào khác.
const { app, BrowserWindow, Menu, shell, session, ipcMain, dialog, clipboard } = require('electron');
const engines = require('./tts-engines');
const path = require('path');
const fs = require('fs');
const os = require('os');
const http = require('http');
const https = require('https');
const crypto = require('crypto');
const { spawn } = require('child_process');
const { pathToFileURL } = require('url');
const ffmpegPath = require('ffmpeg-static').replace('app.asar', 'app.asar.unpacked');

// Cho phép phát âm thanh ngay khi cần (xem trước, nghe thử giọng).
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');

const SUBDIRS = ['characters', 'sfx', 'backgrounds', 'voices', 'scripts_inbox'];
const IMG_EXT = /\.(png|jpe?g|webp|gif|svg)$/i;
const AUD_EXT = /\.(mp3|wav|ogg|m4a|aac|flac|webm|opus)$/i;
const MIME_BY_EXT = {
  '.mp3': 'audio/mpeg', '.wav': 'audio/wav', '.ogg': 'audio/ogg',
  '.m4a': 'audio/mp4', '.aac': 'audio/aac', '.flac': 'audio/flac',
  '.webm': 'audio/webm', '.opus': 'audio/opus'
};

function cfgFile(name) {
  return path.join(app.getPath('userData'), name);
}

function defaultWorkspaceDir() {
  return app.isPackaged ? path.join(app.getPath('documents'), 'XuongHoatHinh') : __dirname;
}

function getWorkspaceDir() {
  try {
    const raw = fs.readFileSync(cfgFile('xhh-workspace.json'), 'utf8');
    const saved = JSON.parse(raw).dir;
    if (saved && fs.existsSync(saved)) return saved;
  } catch (_) {}
  return defaultWorkspaceDir();
}

function ensureWorkspaceDirs(dir) {
  fs.mkdirSync(dir, { recursive: true });
  for (const s of SUBDIRS) fs.mkdirSync(path.join(dir, s), { recursive: true });
  return dir;
}

function safeSub(sub) {
  if (!SUBDIRS.includes(sub)) throw new Error('Thư mục không hợp lệ: ' + sub);
  return sub;
}

let inboxWatcher = null;
let inboxTimer = null;
function startInboxWatcher(dir, getWin) {
  if (inboxWatcher) { try { inboxWatcher.close(); } catch (_) {} inboxWatcher = null; }
  const inboxDir = path.join(dir, 'scripts_inbox');
  if (!fs.existsSync(inboxDir)) return;
  try {
    inboxWatcher = fs.watch(inboxDir, (eventType, fileName) => {
      if (!fileName || !/\.json$/i.test(fileName)) return;
      clearTimeout(inboxTimer);
      inboxTimer = setTimeout(async () => {
        const fp = path.join(inboxDir, fileName);
        if (!fs.existsSync(fp)) return;
        try {
          const content = await fs.promises.readFile(fp, 'utf8');
          const w = getWin();
          if (w && !w.isDestroyed()) {
            w.webContents.send('fs:inboxScript', { fileName, content });
          }
        } catch (_) {}
      }, 500);
    });
  } catch (_) {}
}

function safeName(name) {
  const base = path.basename(String(name || '')).replace(/[<>:"/\\|?*\x00-\x1f]/g, '_');
  if (!base || base === '.' || base === '..') throw new Error('Tên file không hợp lệ');
  return base;
}

function toBuffer(data) {
  if (Buffer.isBuffer(data)) return data;
  if (data instanceof ArrayBuffer) return Buffer.from(data);
  if (ArrayBuffer.isView(data)) return Buffer.from(data.buffer, data.byteOffset, data.byteLength);
  if (typeof data === 'string') {
    const m = /^data:[^;]+;base64,(.+)$/i.exec(data);
    return Buffer.from(m ? m[1] : data, 'base64');
  }
  throw new Error('Định dạng dữ liệu không hỗ trợ');
}

function extFromMime(mime) {
  const m = String(mime || '').toLowerCase();
  if (m.includes('wav')) return '.wav';
  if (m.includes('ogg')) return '.ogg';
  if (m.includes('webm')) return '.webm';
  if (m.includes('mp4') || m.includes('m4a')) return '.m4a';
  if (m.includes('aac')) return '.aac';
  if (m.includes('flac')) return '.flac';
  return '.mp3';
}

function scanDir(dir, sub, extRe) {
  const full = path.join(dir, sub);
  if (!fs.existsSync(full)) return [];
  const entries = fs.readdirSync(full, { withFileTypes: true });
  const out = [];
  for (const ent of entries) {
    if (!ent.isFile() || !extRe.test(ent.name)) continue;
    const fp = path.join(full, ent.name);
    const st = fs.statSync(fp);
    const ext = path.extname(ent.name).toLowerCase();
    out.push({
      name: ent.name.replace(/\.[^.]+$/, ''),
      fileName: ent.name,
      ext,
      mime: MIME_BY_EXT[ext] || '',
      url: pathToFileURL(fp).href,
      mtimeMs: st.mtimeMs
    });
  }
  out.sort((a, b) => a.fileName.localeCompare(b.fileName, 'vi'));
  return out;
}

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  let win = null;
  app.on('second-instance', () => {
    if (win) { if (win.isMinimized()) win.restore(); win.show(); win.focus(); }
  });

  function createWindow() {
    win = new BrowserWindow({
      width: 1400,
      height: 900,
      minWidth: 1000,
      minHeight: 680,
      show: true,
      title: 'Xưởng Hoạt Hình',
      backgroundColor: '#1d1a16',
      autoHideMenuBar: true,
      webPreferences: {
        preload: path.join(__dirname, 'preload.js'),
        contextIsolation: true,
        nodeIntegration: false,
        sandbox: true,
        // Ứng dụng chỉ chạy nội dung cục bộ. Tắt webSecurity để gọi được API AI/giọng đọc
        // (Gemini, OpenAI, ElevenLabs, Azure...) mà không vướng CORS của trình duyệt.
        webSecurity: false,
        // Không làm chậm khi cửa sổ bị che hoặc thu nhỏ lúc đang xuất video.
        backgroundThrottling: false
      }
    });
    win.center();
    win.loadFile(path.join(__dirname, 'app', 'index.html'));
    win.once('ready-to-show', () => {
      win.center();
      win.show();
      win.focus();
    });
    win.webContents.on('did-fail-load', (e, code, desc) => {
      console.error('Lỗi tải giao diện:', code, desc);
    });
    win.webContents.on('console-message', (e, level, msg, line, src) => {
      if (level >= 2) console.error('[Renderer]', msg, 'at', src + ':' + line);
    });
    win.webContents.setWindowOpenHandler(({ url }) => { shell.openExternal(url); return { action: 'deny' }; });
    win.webContents.on('will-navigate', (e, url) => {
      if (!url.startsWith('file://')) { e.preventDefault(); shell.openExternal(url); }
    });
    win.on('closed', () => { win = null; });
  }

  // Giọng đọc miễn phí (Edge, hệ điều hành, Google Dịch, StreamElements)
  ipcMain.handle('tts', async (e, engine, opts) => { const r = await engines.synth(engine, opts); return { data: r.data, mime: r.mime }; });
  ipcMain.handle('sysVoices', async () => { try { return await engines.listSysVoices(); } catch (err) { return []; } });

  // Quản lý kho file trực tiếp trên ổ cứng
  ipcMain.handle('fs:getWorkspace', async () => {
    const dir = ensureWorkspaceDirs(getWorkspaceDir());
    return { dir };
  });

  ipcMain.handle('fs:chooseWorkspace', async () => {
    const res = await dialog.showOpenDialog(win, {
      title: 'Chọn thư mục kho dự án (chứa characters, sfx, backgrounds, voices)',
      defaultPath: getWorkspaceDir(),
      properties: ['openDirectory', 'createDirectory']
    });
    if (res.canceled || !res.filePaths.length) return { canceled: true };
    const dir = ensureWorkspaceDirs(res.filePaths[0]);
    fs.writeFileSync(cfgFile('xhh-workspace.json'), JSON.stringify({ dir }, null, 2), 'utf8');
    startInboxWatcher(dir, () => win);
    return { canceled: false, dir };
  });

  ipcMain.handle('fs:openFolder', async (e, sub) => {
    const dir = ensureWorkspaceDirs(getWorkspaceDir());
    const target = sub ? path.join(dir, safeSub(sub)) : dir;
    await shell.openPath(target);
    return target;
  });

  ipcMain.handle('fs:scanAssets', async () => {
    const dir = ensureWorkspaceDirs(getWorkspaceDir());
    return {
      dir,
      characters: scanDir(dir, 'characters', IMG_EXT),
      backgrounds: scanDir(dir, 'backgrounds', IMG_EXT),
      sfx: scanDir(dir, 'sfx', AUD_EXT)
    };
  });

  ipcMain.handle('fs:saveAsset', async (e, sub, fileName, data) => {
    const dir = ensureWorkspaceDirs(getWorkspaceDir());
    const s = safeSub(sub);
    const fn = safeName(fileName);
    const fp = path.join(dir, s, fn);
    await fs.promises.writeFile(fp, toBuffer(data));
    return { fileName: fn, url: pathToFileURL(fp).href };
  });

  ipcMain.handle('fs:deleteAsset', async (e, sub, fileName) => {
    const dir = ensureWorkspaceDirs(getWorkspaceDir());
    const fp = path.join(dir, safeSub(sub), safeName(fileName));
    if (fs.existsSync(fp)) await fs.promises.unlink(fp);
    return true;
  });

  ipcMain.handle('fs:readFile', async (e, sub, fileName) => {
    const dir = ensureWorkspaceDirs(getWorkspaceDir());
    const fp = path.join(dir, safeSub(sub), safeName(fileName));
    if (!fs.existsSync(fp)) return null;
    return await fs.promises.readFile(fp);
  });

  ipcMain.handle('fs:findVoice', async (e, uid) => {
    const dir = ensureWorkspaceDirs(getWorkspaceDir());
    const cleanUid = safeName(uid);
    const vdir = path.join(dir, 'voices');
    if (!fs.existsSync(vdir)) return null;
    for (const ext of ['.mp3', '.wav', '.ogg', '.webm', '.m4a']) {
      const fp = path.join(vdir, cleanUid + ext);
      if (fs.existsSync(fp)) {
        const data = await fs.promises.readFile(fp);
        return { data, mime: MIME_BY_EXT[ext] || 'audio/mpeg', fileName: cleanUid + ext };
      }
    }
    return null;
  });

  ipcMain.handle('fs:saveVoice', async (e, uid, data, mime) => {
    const dir = ensureWorkspaceDirs(getWorkspaceDir());
    const cleanUid = safeName(uid);
    const ext = extFromMime(mime);
    const vdir = path.join(dir, 'voices');
    for (const oldExt of ['.mp3', '.wav', '.ogg', '.webm', '.m4a']) {
      if (oldExt !== ext) {
        const oldFp = path.join(vdir, cleanUid + oldExt);
        if (fs.existsSync(oldFp)) try { fs.unlinkSync(oldFp); } catch (_) {}
      }
    }
    const fp = path.join(vdir, cleanUid + ext);
    await fs.promises.writeFile(fp, toBuffer(data));
    return { fileName: cleanUid + ext };
  });

  ipcMain.handle('fs:loadProject', async () => {
    const dir = ensureWorkspaceDirs(getWorkspaceDir());
    const fp = path.join(dir, 'project.json');
    if (!fs.existsSync(fp)) return null;
    try {
      return JSON.parse(await fs.promises.readFile(fp, 'utf8'));
    } catch (_) {
      return null;
    }
  });

  ipcMain.handle('fs:saveProject', async (e, data) => {
    const dir = ensureWorkspaceDirs(getWorkspaceDir());
    const fp = path.join(dir, 'project.json');
    const tmp = fp + '.tmp';
    await fs.promises.writeFile(tmp, JSON.stringify(data, null, 2), 'utf8');
    await fs.promises.rename(tmp, fp);
    return true;
  });

  ipcMain.handle('fs:loadAiConfig', async () => {
    const fp = cfgFile('xhh-ai.json');
    if (!fs.existsSync(fp)) return null;
    try { return JSON.parse(await fs.promises.readFile(fp, 'utf8')); } catch (_) { return null; }
  });

  ipcMain.handle('fs:saveAiConfig', async (e, data) => {
    await fs.promises.writeFile(cfgFile('xhh-ai.json'), JSON.stringify(data, null, 2), 'utf8');
    return true;
  });

  ipcMain.handle('clipboard:write', async (e, text) => {
    clipboard.writeText(String(text || ''));
    return true;
  });

  // Google OAuth 2.0 (PKCE + loopback) cho Gemini API
  function loadGoogleAuth() {
    try { return JSON.parse(fs.readFileSync(cfgFile('xhh-google-oauth.json'), 'utf8')); } catch (_) { return {}; }
  }
  function saveGoogleAuth(obj) {
    fs.writeFileSync(cfgFile('xhh-google-oauth.json'), JSON.stringify(obj, null, 2), 'utf8');
  }
  function httpsPostForm(urlStr, params) {
    return new Promise((resolve, reject) => {
      const body = new URLSearchParams(params).toString();
      const u = new URL(urlStr);
      const req = https.request({
        hostname: u.hostname,
        path: u.pathname + u.search,
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'Content-Length': Buffer.byteLength(body) }
      }, res => {
        let data = '';
        res.on('data', d => { data += d; });
        res.on('end', () => {
          let j = null; try { j = JSON.parse(data); } catch (_) {}
          if (res.statusCode >= 200 && res.statusCode < 300 && j) resolve(j);
          else reject(new Error((j && (j.error_description || j.error)) || ('HTTP ' + res.statusCode)));
        });
      });
      req.on('error', reject);
      req.write(body);
      req.end();
    });
  }
  function httpsGetJson(urlStr, token) {
    return new Promise((resolve, reject) => {
      const u = new URL(urlStr);
      const req = https.request({
        hostname: u.hostname,
        path: u.pathname + u.search,
        method: 'GET',
        headers: { Authorization: 'Bearer ' + token }
      }, res => {
        let data = '';
        res.on('data', d => { data += d; });
        res.on('end', () => {
          try { resolve(JSON.parse(data)); } catch (_) { resolve({}); }
        });
      });
      req.on('error', reject);
      req.end();
    });
  }

  ipcMain.handle('googleAuth:status', async () => {
    const g = loadGoogleAuth();
    return {
      signedIn: !!(g.accessToken || g.refreshToken),
      email: g.email || '',
      clientId: g.clientId || '',
      hasSecret: !!g.clientSecret
    };
  });

  ipcMain.handle('googleAuth:signOut', async () => {
    const g = loadGoogleAuth();
    saveGoogleAuth({ clientId: g.clientId || '', clientSecret: g.clientSecret || '' });
    return { signedIn: false };
  });

  ipcMain.handle('googleAuth:getToken', async () => {
    const g = loadGoogleAuth();
    if (!g.accessToken && !g.refreshToken) throw new Error('Chưa đăng nhập Google');
    if (g.accessToken && g.expiresAt && Date.now() < g.expiresAt - 60000) return g.accessToken;
    if (!g.refreshToken || !g.clientId) {
      if (g.accessToken) return g.accessToken;
      throw new Error('Phiên Google hết hạn, hãy đăng nhập lại');
    }
    const form = {
      client_id: g.clientId,
      grant_type: 'refresh_token',
      refresh_token: g.refreshToken
    };
    if (g.clientSecret) form.client_secret = g.clientSecret;
    const tok = await httpsPostForm('https://oauth2.googleapis.com/token', form);
    g.accessToken = tok.access_token;
    g.expiresAt = Date.now() + (Number(tok.expires_in) || 3600) * 1000;
    saveGoogleAuth(g);
    return g.accessToken;
  });

  ipcMain.handle('googleAuth:signIn', async (e, { clientId, clientSecret }) => {
    const cid = String(clientId || '').trim();
    const csec = String(clientSecret || '').trim();
    if (!cid) throw new Error('Hãy nhập Google OAuth Client ID trước.');
    const verifier = crypto.randomBytes(32).toString('base64url');
    const challenge = crypto.createHash('sha256').update(verifier).digest('base64url');
    const state = crypto.randomBytes(16).toString('hex');

    return await new Promise((resolve, reject) => {
      let settled = false;
      const srv = http.createServer(async (req, res) => {
        try {
          const u = new URL(req.url, 'http://127.0.0.1');
          if (u.pathname !== '/oauth2callback') { res.writeHead(404); res.end(); return; }
          const err = u.searchParams.get('error');
          if (err) throw new Error('Google từ chối: ' + err);
          if (u.searchParams.get('state') !== state) throw new Error('Sai mã state bảo mật');
          const code = u.searchParams.get('code');
          if (!code) throw new Error('Không nhận được mã xác thực');

          const port = srv.address().port;
          const form = {
            code,
            client_id: cid,
            redirect_uri: `http://127.0.0.1:${port}/oauth2callback`,
            grant_type: 'authorization_code',
            code_verifier: verifier
          };
          if (csec) form.client_secret = csec;
          const tok = await httpsPostForm('https://oauth2.googleapis.com/token', form);
          const info = await httpsGetJson('https://www.googleapis.com/oauth2/v2/userinfo', tok.access_token);
          const saved = {
            clientId: cid,
            clientSecret: csec,
            accessToken: tok.access_token,
            refreshToken: tok.refresh_token || loadGoogleAuth().refreshToken || '',
            expiresAt: Date.now() + (Number(tok.expires_in) || 3600) * 1000,
            email: info.email || ''
          };
          saveGoogleAuth(saved);
          res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
          res.end('<html><body style="font-family:sans-serif;background:#1d1a16;color:#f1e9da;text-align:center;padding:60px"><h2>Đăng nhập Google thành công!</h2><p>Bạn có thể đóng tab này và quay lại Xưởng Hoạt Hình.</p></body></html>');
          if (!settled) { settled = true; clearTimeout(timer); srv.close(); resolve({ signedIn: true, email: saved.email, clientId: cid }); }
        } catch (ex) {
          res.writeHead(400, { 'Content-Type': 'text/html; charset=utf-8' });
          res.end('<html><body style="font-family:sans-serif;padding:40px"><h3>Lỗi đăng nhập Google</h3><p>' + String(ex.message || ex) + '</p></body></html>');
          if (!settled) { settled = true; clearTimeout(timer); srv.close(); reject(ex); }
        }
      });
      const timer = setTimeout(() => {
        if (!settled) { settled = true; try { srv.close(); } catch (_) {} reject(new Error('Hết thời gian chờ đăng nhập Google (3 phút).')); }
      }, 180000);
      srv.listen(0, '127.0.0.1', () => {
        const port = srv.address().port;
        const authUrl = 'https://accounts.google.com/o/oauth2/v2/auth?' + new URLSearchParams({
          client_id: cid,
          redirect_uri: `http://127.0.0.1:${port}/oauth2callback`,
          response_type: 'code',
          scope: 'openid email https://www.googleapis.com/auth/cloud-platform',
          code_challenge: challenge,
          code_challenge_method: 'S256',
          access_type: 'offline',
          prompt: 'consent',
          state
        }).toString();
        shell.openExternal(authUrl);
      });
    });
  });

  // Xuất video dài shot-by-shot bằng FFmpeg
  const exportJobs = new Map();
  function runFfmpeg(args) {
    return new Promise((resolve, reject) => {
      const p = spawn(ffmpegPath, args, { windowsHide: true });
      let err = '';
      p.stderr.on('data', d => { err += d.toString(); if (err.length > 4000) err = err.slice(-4000); });
      p.on('error', reject);
      p.on('close', code => code === 0 ? resolve() : reject(new Error('FFmpeg lỗi (' + code + '): ' + err.slice(-300))));
    });
  }

  ipcMain.handle('ffmpeg:beginExport', async (e, opts) => {
    const res = await dialog.showSaveDialog(win, {
      title: 'Lưu video MP4',
      defaultPath: path.join(getWorkspaceDir(), (opts && opts.defaultName) || 'xuong-hoat-hinh.mp4'),
      filters: [{ name: 'MP4 Video', extensions: ['mp4'] }]
    });
    if (res.canceled || !res.filePath) return { canceled: true };
    const jobId = 'job_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6);
    const tempDir = path.join(os.tmpdir(), 'xhh-' + jobId);
    fs.mkdirSync(tempDir, { recursive: true });
    exportJobs.set(jobId, {
      tempDir,
      outPath: res.filePath,
      fps: Number(opts && opts.fps) || 30,
      crf: Number(opts && opts.crf) || 20,
      shots: [],
      proc: null,
      curWav: null,
      errLog: ''
    });
    return { canceled: false, jobId, outPath: res.filePath };
  });

  ipcMain.handle('ffmpeg:beginShot', async (e, { jobId, shotIndex, wavData }) => {
    const job = exportJobs.get(jobId);
    if (!job) throw new Error('Không tìm thấy phiên xuất video');
    const tag = String(shotIndex).padStart(4, '0');
    const shotMp4 = path.join(job.tempDir, 'shot_' + tag + '.mp4');
    let audioArgs;
    if (wavData) {
      const wavPath = path.join(job.tempDir, 'shot_' + tag + '.wav');
      await fs.promises.writeFile(wavPath, toBuffer(wavData));
      job.curWav = wavPath;
      audioArgs = ['-i', wavPath];
    } else {
      job.curWav = null;
      audioArgs = ['-f', 'lavfi', '-i', 'anullsrc=channel_layout=stereo:sample_rate=48000'];
    }
    const args = [
      '-y',
      '-f', 'image2pipe', '-vcodec', 'mjpeg', '-framerate', String(job.fps), '-i', 'pipe:0',
      ...audioArgs,
      '-c:v', 'libx264', '-preset', 'veryfast', '-crf', String(job.crf), '-pix_fmt', 'yuv420p',
      '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-ac', '2',
      '-shortest', '-movflags', '+faststart',
      shotMp4
    ];
    job.errLog = '';
    job.curShot = shotMp4;
    job.proc = spawn(ffmpegPath, args, { windowsHide: true });
    job.proc.stderr.on('data', d => {
      job.errLog += d.toString();
      if (job.errLog.length > 4000) job.errLog = job.errLog.slice(-4000);
    });
    job.procDone = new Promise((resolve, reject) => {
      job.proc.on('error', reject);
      job.proc.on('close', code => {
        if (code === 0) resolve();
        else reject(new Error('FFmpeg cảnh ' + (shotIndex + 1) + ' lỗi (' + code + '): ' + job.errLog.slice(-260)));
      });
    });
    return true;
  });

  ipcMain.handle('ffmpeg:writeFrame', async (e, { jobId, data }) => {
    const job = exportJobs.get(jobId);
    if (!job || !job.proc || !job.proc.stdin.writable) return false;
    const buf = toBuffer(data);
    if (!job.proc.stdin.write(buf)) {
      await new Promise(resolve => job.proc.stdin.once('drain', resolve));
    }
    return true;
  });

  ipcMain.handle('ffmpeg:endShot', async (e, { jobId }) => {
    const job = exportJobs.get(jobId);
    if (!job || !job.proc) return false;
    job.proc.stdin.end();
    await job.procDone;
    job.shots.push(job.curShot);
    if (job.curWav && fs.existsSync(job.curWav)) {
      try { fs.unlinkSync(job.curWav); } catch (_) {}
    }
    job.proc = null;
    return true;
  });

  ipcMain.handle('ffmpeg:finishExport', async (e, { jobId }) => {
    const job = exportJobs.get(jobId);
    if (!job) throw new Error('Không tìm thấy phiên xuất video');
    if (!job.shots.length) throw new Error('Chưa có cảnh nào được render.');
    const concatPath = path.join(job.tempDir, 'concat.txt');
    const lines = job.shots.map(fp => "file '" + fp.replace(/'/g, "'\\''") + "'").join('\n');
    await fs.promises.writeFile(concatPath, lines, 'utf8');
    await runFfmpeg(['-y', '-f', 'concat', '-safe', '0', '-i', concatPath, '-c', 'copy', '-movflags', '+faststart', job.outPath]);
    const outPath = job.outPath;
    const count = job.shots.length;
    try { fs.rmSync(job.tempDir, { recursive: true, force: true }); } catch (_) {}
    exportJobs.delete(jobId);
    return { outPath, count };
  });

  ipcMain.handle('ffmpeg:cancelExport', async (e, { jobId }) => {
    const job = exportJobs.get(jobId);
    if (!job) return true;
    if (job.proc) { try { job.proc.kill('SIGKILL'); } catch (_) {} }
    try { fs.rmSync(job.tempDir, { recursive: true, force: true }); } catch (_) {}
    exportJobs.delete(jobId);
    return true;
  });

  app.whenReady().then(() => {
    const wsDir = ensureWorkspaceDirs(getWorkspaceDir());
    startInboxWatcher(wsDir, () => win);
    // Cho phép micro (ghi âm giọng đọc), từ chối các quyền khác.
    session.defaultSession.setPermissionRequestHandler((wc, permission, cb) => {
      cb(permission === 'media' || permission === 'audioCapture');
    });
    Menu.setApplicationMenu(Menu.buildFromTemplate([
      { label: 'Tệp', submenu: [{ role: 'quit', label: 'Thoát' }] },
      { label: 'Chỉnh sửa', submenu: [
        { role: 'undo', label: 'Hoàn tác' }, { role: 'redo', label: 'Làm lại' }, { type: 'separator' },
        { role: 'cut', label: 'Cắt' }, { role: 'copy', label: 'Sao chép' }, { role: 'paste', label: 'Dán' }, { role: 'selectAll', label: 'Chọn tất cả' }
      ] },
      { label: 'Xem', submenu: [
        { role: 'reload', label: 'Tải lại' }, { role: 'togglefullscreen', label: 'Toàn màn hình' },
        { role: 'zoomIn', label: 'Phóng to' }, { role: 'zoomOut', label: 'Thu nhỏ' }, { role: 'resetZoom', label: 'Cỡ chuẩn' },
        { type: 'separator' }, { role: 'toggleDevTools', label: 'Công cụ nhà phát triển' }
      ] }
    ]));
    createWindow();
    app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
  });

  app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
}