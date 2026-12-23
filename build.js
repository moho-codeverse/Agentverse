/* Build: join src/index.html + styles.css + app.js into ONE offline file
   dist/Agentverse.html  (run: npm run build) */
const fs = require("fs"), path = require("path");
const src = path.join(__dirname, "src");
let html = fs.readFileSync(path.join(src, "index.html"), "utf8");
const css = fs.readFileSync(path.join(src, "styles.css"), "utf8");
const js  = fs.readFileSync(path.join(src, "app.js"), "utf8");
html = html.replace('<link rel="stylesheet" href="styles.css">',
                    "<style>\n" + css + "\n</style>");
html = html.replace('<script src="app.js"></script>',
                    "<script>\n" + js + "\n</script>");
fs.mkdirSync(path.join(__dirname, "dist"), { recursive: true });
fs.writeFileSync(path.join(__dirname, "dist", "Agentverse.html"), html);
console.log("Built dist/Agentverse.html (" + html.length + " bytes)");
