const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json());

// 🔐 Import auth routes
const authRoutes = require("./routes/auth");
app.use("/api/auth", authRoutes);
const requestRoutes = require("./routes/request");
app.use("/api/request", requestRoutes);

// 🔐 Import middleware
const authMiddleware = require("./middleware/authMiddleware");

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB Connected ✅"))
  .catch(err => console.log("Connection Error:", err));

// Test Route
app.get("/", (req, res) => {
  res.send("Campus Connect API Running 🚀");
});

// 🔐 Protected Test Route
app.get("/api/protected", authMiddleware, (req, res) => {
  res.json({
    message: "You accessed protected route 🔐",
    user: req.user
  });
});
const errorHandler = require("./middleware/errorHandler");
app.use(errorHandler);
const http = require("http");
const { Server } = require("socket.io");

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "http://localhost:3000",
    methods: ["GET", "POST"]
  }
});

// Store connected users
let onlineUsers = {};

io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  socket.on("register", (userId) => {
    onlineUsers[userId] = socket.id;
    console.log("Registered user:", userId);
  });

  socket.on("disconnect", () => {
    for (let userId in onlineUsers) {
      if (onlineUsers[userId] === socket.id) {
        delete onlineUsers[userId];
      }
    }
    console.log("User disconnected:", socket.id);
  });
});

// Make io accessible in routes
app.set("io", io);
app.set("onlineUsers", onlineUsers);

server.listen(5000, () => {
  console.log("Server running on port 5000");
});