import express from "express"
import http from "http"
import { Server } from "socket.io"
import dotenv from "dotenv"
import cors from "cors"
import connectDB from "./config/db.js"
import authRoutes from "./routes/authRoutes.js"
import postRoutes from "./routes/postRoutes.js"
import messageRoutes from "./routes/messageRoutes.js"
import userRoutes from "./routes/userRoutes.js"

dotenv.config()
connectDB()

const app = express()
app.use(express.json())
app.use(cors())

// API Routes
app.use("/api/auth", authRoutes)
app.use("/api/posts", postRoutes)
app.use("/api/messages", messageRoutes)
app.use("/api/users", userRoutes) // ✅ Added user routes

const server = http.createServer(app)
const io = new Server(server, {
  cors: {
    origin: "*", // Adjust for your frontend URL in production
    methods: ["GET", "POST"],
  },
})

let onlineUsers = {} // { userId: socketId }

io.on("connection", (socket) => {
  console.log("A user connected:", socket.id)

  socket.on("addUser", (userId) => {
    onlineUsers[userId] = socket.id
    io.emit("getOnlineUsers", Object.keys(onlineUsers))
  })

  socket.on("sendMessage", ({ senderId, receiverId, text }) => {
    const receiverSocketId = onlineUsers[receiverId]
    if (receiverSocketId) {
      io.to(receiverSocketId).emit("getMessage", {
        senderId,
        text,
      })
    }
  })

  socket.on("disconnect", () => {
    onlineUsers = Object.fromEntries(Object.entries(onlineUsers).filter(([userId, socketId]) => socketId !== socket.id))
    io.emit("getOnlineUsers", Object.keys(onlineUsers))
    console.log("A user disconnected.")
  })
})

const PORT = process.env.PORT || 5000
server.listen(PORT, () => console.log(`Server running on port ${PORT}`))
