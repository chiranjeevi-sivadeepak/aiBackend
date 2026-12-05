import express from "express";
import http from "http";
import { Server } from "socket.io";
import cors from "cors";
import dotenv from "dotenv";
import passport from "passport";

import connectDb from "./config/db.js";
import "./config/passport.js"; // 🔥 THIS WAS MISSING
import authRoutes from "./routes/authRoutes.js";
import chatRoutes from "./routes/chatRoutes.js";
import Message from "./models/Message.js";

dotenv.config();
connectDb();

const app = express();
const server = http.createServer(app);
const PORT = process.env.PORT || 5000;
const defaultFrontendUrl =
  process.env.NODE_ENV === "production"
    ? "https://ai-frontend-seven-drab.vercel.app"
    : "http://localhost:5173";
const allowedOrigins = (process.env.FRONTEND_URL || defaultFrontendUrl)
  .split(",")
  .map((origin) => new URL(origin.trim()).origin)
  .filter(Boolean);
const corsOptions = {
  origin: allowedOrigins,
  credentials: true,
};

// 🔐 Passport init
app.use(passport.initialize());

// Body limits
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

app.use(cors(corsOptions));

app.use("/api/auth", authRoutes);
app.use("/api/chat", chatRoutes);

// Group chat history
app.get("/api/chat/group-history", async (req, res) => {
  try {
    const messages = await Message.find({ sessionId: "GROUP_CHAT" })
      .sort({ createdAt: 1 })
      .limit(500);
    res.json(messages);
  } catch (err) {
    console.error("❌ History Fetch Error:", err);
    res.status(500).json({ error: "Failed to fetch group history" });
  }
});

const io = new Server(server, {
  cors: corsOptions,
  maxHttpBufferSize: 1e8,
});

const connectedUsers = new Map();

io.on("connection", (socket) => {
  console.log("🟢 User connected:", socket.id);

  socket.on("register-user", (user) => {
    connectedUsers.set(socket.id, {
      socketId: socket.id,
      username: user.username,
    });
    io.emit("connected-users", Array.from(connectedUsers.values()));
  });

  socket.on("message", async (msg) => {
    try {
      const session = msg.sessionId || "GROUP_CHAT";

      const savedMessage = await Message.create({
        from: msg.from,
        sessionId: session,
        text: msg.text || "",
        file: msg.file || null,
        fileName: msg.fileName || null,
        fileType: msg.fileType || null,
        time: msg.time || new Date().toISOString(),
      });

      io.emit("message", savedMessage);
    } catch (err) {
      console.error("❌ Message save failed:", err.message);
      socket.emit("error-message", "Failed to send message.");
    }
  });

  socket.on("typing", (data) => socket.broadcast.emit("typing", data));
  socket.on("stop-typing", () => socket.broadcast.emit("stop-typing"));

  socket.on("disconnect", () => {
    connectedUsers.delete(socket.id);
    io.emit("connected-users", Array.from(connectedUsers.values()));
  });
});

server.listen(PORT, () =>
  console.log(`✅ Server running on port ${PORT}`)
);
