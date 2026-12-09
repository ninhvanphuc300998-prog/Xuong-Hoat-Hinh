'use strict';
// Các kênh giọng đọc miễn phí cho bản ứng dụng máy tính. Chạy trong tiến trình chính (Node),
// nên không bị giới hạn CORS và đặt được tiêu đề riêng cho kết nối.
const crypto = require('crypto');
const os = require('os');
const fs = require('fs');
const path = require('path');
const { execFile } = require('child_process');
let WebSocket = null;
try { WebSocket = require('ws'); } catch (e) { /* báo lỗi khi dùng */ }

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36 Edg/130.0.0.0';

/* ---------- Microsoft Edge "Đọc to" (giọng Neural, miễn phí) ----------
   Giao thức không chính thức của Edge. Hằng số dưới đây có thể phải cập nhật nếu Microsoft đổi. */
const EDGE_TOKEN = '6A5AA1D4EAFF4E9FB37E23D68491D6F4';
const EDGE_VER = '1-130.0.2849.68';
const edgeUrl = () => process.env.XHH_EDGE_URL || 'wss://speech.platform.bing.com/consumer/speech/synthesize/readaloud/edge/v1';

function secMsGec(nowMs) {
  let s = Math.floor((nowMs || Date.now()) / 1000) + 11644473600; // giây theo lịch Windows
  s -= s % 300;                                                     // làm tròn xuống 5 phút
  const ticks = (BigInt(s) * 10000000n).toString();
  return crypto.createHash('sha256').update(ticks + EDGE_TOKEN, 'ascii').digest('hex').toUpperCase();
}
const xmlEsc = (t) => String(t).replace(/[<>&'"]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' }[c]));
function edgeTs() {
  const d = new Date(), D = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    M = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], p = (n) => String(n).padStart(2, '0');
  return `${D[d.getUTCDay()]} ${M[d.getUTCMonth()]} ${p(d.getUTCDate())} ${d.getUTCFullYear()} ${p(d.getUTCHours())}:${p(d.getUTCMinutes())}:${p(d.getUTCSeconds())} GMT+0000 (Coordinated Universal Time)`;
}
function edgeTts(o) {
  return new Promise((resolve, reject) => {
    if (!WebSocket) return reject(new Error('Thiếu thư viện ws. Hãy chạy npm install.'));
    const voice = o.voice || 'vi-VN-HoaiMyNeural';
    const m = /^([a-z]{2,3}-[A-Za-z]{2,4})-(.+)$/.exec(voice);
    if (!m) return reject(new Error('Tên giọng Edge không hợp lệ: ' + voice));
    const rate = Math.max(-50, Math.min(100, Math.round(((o.speed || 1) - 1) * 100)));
    const id = crypto.randomBytes(16).toString('hex');
    const url = edgeUrl() + '?TrustedClientToken=' + EDGE_TOKEN + '&Sec-MS-GEC=' + secMsGec() + '&Sec-MS-GEC-Version=' + EDGE_VER + '&ConnectionId=' + id;
    const ws = new WebSocket(url, {
      headers: {
        Pragma: 'no-cache', 'Cache-Control': 'no-cache',
        Origin: 'chrome-extension://jdiccldimpdaibmpdkjnbmckianbfold',
        'Accept-Encoding': 'gzip, deflate, br', 'Accept-Language': 'en-US,en;q=0.9',
        'User-Agent': UA, Cookie: 'muid=' + crypto.randomBytes(16).toString('hex').toUpperCase() + ';'
      }
    });
    const chunks = [];
    let done = false;
    const fail = (e) => {
      if (done) return; done = true; clearTimeout(timer);
      try { ws.terminate(); } catch (_) {}
      const msg = String((e && e.message) || e);
      reject(new Error(/403|401/.test(msg) ? 'Dịch vụ Edge từ chối kết nối (có thể Microsoft đã đổi cách xác thực). Hãy dùng giọng khác hoặc cập nhật ứng dụng.' : msg));
    };
    const timer = setTimeout(() => fail(new Error('Hết thời gian chờ dịch vụ Edge')), 25000);
    ws.on('open', () => {
      ws.send('X-Timestamp:' + edgeTs() + '\r\nContent-Type:application/json; charset=utf-8\r\nPath:speech.config\r\n\r\n' +
        '{"context":{"synthesis":{"audio":{"metadataoptions":{"sentenceBoundaryEnabled":"false","wordBoundaryEnabled":"false"},"outputFormat":"audio-24khz-48kbitrate-mono-mp3"}}}}\r\n');
      ws.send('X-RequestId:' + id + '\r\nContent-Type:application/ssml+xml\r\nX-Timestamp:' + edgeTs() + 'Z\r\nPath:ssml\r\n\r\n' +
        "<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='" + m[1] + "'>" +
        "<voice name='Microsoft Server Speech Text to Speech Voice (" + m[1] + ', ' + m[2] + ")'>" +
        "<prosody pitch='+0Hz' rate='" + (rate >= 0 ? '+' : '') + rate + "%' volume='+0%'>" + xmlEsc(o.text) + '</prosody></voice></speak>');
    });
    ws.on('message', (data, isBinary) => {
      if (!isBinary) {
        if (/Path:turn\.end/.test(data.toString())) {
          if (done) return; done = true; clearTimeout(timer);
          try { ws.close(); } catch (_) {}
          if (chunks.length) resolve({ data: Buffer.concat(chunks), mime: 'audio/mpeg' });
          else reject(new Error('Dịch vụ Edge không trả về âm thanh'));
        }
        return;
      }
      const buf = Buffer.isBuffer(data) ? data : Buffer.from(data);
      if (buf.length < 2) return;
      const hl = buf.readUInt16BE(0);
      if (/Path:audio/.test(buf.subarray(2, 2 + hl).toString())) {
        const body = buf.subarray(2 + hl);
        if (body.length) chunks.push(body);
      }
    });
    ws.on('error', fail);
    ws.on('close', () => { if (!done) fail(new Error('Dịch vụ Edge đóng kết nối sớm')); });
  });
}

/* ---------- Google Dịch đọc và StreamElements (miễn phí, không chính thức) ---------- */
function chunkText(t, n) {
  const out = []; let cur = '';
  String(t).split(/(\s+)/).forEach((w) => { if (cur && (cur + w).length > n) { out.push(cur.trim()); cur = w; } else cur += w; });
  if (cur.trim()) out.push(cur.trim());
  return out.length ? out : [String(t).slice(0, n)];
}
async function getAudio(url, headers) {
  const r = await fetch(url, { headers });
  if (!r.ok) throw new Error('HTTP ' + r.status);
  return Buffer.from(await r.arrayBuffer());
}
async function gtransTts(o) {
  const tl = o.voice || 'vi', bufs = [];
  for (const part of chunkText(o.text, 190)) {
    bufs.push(await getAudio('https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=' + encodeURIComponent(tl) + '&q=' + encodeURIComponent(part) + (o.speed && o.speed < 0.9 ? '&ttsspeed=0.5' : ''),
      { 'User-Agent': UA, Referer: 'https://translate.google.com/' }).catch((e) => { throw new Error('Google Dịch: ' + e.message); }));
  }
  return { data: Buffer.concat(bufs), mime: 'audio/mpeg' };
}
async function streamelTts(o) {
  const voice = o.voice || 'Brian', bufs = [];
  for (const part of chunkText(o.text, 450)) {
    bufs.push(await getAudio('https://api.streamelements.com/kappa/v2/speech?voice=' + encodeURIComponent(voice) + '&text=' + encodeURIComponent(part), { 'User-Agent': UA })
      .catch((e) => { throw new Error('StreamElements: ' + e.message); }));
  }
  return { data: Buffer.concat(bufs), mime: 'audio/mpeg' };
}

/* ---------- Giọng của hệ điều hành (Windows SAPI và OneCore, macOS say, Linux espeak-ng) ---------- */
const defaultRun = (file, args, opt) => new Promise((resolve, reject) => {
  const child = execFile(file, args, { env: Object.assign({}, process.env, (opt && opt.env) || {}), windowsHide: true, timeout: 90000, maxBuffer: 64 * 1024 * 1024, encoding: 'utf8' },
    (err, stdout, stderr) => err ? reject(new Error((stderr || err.message || '').toString().trim().slice(0, 300) || 'Lỗi chạy lệnh')) : resolve({ stdout }));
  if (opt && opt.input != null) child.stdin.end(opt.input);
});
const PS_HEAD = '[Console]::OutputEncoding=[Text.Encoding]::UTF8;$ErrorActionPreference="Stop";';
const PS_LIST = PS_HEAD + 'Add-Type -AssemblyName System.Speech;$s=New-Object System.Speech.Synthesis.SpeechSynthesizer;' +
  '$s.GetInstalledVoices()|%{"sapi|"+$_.VoiceInfo.Name+"|"+$_.VoiceInfo.Culture.Name};' +
  'try{[void][Windows.Media.SpeechSynthesis.SpeechSynthesizer,Windows.Media.SpeechSynthesis,ContentType=WindowsRuntime];' +
  '[Windows.Media.SpeechSynthesis.SpeechSynthesizer]::AllVoices|%{"onecore|"+$_.DisplayName+"|"+$_.Language}}catch{}';
const PS_SAPI = PS_HEAD + 'Add-Type -AssemblyName System.Speech;$s=New-Object System.Speech.Synthesis.SpeechSynthesizer;' +
  'if($env:XHH_VOICE){try{$s.SelectVoice($env:XHH_VOICE)}catch{}};$s.Rate=[int]$env:XHH_RATE;$s.SetOutputToWaveFile($env:XHH_OUT);$s.Speak($env:XHH_TEXT);$s.Dispose()';
const PS_ONECORE = PS_HEAD + 'Add-Type -AssemblyName System.Runtime.WindowsRuntime;' +
  '[void][Windows.Media.SpeechSynthesis.SpeechSynthesizer,Windows.Media.SpeechSynthesis,ContentType=WindowsRuntime];' +
  '[void][Windows.Storage.Streams.DataReader,Windows.Storage.Streams,ContentType=WindowsRuntime];' +
  '$gen=([System.WindowsRuntimeSystemExtensions].GetMethods()|?{$_.Name -eq "AsTask" -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq "IAsyncOperation`1"})[0];' +
  'function Aw($op,$t){$m=$gen.MakeGenericMethod($t);$k=$m.Invoke($null,@($op));[void]$k.Wait(-1);$k.Result};' +
  '$syn=New-Object Windows.Media.SpeechSynthesis.SpeechSynthesizer;' +
  '$v=[Windows.Media.SpeechSynthesis.SpeechSynthesizer]::AllVoices|?{$_.DisplayName -eq $env:XHH_VOICE}|select -First 1;if($v){$syn.Voice=$v};' +
  'try{$syn.Options.SpeakingRate=[double]$env:XHH_SPEED}catch{};' +
  '$st=Aw ($syn.SynthesizeTextToStreamAsync($env:XHH_TEXT)) ([Windows.Media.SpeechSynthesis.SpeechSynthesisStream]);' +
  '$sz=[uint32]$st.Size;$rd=New-Object Windows.Storage.Streams.DataReader($st.GetInputStreamAt(0));[void](Aw ($rd.LoadAsync($sz)) ([uint32]));' +
  '$b=New-Object byte[] $sz;$rd.ReadBytes($b);[System.IO.File]::WriteAllBytes($env:XHH_OUT,$b)';

function parseWinVoices(out) {
  return String(out).split(/\r?\n/).map((l) => l.trim()).filter(Boolean).map((l) => l.split('|')).filter((a) => a.length >= 3)
    .map(([kind, name, lang]) => kind === 'onecore'
      ? { id: 'onecore:' + name, name, lang, note: 'Windows, tự nhiên' }
      : { id: name, name, lang, note: 'Windows' });
}
function parseSayVoices(out) {
  return String(out).split(/\r?\n/).map((l) => /^(.+?)\s+([a-z]{2,3}[_-][A-Za-z0-9]{2,4})\s+#/.exec(l)).filter(Boolean)
    .map((m) => ({ id: m[1].trim(), name: m[1].trim(), lang: m[2].replace('_', '-'), note: 'macOS' }));
}
function parseEspeakVoices(out) {
  return String(out).split(/\r?\n/).slice(1).map((l) => l.trim().split(/\s+/)).filter((a) => a.length >= 4)
    .map((a) => ({ id: a[1], name: a[3].replace(/_/g, ' '), lang: a[1], note: 'espeak-ng' }));
}
async function listSysVoices(deps) {
  const platform = (deps && deps.platform) || process.platform, run = (deps && deps.run) || defaultRun;
  if (platform === 'win32') return parseWinVoices((await run('powershell.exe', ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-Command', PS_LIST])).stdout);
  if (platform === 'darwin') return parseSayVoices((await run('say', ['-v', '?'])).stdout);
  try { return parseEspeakVoices((await run('espeak-ng', ['--voices'])).stdout); } catch (e) { return []; }
}
async function sysTts(o, deps) {
  const platform = (deps && deps.platform) || process.platform, run = (deps && deps.run) || defaultRun;
  const out = path.join(os.tmpdir(), 'xhh_' + crypto.randomBytes(6).toString('hex') + '.wav');
  const speed = o.speed || 1;
  try {
    if (platform === 'win32') {
      const onecore = /^onecore:/.test(o.voice || '');
      const env = { XHH_VOICE: String(o.voice || '').replace(/^onecore:/, ''), XHH_TEXT: o.text, XHH_OUT: out, XHH_RATE: String(Math.max(-10, Math.min(10, Math.round((speed - 1) * 10)))), XHH_SPEED: String(Math.max(0.5, Math.min(2, speed))) };
      await run('powershell.exe', ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-Command', onecore ? PS_ONECORE : PS_SAPI], { env });
    } else if (platform === 'darwin') {
      const args = ['-r', String(Math.round(175 * speed)), '-o', out, '--data-format=LEI16@24000'];
      if (o.voice) args.unshift('-v', o.voice);
      await run('say', args, { input: o.text });
    } else {
      await run('espeak-ng', ['-v', o.voice || 'vi', '-s', String(Math.round(160 * speed)), '-w', out, '--stdin'], { input: o.text });
    }
    return { data: fs.readFileSync(out), mime: 'audio/wav' };
  } catch (e) {
    throw new Error('Giọng hệ thống: ' + (e.message || e) + (platform === 'linux' ? ' (cần cài espeak-ng)' : ''));
  } finally { try { fs.unlinkSync(out); } catch (_) {} }
}

async function synth(engine, o) {
  if (!o || !o.text) throw new Error('Không có nội dung để đọc');
  if (engine === 'edge') return edgeTts(o);
  if (engine === 'gtrans') return gtransTts(o);
  if (engine === 'streamel') return streamelTts(o);
  if (engine === 'sys') return sysTts(o);
  throw new Error('Kênh giọng không hỗ trợ: ' + engine);
}
module.exports = { synth, listSysVoices, sysTts, edgeTts, gtransTts, streamelTts, secMsGec, parseWinVoices, parseSayVoices, parseEspeakVoices, chunkText };
