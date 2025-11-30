import net from "net";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import { dirname } from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const server = net.createServer((socket) => {
  let socketBuffer = Buffer.alloc(0);
  // console.log("socketBuffer: ", socket.remotePort);
  let rawRequest = "";
  let requestSize = 0;
  const maxRequestSize = 1 * 1024 * 1024;
  const requestTimeoutMs = 30000;
  let contentLength = -1;
  let headersCompleted = false;

  socket.on("data", (chunk) => {
    socketBuffer = Buffer.concat([socketBuffer, chunk]);

    const headerEnd = socketBuffer.indexOf("\r\n\r\n");

    if (headerEnd === -1) {
      console.log("its over mate!");
    }

    const headerPart = socketBuffer.toString("utf-8", 0, headerEnd);
    console.log("\nnew line\n\nheader part:\n ", headerPart);
    const headerLines = headerPart.split("\r\n");
    console.log("\n\nheader lines: ", headerLines);

    //request line
    const requestLine = headerLines.shift();
    console.log("\n\nrequest line: ", requestLine);
    const [method, urlPath] = requestLine.split(" ");
    console.log("method: ", method, "\nurl path: ", urlPath);

    const headers = {};
    for (const line of headerLines) {
      const idx = line.indexOf(":");
      if (idx === -1) {
        continue;
      }

      const name = line.slice(0, idx).trim().toLowerCase();
      const value = line.slice(idx + 1).trim();
      headers[name] = value;
    }
    console.log("headers: ", headers);

    const respond = (statusCode, statusText, resHeaders, resBody) => {
      const bodyBuf = Buffer.isBuffer(resBody)
        ? resBody
        : Buffer.from(String(resBody), "utf-8");

      if (!resHeaders["Content-Length"]) {
        resHeaders["Content-Length"] = bodyBuf.length;
      }

      if (!resHeaders["Connection"]) {
        resHeaders["Connection"] =
          headers["connection"] &&
          headers["connection"].toLowerCase() === "keep-alive";
      }
      const statusLine = `HTTP/1.1 ${statusCode} ${statusText}\r\n`;
      const headerLines = Object.entries(resHeaders)
        .map(([k, v]) => `${k}: ${v}\r\n`)
        .join("");
      socket.write(
        Buffer.concat([
          Buffer.from(statusLine + headerLines + "\r\n", "utf-8"),
          bodyBuf,
        ])
      );
    };

    if ((method === "GET" && urlPath === "/") || urlPath === "/index.html") {
      const filePath = path.join(__dirname, "static", "index.html");
      fs.readFile(filePath, (err, data) => {
        if (err) {
          respond(
            500,
            "Internal Server Error",
            { "Content-Type": "text/plain; charset = utf-8" },
            "Internal Server Error"
          );
          socket.end();
        } else {
          respond(
            200,
            "OKk",
            { "Content-Type": "text/html; charset=utf-8" },
            data
          );
          socket.end();
        }
      });
    } else if (method === "GET" && urlPath === "/russian") {
      const filePath = path.join(__dirname, "static", "index2.html");
      fs.readFile(filePath, (err, data) => {
        if (err) {
          respond(
            500,
            "Internal Server Error",
            { "Content-Type": "text/plain; charset = utf-8" },
            "Internal Server Error"
          );
          socket.end();
        } else {
          respond(
            200,
            "OK",
            { "Content-Type": "text/html; charset=utf-8" },
            data
          );
          socket.end;
        }
      });
    } else {
      respond(
        200,
        "OK",
        { "Content-Type": "text/html; charset=utf-8" },
        "<h1>error 404 not found!!</h1>"
      );
      socket.end();
    }
  });
});

server.listen(3000, () => {
  console.log("Listen to port localhost:3000");
});
