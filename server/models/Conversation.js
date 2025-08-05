import mongoose from "mongoose"

const messageSchema = new mongoose.Schema({
  sender: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  text: { type: String },
  timestamp: { type: Date, default: Date.now },
})

const conversationSchema = new mongoose.Schema(
  {
    participants: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    post: { type: mongoose.Schema.Types.ObjectId, ref: "Post" },
    messages: [messageSchema],
    lastMessage: { type: String },
    lastMessageAt: { type: Date },
    unreadCounts: {
      type: Map,
      of: Number,
      default: {},
    },
  },
  { timestamps: true },
)

// Sort by last message time for inbox view
conversationSchema.pre("find", function () {
  this.sort({ lastMessageAt: -1 })
})

const Conversation = mongoose.model("Conversation", conversationSchema)
export default Conversation
