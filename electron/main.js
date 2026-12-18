import { app, BrowserWindow, Menu } from "electron";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const isDev = !app.isPackaged;

function createWindow() {
  const win = new BrowserWindow({
    width: 1200,
    height: 800,
    icon: path.join(__dirname, '../build/favicon.ico'),
    title: "Njie & Sissoho Enterprise",
    autoHideMenuBar: true, // ✅ Hides menu bar, press Alt to show it temporarily
    webPreferences: {
      contextIsolation: false,
      nodeIntegration: true
    }
  });

  // ✅ REMOVE File, Edit, View, Window buttons completely
  win.setMenu(null);
  Menu.setApplicationMenu(null);

  win.loadFile(path.join(__dirname, '../dist/index.html'));
  
}

app.whenReady().then(() => {
  createWindow();

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});