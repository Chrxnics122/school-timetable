const { app, BrowserWindow, protocol, net, shell } = require("electron");
const path = require("path");
const { pathToFileURL } = require("url");

const ROOT = path.join(__dirname, "app");

// A fixed app:// address keeps saved lessons in the same place after updates
protocol.registerSchemesAsPrivileged([
  { scheme: "app", privileges: { standard: true, secure: true, supportFetchAPI: true } }
]);

function open() {
  const win = new BrowserWindow({ width: 1200, height: 850, minWidth: 360, minHeight: 500, autoHideMenuBar: true });
  // Web links open in the normal browser, never inside the app
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith("https://")) shell.openExternal(url);
    return { action: "deny" };
  });
  win.webContents.on("will-navigate", (e, url) => {
    if (!url.startsWith("app://timetable/")) e.preventDefault();
  });
  win.loadURL("app://timetable/index.html");
}

app.whenReady().then(() => {
  protocol.handle("app", request => {
    const name = decodeURIComponent(new URL(request.url).pathname);
    const file = path.join(ROOT, name);
    if (!file.startsWith(ROOT + path.sep)) return new Response("Not found", { status: 404 });
    return net.fetch(pathToFileURL(file).toString());
  });
  open();
  app.on("activate", () => { if (!BrowserWindow.getAllWindows().length) open(); });
});

app.on("window-all-closed", () => { if (process.platform !== "darwin") app.quit(); });
