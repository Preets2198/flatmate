import express from "express"
import { protect } from "../middleware/authMiddleware.js"
import Conversation from "../models/Conversation.js"

const router = express.Router()

// @desc    Send a message
// @route   POST /api/messages
router.post("/", protect, async (req, res) => {
  const { receiverId, postId, text } = req.body
  try {
    let conversation = await Conversation.findOne({
      participants: { $all: [req.user._id, receiverId] },
      post: postId,
    })

    if (!conversation) {
      conversation = await Conversation.create({
        participants: [req.user._id, receiverId],
        post: postId,
      })
    }

    const message = { sender: req.user._id, text }
    conversation.messages.push(message)

    // Update last message and unread count
    conversation.lastMessage = text
    conversation.lastMessageAt = new Date()
    const currentUnread = conversation.unreadCounts.get(receiverId) || 0
    conversation.unreadCounts.set(receiverId, currentUnread + 1)
    conversation.markModified("unreadCounts") // Important for Map types

    await conversation.save()

    res.status(201).json(message)
  } catch (error) {
    res.status(500).json({ message: "Server Error" })
  }
})

// @desc    Get conversations for a user
// @route   GET /api/messages/conversations
router.get("/conversations", protect, async (req, res) => {
  try {
    const conversations = await Conversation.find({ participants: req.user._id })
      .populate("participants", "name avatar")
      .populate("post", "title")
      .lean() // Use lean for faster queries, we don't need Mongoose documents here
    res.json(conversations)
  } catch (error) {
    res.status(500).json({ message: "Server Error" })
  }
})

// @desc    Get messages for a conversation and mark as read
// @route   GET /api/messages/conversations/:id
router.get("/conversations/:id", protect, async (req, res) => {
  try {
    const conversation = await Conversation.findById(req.params.id).populate({
      path: "messages.sender",
      select: "name avatar",
    })

    if (!conversation) {
      return res.status(404).json({ message: "Conversation not found" })
    }

    if (!conversation.participants.includes(req.user._id)) {
      return res.status(403).json({ message: "User not authorized" })
    }

    // Mark messages as read by resetting count
    if ((conversation.unreadCounts.get(req.user._id.toString()) || 0) > 0) {
      conversation.unreadCounts.set(req.user._id.toString(), 0)
      conversation.markModified("unreadCounts")
      await conversation.save()
    }

    res.json(conversation.messages)
  } catch (error) {
    res.status(500).json({ message: "Server Error" })
  }
})

export default router
