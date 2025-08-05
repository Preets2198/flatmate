import express from "express"
import jwt from "jsonwebtoken"
import { protect } from "../middleware/authMiddleware.js"
import Post from "../models/Post.js"
import Comment from "../models/Comment.js"
import User from "../models/User.js"

const router = express.Router()

// Middleware to optionally attach user
const attachUser = async (req, res, next) => {
  const token = req.headers.authorization?.split(" ")[1]
  if (token) {
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET)
      req.user = await User.findById(decoded.id).select("-password")
    } catch (error) {
      req.user = null
    }
  }
  next()
}

// @desc    Fetch all posts with pagination and search
// @route   GET /api/posts
router.get("/", attachUser, async (req, res) => {
  const limit = Number.parseInt(req.query.limit) || 10
  const page = Number.parseInt(req.query.page) || 1
  const searchQuery = req.query.q
    ? {
        $or: [
          { title: { $regex: req.query.q, $options: "i" } },
          { location: { $regex: req.query.q, $options: "i" } },
          { description: { $regex: req.query.q, $options: "i" } },
          { tags: { $regex: req.query.q, $options: "i" } },
        ],
      }
    : {}

  try {
    const posts = await Post.find({ ...searchQuery })
      .populate("user", "name avatar verified")
      .sort({ postedAt: -1 })
      .limit(limit)
      .skip(limit * (page - 1))
      .lean()

    const count = await Post.countDocuments({ ...searchQuery })

    const postsWithStatus = posts.map((post) => ({
      ...post,
      isLiked: req.user ? post.likes.some((likeId) => likeId.equals(req.user._id)) : false,
    }))

    res.json({ posts: postsWithStatus, page, pages: Math.ceil(count / limit) })
  } catch (error) {
    res.status(500).json({ message: "Server Error" })
  }
})

// @desc    Fetch single post with user-specific context (isLiked, isSaved)
// @route   GET /api/posts/:id
router.get("/:id", attachUser, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id)
      .populate("user", "name avatar verified joinDate rating reviewCount")
      .populate({
        path: "comments",
        populate: { path: "user", select: "name avatar" },
        options: { sort: { time: -1 } },
      })
      .lean() // Use .lean() for a plain JS object to modify it

    if (!post) {
      return res.status(404).json({ message: "Post not found" })
    }

    // Add isLiked and isSaved status if a user is logged in
    if (req.user) {
      post.isLiked = post.likes.some((likeId) => likeId.equals(req.user._id))
      const userProfile = await User.findById(req.user._id)
      post.isSaved = userProfile.savedPosts.some((savedPostId) => savedPostId.equals(post._id))
    } else {
      post.isLiked = false
      post.isSaved = false
    }

    res.json(post)
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: "Server Error" })
  }
})

// @desc    Create a post
// @route   POST /api/posts
router.post("/", protect, async (req, res) => {
  const { type, title, location, price, description, images, tags, details, phone, email } = req.body
  const post = new Post({
    user: req.user._id,
    type,
    title,
    location,
    price,
    description,
    images,
    tags,
    details,
    phone,
    email,
  })
  const createdPost = await post.save()
  res.status(201).json(createdPost)
})

// @desc    Like/Unlike a post
// @route   POST /api/posts/:id/like
router.post("/:id/like", protect, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id)
    if (post) {
      if (post.likes.includes(req.user._id)) {
        post.likes = post.likes.filter((id) => id.toString() !== req.user._id.toString())
      } else {
        post.likes.push(req.user._id)
      }
      await post.save()
      res.json({ likes: post.likes.length, isLiked: post.likes.includes(req.user._id) })
    } else {
      res.status(404).json({ message: "Post not found" })
    }
  } catch (error) {
    res.status(500).json({ message: "Server Error" })
  }
})

// @desc    Comment on a post
// @route   POST /api/posts/:id/comment
router.post("/:id/comment", protect, async (req, res) => {
  const { comment } = req.body
  try {
    const post = await Post.findById(req.params.id)
    if (post) {
      const newComment = new Comment({
        comment,
        user: req.user._id,
        post: req.params.id,
      })
      const savedComment = await newComment.save()
      post.comments.push(savedComment._id)
      await post.save()
      // Populate the user details for the new comment before sending back
      const populatedComment = await Comment.findById(savedComment._id).populate("user", "name avatar")
      res.status(201).json(populatedComment)
    } else {
      res.status(404).json({ message: "Post not found" })
    }
  } catch (error) {
    res.status(500).json({ message: "Server Error" })
  }
})

// @desc    Update a post (only by post owner)
// @route   PUT /api/posts/:id
router.put("/:id", protect, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id)

    if (!post) {
      return res.status(404).json({ message: "Post not found" })
    }

    // Check if user owns the post
    if (post.user.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: "Not authorized to update this post" })
    }

    const { title, location, price, description, tags, details } = req.body

    post.title = title || post.title
    post.location = location || post.location
    post.price = price || post.price
    post.description = description || post.description
    post.tags = tags || post.tags
    post.details = { ...post.details, ...details }

    const updatedPost = await post.save()
    res.json(updatedPost)
  } catch (error) {
    res.status(500).json({ message: "Server Error" })
  }
})

// @desc    Delete a post (only by post owner)
// @route   DELETE /api/posts/:id
router.delete("/:id", protect, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id)

    if (!post) {
      return res.status(404).json({ message: "Post not found" })
    }

    // Check if user owns the post
    if (post.user.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: "Not authorized to delete this post" })
    }

    await Post.findByIdAndDelete(req.params.id)
    res.json({ message: "Post deleted successfully" })
  } catch (error) {
    res.status(500).json({ message: "Server Error" })
  }
})

export default router
