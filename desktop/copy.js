// Copy the website into the desktop app before building
const fs = require("fs"), path = require("path");
const out = path.join(__dirname, "app");
fs.rmSync(out, { recursive: true, force: true });
for (const f of ["index.html", "manifest.json", "sw.js", "vendor", "icons"])
  fs.cpSync(path.join(__dirname, "..", f), path.join(out, f), { recursive: true });
