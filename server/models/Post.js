import mongoose from "mongoose"

const postSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  type: { type: String, enum: ["looking-for-flatmate", "looking-for-flat"], required: true },
  title: { type: String, required: true },
  location: { type: String, required: true },
  price: { type: String, required: true },
  description: { type: String, required: true },
  images: [{ type: String }],
  tags: [{ type: String }],
  details: {
    moveInDate: String,
    leaseDuration: String,
    deposit: String,
    bills: String,
    furnished: String,
    transport: String,
  },
  phone: { type: String }, // Added
  email: { type: String }, // Added
  likes: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
  comments: [{ type: mongoose.Schema.Types.ObjectId, ref: "Comment" }],
  postedAt: { type: Date, default: Date.now },
})

const Post = mongoose.model("Post", postSchema)
export default Post
