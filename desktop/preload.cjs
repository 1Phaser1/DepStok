const { contextBridge } = require('electron');

contextBridge.exposeInMainWorld('depoStokDesktop', {
  platform: process.platform,
  apiBaseUrl: process.env.DEPOSTOK_API_URL
});
