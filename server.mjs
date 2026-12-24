import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL(".", import.meta.url));
const publicFiles = new Set([
  "index.html",
  "login.html",
  "signup.html",
  "dashboard.html",
  "assets/css/styles.css",
  "assets/js/scripts.js",
  "assets/js/account.js",
  "assets/js/firebase.js",
  "assets/js/firebase-config.js",
  "assets/images/abc-mascot-head.png",
  "assets/images/signup-mascot.png",
]);
const contentTypes = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".png": "image/png",
};

const server = createServer(async (request, response) => {
  const pathname = new URL(request.url || "/", "http://localhost").pathname;
  let fileName;
  try {
    fileName = decodeURIComponent(pathname).replace(/^\/+/, "");
  } catch {
    response.writeHead(400, { "content-type": "text/plain; charset=utf-8" });
    response.end("Bad request");
    return;
  }
  if (fileName === "") fileName = "index.html";

  if (!publicFiles.has(fileName)) {
    response.writeHead(404, { "content-type": "text/plain; charset=utf-8" });
    response.end("Not found");
    return;
  }

  const filePath = resolve(root, fileName);
  try {
    const fileInfo = await stat(filePath);
    response.writeHead(200, {
      "content-type": contentTypes[extname(fileName)] || "application/octet-stream",
      "content-length": fileInfo.size,
      "x-content-type-options": "nosniff",
      "cache-control": "no-store",
    });
    createReadStream(filePath).pipe(response);
  } catch {
    response.writeHead(404, { "content-type": "text/plain; charset=utf-8" });
    response.end("Not found");
  }
});

const port = Number(process.env.PORT) || 5173;
server.listen(port, "127.0.0.1", () => {
  console.log(`Leadzilla is ready at http://localhost:${port}`);
});
