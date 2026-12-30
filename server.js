const express = require("express");
const http = require("http");
const cors = require("cors");
const { Server } = require("socket.io");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.json({
    status: "online",
    message: "JITGRAM Server is running"
  });
});

app.get("/health", (req, res) => {
  res.json({ ok: true });
});

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  socket.on("join-room", (data = {}) => {
    if (!data.roomId) return;

    socket.join(data.roomId);
    socket.data.userId = data.userId || "unknown";
    socket.data.name = data.name || "کاربر";

    socket.to(data.roomId).emit("user-joined", {
      userId: socket.data.userId,
      name: socket.data.name
    });
  });

  socket.on("send-message", (data = {}) => {
    if (!data.roomId || typeof data.text !== "string") return;

    const message = {
      messageId: Date.now() + "-" + socket.id,
      roomId: data.roomId,
      userId: socket.data.userId || "unknown",
      name: socket.data.name || "کاربر",
      text: data.text.trim().slice(0, 4000),
      createdAt: new Date().toISOString()
    };

    if (!message.text) return;

    io.to(data.roomId).emit("new-message", message);
  });

  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.id);
  });
});

const PORT = process.env.PORT || 10000;

server.listen(PORT, "0.0.0.0", () => {
  console.log("JITGRAM SERVER STARTED ON PORT " + PORT);
});
