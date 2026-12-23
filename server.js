/* Tiny static server — no packages needed. Run: npm start
   Then open http://localhost:8080 on this computer.
   On the same Wi-Fi, phone can open http://<laptop-IP>:8080 */
const http = require("http"), fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "src");
const TYPES = { ".html":"text/html", ".css":"text/css", ".js":"text/javascript",
  ".json":"application/json", ".webmanifest":"application/manifest+json",
  ".png":"image/png", ".txt":"text/plain", ".md":"text/plain" };
http.createServer((req, res) => {
  let file = decodeURIComponent(req.url.split("?")[0]);
  if (file === "/") file = "/index.html";
  const full = path.join(ROOT, file);
  if (!full.startsWith(ROOT) || !fs.existsSync(full)) {
    res.writeHead(404); return res.end("Not found");
  }
  res.writeHead(200, { "Content-Type": TYPES[path.extname(full)] || "application/octet-stream" });
  fs.createReadStream(full).pipe(res);
}).listen(8080, () => console.log("Agentverse running: http://localhost:8080"));
