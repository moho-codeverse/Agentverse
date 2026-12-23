/* Electron main process — Windows/Mac desktop window for Pixel Office.
   Setup later:  npm install  then  npm run electron
   For a real installer (.exe / .dmg) add electron-builder. */
const { app, BrowserWindow } = require("electron");
const path = require("path");
function createWindow() {
  const win = new BrowserWindow({
    width: 1100, height: 800, title: "Pixel Office",
    icon: path.join(__dirname, "..", "project", "src", "icon-512.png"),
    webPreferences: { contextIsolation: true }
  });
  win.loadFile(path.join(__dirname, "..", "project", "src", "index.html"));
  win.setMenuBarVisibility(false);
}
app.whenReady().then(createWindow);
app.on("window-all-closed", () => { if (process.platform !== "darwin") app.quit(); });
app.on("activate", () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
