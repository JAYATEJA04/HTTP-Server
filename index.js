import net from "net";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import { dirname } from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// const filePath = path.join(__dirname, "");

const server = net.createServer((socket) => {
  let socketBuffer = Buffer.alloc(0);

  socket.on("data", (chunk) => {
    socketBuffer = Buffer.concat([socketBuffer, chunk]);
    // console.log("The socketBuffer is: ", socketBuffer);

    // parsing the request from bytes to string
    // const headerEnd = socketBuffer.indexOf("\r\n\r\n");

    // // headerEnd will be -1 while the full header hasn't been received yet
    // if (headerEnd !== -1) {
    //   // Use Buffer.toString with start/end to avoid the deprecated Buffer.slice signature
    //   const requestString = socketBuffer.toString("utf8", 0, headerEnd);
    //   console.log("The request in string format: ", requestString);
    // }

    // while (true) {
    const headerEnd = socketBuffer.indexOf("\r\n\r\n");
    if (headerEnd === -1) {
      console.log("It's over mate!");
    }

    const headerPart = socketBuffer.toString("utf-8", 0, headerEnd);
    console.log("HeaderPart is: ", headerPart);
    const headerLines = headerPart.split("\r\n");
    // console.log("Header lines is: ", headerLines);
    const requestLine = headerLines.shift();
    console.log("Request line is: ", requestLine);

    const [method, urlPath] = requestLine.split(" ");
    console.log(
      "well, the method is: ",
      method,
      " and the urlPath is: ",
      urlPath
    );

    const headers = {};
    for (const line of headerLines) {
      const idx = line.indexOf(":");
      if (idx === -1) continue;
      const name = line.slice(0, idx).trim().toLowerCase();
      const value = line.slice(idx + 1).trim();
      headers[name] = value;
    }
    // console.log("headers is: ", headers);

    const expectedBodyLength =
      parseInt(headers["content-length"] || "0", 10) || 0;
    const totalRequestLength = headerEnd + 4;
    console.log("the length of the request is: ", totalRequestLength);

    // console.log("expected body length is: ", expectedBodyLength);
    // console.log("the type of headers is: ", typeof headers);

    // console.log("index of: ", headers["content-length"]);

    // }

    const respond = (statusCode, statusText, resHeaders, resBody) => {
      const bodyBuf = Buffer.isBuffer(resBody)
        ? resBody
        : Buffer.from(String(resBody), "utf8");
      resHeaders = Object.assign({}, resHeaders);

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
          Buffer.from(statusLine + headerLines + "\r\n", "utf8"),
          bodyBuf,
        ])
      );
      // if (resHeaders["Connection"].toLowerCase() === "close") {
      //   socket.end();
      // }
    };

    if ((method === "GET" && urlPath === "/") || urlPath === "/index.html") {
      const filePath = path.join(__dirname, "static", "index.html");
      fs.readFile(filePath, (err, data) => {
        if (err) {
          respond(
            500,
            "Internal Server Error",
            { "Content-Type": "text/plain; charset=utf-8" },
            "Internal Server Error"
          );
        } else {
          respond(
            200,
            "OK",
            { "Content-Type": "text/html; charset=utf-8" },
            data
          );
        }
      });
    } else if (method === "GET" && urlPath === "/about") {
      respond(
        200,
        "OK",
        { "Content-Type": "text/html; charset=utf-8" },
        "<h1>error 404 not found</h1>"
      );
    } else {
      respond(
        404,
        "Not Found",
        { "Content-Type": "text/html; charset=utf-8" },
        "<h1>error 404 not found</h1>"
      );
    }
  });

  socket.on("end", () => {});
});

server.listen(3000, () => {
  console.log("Server running at http://localhost:3000");
});
