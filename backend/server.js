// server.js
const express = require("express");
const cors = require("cors");
const { Throttle } = require("stream-throttle");

const app = express();
const port = 3001;

app.use(cors()); // Enable CORS for React frontend
app.use(express.raw({ type: "*/*", limit: "50mb" }));

// Ping endpoint
app.get("/ping", (req, res) => {
  res.send("pong");
});

// Download endpoint (throttled)
app.get("/download", (req, res) => {
  res.setHeader("Content-Type", "application/octet-stream");

  const throttle = new Throttle({ rate: 20 * 1024 * 1024 / 8 }); // 20 Mbps

  const buffer = Buffer.alloc(20 * 1024 * 1024); // 20MB buffer

  const stream = require("stream");
  const readable = new stream.Readable({
    read() {
      this.push(buffer);
      this.push(null);
    },
  });

  readable.pipe(throttle).pipe(res);
});

// Upload endpoint
app.post("/upload", (req, res) => {
  setTimeout(() => {
    res.sendStatus(200);
  }, 1000); // simulate 1 second upload processing
});

app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});
