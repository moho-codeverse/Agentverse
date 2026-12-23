/* Electron main process — Windows + macOS desktop app for Agentverse — Pixel Office.
   Dev:  npm i -D electron electron-builder  then  npm run electron
   Installer: npm run dist:win  /  npm run dist:mac                  */
const { app, BrowserWindow } = require("electron");
const path = require("path");
function createWindow() {
  const win = new BrowserWindow({
    width: 1100, height: 800, title: "Agentverse",
    icon: path.join(__dirname, "..", "src", "icon-512.png"),
    webPreferences: { contextIsolation: true }
  });
  win.loadFile(path.join(__dirname, "..", "src", "index.html"));
  win.setMenuBarVisibility(false);
}
app.whenReady().then(createWindow);
app.on("window-all-closed", () => { if (process.platform !== "darwin") app.quit(); });
app.on("activate", () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
