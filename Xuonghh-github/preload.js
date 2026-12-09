// Đánh dấu cho giao diện biết đang chạy trong ứng dụng máy tính và cầu nối tới các kênh giọng đọc + kho file cục bộ + FFmpeg.
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('desktopApp', {
  isDesktop: true,
  platform: process.platform,
  tts: (engine, opts) => ipcRenderer.invoke('tts', engine, opts),
  sysVoices: () => ipcRenderer.invoke('sysVoices'),
  copyText: (text) => ipcRenderer.invoke('clipboard:write', text),
  googleAuth: {
    status: () => ipcRenderer.invoke('googleAuth:status'),
    signIn: (opts) => ipcRenderer.invoke('googleAuth:signIn', opts),
    getToken: () => ipcRenderer.invoke('googleAuth:getToken'),
    signOut: () => ipcRenderer.invoke('googleAuth:signOut')
  },
  fs: {
    getWorkspace: () => ipcRenderer.invoke('fs:getWorkspace'),
    chooseWorkspace: () => ipcRenderer.invoke('fs:chooseWorkspace'),
    openFolder: (sub) => ipcRenderer.invoke('fs:openFolder', sub),
    scanAssets: () => ipcRenderer.invoke('fs:scanAssets'),
    saveAsset: (sub, fileName, data) => ipcRenderer.invoke('fs:saveAsset', sub, fileName, data),
    deleteAsset: (sub, fileName) => ipcRenderer.invoke('fs:deleteAsset', sub, fileName),
    readFile: (sub, fileName) => ipcRenderer.invoke('fs:readFile', sub, fileName),
    findVoice: (uid) => ipcRenderer.invoke('fs:findVoice', uid),
    saveVoice: (uid, data, mime) => ipcRenderer.invoke('fs:saveVoice', uid, data, mime),
    loadProject: () => ipcRenderer.invoke('fs:loadProject'),
    saveProject: (data) => ipcRenderer.invoke('fs:saveProject', data),
    loadAiConfig: () => ipcRenderer.invoke('fs:loadAiConfig'),
    saveAiConfig: (data) => ipcRenderer.invoke('fs:saveAiConfig', data),
    onInboxScript: (cb) => {
      const handler = (_e, payload) => cb(payload);
      ipcRenderer.on('fs:inboxScript', handler);
      return () => ipcRenderer.removeListener('fs:inboxScript', handler);
    }
  },
  ffmpeg: {
    beginExport: (opts) => ipcRenderer.invoke('ffmpeg:beginExport', opts),
    beginShot: (opts) => ipcRenderer.invoke('ffmpeg:beginShot', opts),
    writeFrame: (opts) => ipcRenderer.invoke('ffmpeg:writeFrame', opts),
    endShot: (opts) => ipcRenderer.invoke('ffmpeg:endShot', opts),
    finishExport: (opts) => ipcRenderer.invoke('ffmpeg:finishExport', opts),
    cancelExport: (opts) => ipcRenderer.invoke('ffmpeg:cancelExport', opts)
  }
});