import net from "net";

const server = net.createServer((socket) => {
  socket.on("data", (buffer) => {
    const request = buffer.toString();
    console.log("Raw request:\n", request);

    const [requestLine] = request.split("\r\n");
    const [method, path] = requestLine.split(" ");

    let body = "";
    if (path === "/") {
      body = "<h1>Home page</h1>";
    } else if (path === "/about") {
      body = "<h1>About page</h1>";
    } else if (path === "/self") {
      body = "<h1>Bonjour, comment ca va?</h1>";
    } else {
      body = "<h1>error 404 not found</h1>";
    }

    const response =
      `HTTP/1.1 200 OK\r\n` +
      `Content-Type: text/html\r\n` +
      `Content-Length: ${Buffer.byteLength(body)}\r\n` +
      `Connection: close\r\n` +
      `\r\n` +
      body;

    socket.write(response);
    socket.end();
  });
});

server.listen(3000, () => {
  console.log("Server running at http://localhost:3000");
});
