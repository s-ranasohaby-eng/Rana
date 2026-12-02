const { contextBridge, ipcRenderer } = require('electron');
const OUT = ['rana:clickable', 'rana:rate', 'rana:setting', 'rana:quit', 'rana:sign-open', 'rana:sign-submit', 'rana:sign-cancel', 'rana:update-check', 'rana:update-apply', 'rana:windows-on'];
const IN  = ['rana:cursor', 'rana:display', 'rana:settings', 'rana:power', 'rana:panel', 'rana:idle', 'rana:task', 'rana:update', 'rana:windows', 'rana:app'];
contextBridge.exposeInMainWorld('rana', {
  send: (ch, data) => { if (OUT.includes(ch)) ipcRenderer.send(ch, data); },
  on: (ch, cb) => { if (IN.includes(ch)) ipcRenderer.on(ch, (_e, d) => cb(d)); }
});
