import express from "express"
import { protect } from "../middleware/authMiddleware.js"
import User from "../models/User.js"
import Post from "../models/Post.js"

const router = express.Router()

// @desc    Get user profile
// @route   GET /api/users/profile
router.get("/profile", protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select("-password")
    res.json(user)
  } catch (error) {
    res.status(500).json({ message: "Server Error" })
  }
})

// @desc    Update user profile
// @route   PUT /api/users/profile
router.put("/profile", protect, async (req, res) => {
  try {
    const { name, avatar } = req.body
    const user = await User.findById(req.user._id)

    if (user) {
      user.name = name || user.name
      user.avatar = avatar || user.avatar
      const updatedUser = await user.save()
      res.json({
        _id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        avatar: updatedUser.avatar,
      })
    } else {
      res.status(404).json({ message: "User not found" })
    }
  } catch (error) {
    res.status(500).json({ message: "Server Error" })
  }
})

// @desc    Get user's posts
// @route   GET /api/users/my-posts
router.get("/my-posts", protect, async (req, res) => {
  try {
    const posts = await Post.find({ user: req.user._id })
      .populate("user", "name avatar verified")
      .sort({ postedAt: -1 })
    res.json(posts)
  } catch (error) {
    res.status(500).json({ message: "Server Error" })
  }
})

// @desc    Save/Unsave a post
// @route   POST /api/users/save-post/:id
router.post("/save-post/:id", protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
    const postId = req.params.id

    if (user.savedPosts.includes(postId)) {
      user.savedPosts = user.savedPosts.filter((id) => id.toString() !== postId)
    } else {
      user.savedPosts.push(postId)
    }

    await user.save()
    res.json({
      isSaved: user.savedPosts.includes(postId),
      savedPosts: user.savedPosts,
    })
  } catch (error) {
    res.status(500).json({ message: "Server Error" })
  }
})

// @desc    Get user's saved posts
// @route   GET /api/users/saved-posts
router.get("/saved-posts", protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate({
      path: "savedPosts",
      populate: {
        path: "user",
        select: "name avatar verified",
      },
    })
    res.json(user.savedPosts)
  } catch (error) {
    res.status(500).json({ message: "Server Error" })
  }
})

export default router
