// Beat the Control Tower: minimal relay.
// Every message from one client is forwarded to all the others. No data is stored.
//
//   npm install ws
//   node relay.js            (listens on PORT or 8787)
//
// Put it behind TLS (Render, Fly.io, Railway, Cloudflare Tunnel) so phones can reach wss://your-host,
// then set  syncUrl: "wss://your-host"  in QT_CFG at the top of the HTML file.
// Status: written to the ws v8 API but not run against a live network in the build environment. Rehearse it.

const { WebSocketServer } = require("ws");

const wss = new WebSocketServer({ port: process.env.PORT || 8787 });

wss.on("connection", (socket) => {
  socket.on("message", (data, isBinary) => {
    for (const client of wss.clients) {
      if (client !== socket && client.readyState === 1) client.send(data, { binary: isBinary });
    }
  });
});

console.log("Relay listening on port " + (process.env.PORT || 8787));
