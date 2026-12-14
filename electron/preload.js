import { contextBridge, ipcRenderer } from "electron";

console.log("PRELOAD LOADED");

try {
  contextBridge.exposeInMainWorld("api", {
    createUser: (user) =>
      ipcRenderer.invoke("create-user", user),
  });

  console.log("API EXPOSED");
} catch (err) {
  console.error("PRELOAD ERROR:", err);
}