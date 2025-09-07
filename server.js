// server.js
const express = require("express");
const http = require("http");
const cors = require("cors");
const { Server } = require("socket.io");

const authRoutes = require("./router/authRoutes"); // ✅ import your auth routes

const app = express();
const server = http.createServer(app);

app.use(cors());
app.use(express.json());

// ✅ Use Auth Routes (Register & Login)
app.use("/api", authRoutes);

// Default test route
app.get("/", (req, res) => {
  res.send("✅ Server is running and signaling is active!");
});

const io = new Server(server, {
  cors: { origin: "http://localhost:3000", methods: ["GET", "POST"] },
});

io.on("connection", (socket) => {
  console.log("Socket connected:", socket.id);

  socket.on("join-room", (roomId) => {
    const clientsBefore = Array.from(io.sockets.adapter.rooms.get(roomId) || []);
    console.log("Clients BEFORE join:", clientsBefore);

    socket.join(roomId);
    console.log(`${socket.id} joined ${roomId}`);

    if (clientsBefore.length === 0) {
      socket.emit("created");
      return;
    }

    if (clientsBefore.length === 1) {
      const otherId = clientsBefore[0];
      socket.emit("other-user", otherId);
      socket.to(otherId).emit("user-joined", socket.id);
      return;
    }

    socket.emit("room-full");
  });

  socket.on("offer", ({ to, sdp }) => {
    io.to(to).emit("offer", { from: socket.id, sdp });
  });

  socket.on("answer", ({ to, sdp }) => {
    io.to(to).emit("answer", { from: socket.id, sdp });
  });

  socket.on("ice-candidate", ({ to, candidate }) => {
    io.to(to).emit("ice-candidate", { from: socket.id, candidate });
  });

  socket.on("disconnecting", () => {
    for (const roomId of socket.rooms) {
      if (roomId === socket.id) continue;
      socket.to(roomId).emit("user-left", socket.id);
    }
  });
});

const PORT = 5000;
server.listen(PORT, () =>
  console.log(`🚀 Server running with signaling on http://localhost:${PORT}`)
);
