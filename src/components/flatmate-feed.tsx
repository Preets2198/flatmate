"use client"

import { useState } from "react"
import Link from "next/link"
import { Avatar, AvatarFallback, AvatarImage } from "~/components/ui/avatar"
import { Badge } from "~/components/ui/badge"
import { Button } from "~/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader } from "~/components/ui/card"
import { Input } from "~/components/ui/input"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "~/components/ui/dialog"
import { Label } from "~/components/ui/label"
import { Textarea } from "~/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "~/components/ui/select"
import { Heart, MessageCircle, MapPin, Plus, Search, Users, Home, X, Upload } from "lucide-react"
// import Image from "next/image"

const initialPosts = [
  {
    id: 1,
    user: {
      name: "Shivam J",
      avatar: "/placeholder.svg?height=40&width=40",
      verified: true,
    },
    type: "looking-for-flatmate",
    title: "Looking for a clean & friendly flatmate!",
    location: "Shoreditch, London",
    price: "£800/month",
    description:
      "Hi! I'm a 25yo marketing professional looking for a like-minded flatmate to share my 2-bed flat in trendy Shoreditch. The flat is modern, fully furnished, and just 5 mins from Old Street station.",
    images: ["/placeholder.svg?height=200&width=300"],
    tags: ["Non-smoker", "Pet-friendly", "Professional", "LGBTQ+ friendly"],
    postedAt: "2 hours ago",
    likes: 12,
    comments: 5,
    isLiked: false,
  },
  {
    id: 2,
    user: {
      name: "Sachin K",
      avatar: "/placeholder.svg?height=40&width=40",
      verified: false,
    },
    type: "looking-for-flat",
    title: "Young professional seeking flat share",
    location: "Camden, London",
    price: "Up to £900/month",
    description:
      "27yo software developer looking for a room in Camden or nearby areas. I'm clean, quiet, and respectful. Love cooking and would enjoy sharing meals with flatmates!",
    images: [],
    tags: ["Quiet", "Clean", "Cooking enthusiast", "Tech professional"],
    postedAt: "4 hours ago",
    likes: 8,
    comments: 3,
    isLiked: false,
  },
  {
    id: 3,
    user: {
      name: "Emma Wilson",
      avatar: "/placeholder.svg?height=40&width=40",
      verified: true,
    },
    type: "looking-for-flatmate",
    title: "Spacious room available in Clapham",
    location: "Clapham, London",
    price: "£750/month",
    description:
      "Beautiful Victorian house with garden. Looking for someone who appreciates a homely atmosphere. The room is large with lots of natural light. Perfect for a creative professional!",
    images: ["/placeholder.svg?height=200&width=300", "/placeholder.svg?height=200&width=300"],
    tags: ["Garden", "Victorian house", "Creative space", "Natural light"],
    postedAt: "1 day ago",
    likes: 24,
    comments: 11,
    isLiked: true,
  },
  {
    id: 4,
    user: {
      name: "Alex Thompson",
      avatar: "/placeholder.svg?height=40&width=40",
      verified: false,
    },
    type: "looking-for-flat",
    title: "Grad student looking for affordable room",
    location: "King's Cross, London",
    price: "Up to £650/month",
    description:
      "PhD student at UCL looking for a quiet place to study and rest. I'm very respectful of shared spaces and would love to find a place with other students or young professionals.",
    images: [],
    tags: ["Student", "Quiet", "Study-friendly", "Budget-conscious"],
    postedAt: "2 days ago",
    likes: 6,
    comments: 2,
    isLiked: false,
  },
]

export default function FlatmateFeed() {
  const [searchQuery, setSearchQuery] = useState("")
  const [posts, setPosts] = useState(initialPosts)
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [commentInputs, setCommentInputs] = useState<{ [key: number]: string }>({})
  const [showCommentInput, setShowCommentInput] = useState<{ [key: number]: boolean }>({})

  // New post form state
  const [newPost, setNewPost] = useState({
    type: "looking-for-flatmate",
    title: "",
    location: "",
    price: "",
    description: "",
    tags: "",
  })

  // Filter posts based on search query
  const filteredPosts = posts.filter(
    (post) =>
      post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.tags.some((tag) => tag.toLowerCase().includes(searchQuery.toLowerCase())),
  )

  const handleLike = (postId: number) => {
    setPosts(
      posts.map((post) =>
        post.id === postId
          ? {
              ...post,
              isLiked: !post.isLiked,
              likes: post.isLiked ? post.likes - 1 : post.likes + 1,
            }
          : post,
      ),
    )
  }

  const handleComment = (postId: number) => {
    const comment = commentInputs[postId]
    if (!comment?.trim()) return

    setPosts(posts.map((post) => (post.id === postId ? { ...post, comments: post.comments + 1 } : post)))

    // Clear comment input and hide it
    setCommentInputs((prev) => ({ ...prev, [postId]: "" }))
    setShowCommentInput((prev) => ({ ...prev, [postId]: false }))
  }

  const handleCreatePost = () => {
    if (!newPost.title || !newPost.location || !newPost.price || !newPost.description) {
      return
    }

    const post = {
      id: posts.length + 1,
      user: {
        name: "You",
        avatar: "/placeholder.svg?height=40&width=40",
        verified: false,
      },
      type: newPost.type as "looking-for-flatmate" | "looking-for-flat",
      title: newPost.title,
      location: newPost.location,
      price: newPost.price,
      description: newPost.description,
      images: [],
      tags: newPost.tags
        .split(",")
        .map((tag) => tag.trim())
        .filter(Boolean),
      postedAt: "Just now",
      likes: 0,
      comments: 0,
      isLiked: false,
    }

    setPosts([post, ...posts])
    setNewPost({
      type: "looking-for-flatmate",
      title: "",
      location: "",
      price: "",
      description: "",
      tags: "",
    })
    setIsCreateModalOpen(false)
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="sticky top-0 z-40 bg-white border-b">
        <div className="max-w-2xl mx-auto px-4 py-3">
          <div className="flex items-center gap-3 mb-3">
            <h1 className="text-2xl font-bold text-primary">flatmate</h1>
            <Badge variant="secondary" className="text-xs">
              BETA
            </Badge>
          </div>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <Input
              placeholder="Search by location, price, or preferences..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>
      </div>

      {/* Feed */}
      <div className="max-w-2xl mx-auto px-4 py-6 space-y-6">
        {filteredPosts.length === 0 ? (
          <Card className="text-center py-12">
            <CardContent>
              <p className="text-gray-500">No posts found matching your search.</p>
            </CardContent>
          </Card>
        ) : (
          filteredPosts.map((post) => (
            <Card key={post.id} className="overflow-hidden hover:shadow-md transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <Avatar>
                      <AvatarImage src={post.user.avatar || "/placeholder.svg"} alt={post.user.name} />
                      <AvatarFallback>
                        {post.user.name
                          .split(" ")
                          .map((n) => n[0])
                          .join("")}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold text-sm">{post.user.name}</h3>
                        {post.user.verified && (
                          <Badge variant="secondary" className="text-xs px-1.5 py-0.5">
                            ✓
                          </Badge>
                        )}
                      </div>
                      <p className="text-xs text-gray-500">{post.postedAt}</p>
                    </div>
                  </div>
                  <Badge variant={post.type === "looking-for-flatmate" ? "default" : "outline"} className="text-xs">
                    {post.type === "looking-for-flatmate" ? (
                      <>
                        <Users className="w-3 h-3 mr-1" /> Has Room
                      </>
                    ) : (
                      <>
                        <Home className="w-3 h-3 mr-1" /> Needs Room
                      </>
                    )}
                  </Badge>
                </div>
              </CardHeader>

              <CardContent className="space-y-3">
                <div>
                  <h2 className="font-semibold text-lg mb-1">{post.title}</h2>
                  <div className="flex items-center gap-4 text-sm text-gray-600 mb-2">
                    <div className="flex items-center gap-1">
                      <MapPin className="w-4 h-4" />
                      {post.location}
                    </div>
                    <div className="font-semibold text-green-600">{post.price}</div>
                  </div>
                  <p className="text-gray-700 text-sm leading-relaxed">{post.description}</p>
                </div>

                {post.images.length > 0 && (
                  <div className="flex gap-2 overflow-x-auto">
                    {post.images.map((image, index) => (
                      <img
                        key={index}
                        src={image || "/placeholder.svg"}
                        alt={`Post image ${index + 1}`}
                        className="w-32 h-24 object-cover rounded-lg flex-shrink-0"
                      />
                    ))}
                  </div>
                )}

                <div className="flex flex-wrap gap-1.5">
                  {post.tags.map((tag, index) => (
                    <Badge key={index} variant="outline" className="text-xs px-2 py-1">
                      {tag}
                    </Badge>
                  ))}
                </div>

                {/* Comment Input */}
                {showCommentInput[post.id] && (
                  <div className="flex gap-2 pt-2">
                    <Input
                      placeholder="Write a comment..."
                      value={commentInputs[post.id] || ""}
                      onChange={(e) => setCommentInputs((prev) => ({ ...prev, [post.id]: e.target.value }))}
                      onKeyPress={(e) => e.key === "Enter" && handleComment(post.id)}
                      className="flex-1"
                    />
                    <Button size="sm" onClick={() => handleComment(post.id)}>
                      Post
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => setShowCommentInput((prev) => ({ ...prev, [post.id]: false }))}
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                )}
              </CardContent>

              <CardFooter className="pt-3 border-t">
                <div className="flex items-center justify-between w-full">
                  <div className="flex items-center gap-4">
                    <Button
                      variant="ghost"
                      size="sm"
                      className={`${post.isLiked ? "text-red-500" : "text-gray-600"} hover:text-red-500`}
                      onClick={() => handleLike(post.id)}
                    >
                      <Heart className={`w-4 h-4 mr-1 ${post.isLiked ? "fill-current" : ""}`} />
                      {post.likes}
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-gray-600"
                      onClick={() => setShowCommentInput((prev) => ({ ...prev, [post.id]: !prev[post.id] }))}
                    >
                      <MessageCircle className="w-4 h-4 mr-1" />
                      {post.comments}
                    </Button>
                  </div>
                  <Link href={`/post/${post.id}`}>
                    <Button size="sm">View Details</Button>
                  </Link>
                </div>
              </CardFooter>
            </Card>
          ))
        )}
      </div>

      {/* Create Post Modal */}
      <Dialog open={isCreateModalOpen} onOpenChange={setIsCreateModalOpen}>
        <DialogTrigger asChild>
          <div className="fixed bottom-6 right-6">
            <Button size="lg" className="rounded-full w-14 h-14 shadow-lg hover:shadow-xl transition-shadow">
              <Plus className="w-6 h-6" />
              <span className="sr-only">Create new post</span>
            </Button>
          </div>
        </DialogTrigger>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Create New Post</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="post-type">Post Type</Label>
              <Select value={newPost.type} onValueChange={(value) => setNewPost((prev) => ({ ...prev, type: value }))}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="looking-for-flatmate">I have a room (Looking for flatmate)</SelectItem>
                  <SelectItem value="looking-for-flat">I need a room (Looking for flat)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="title">Title</Label>
              <Input
                id="title"
                placeholder="e.g., Spacious room in central London"
                value={newPost.title}
                onChange={(e) => setNewPost((prev) => ({ ...prev, title: e.target.value }))}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="location">Location</Label>
                <Input
                  id="location"
                  placeholder="e.g., Shoreditch, London"
                  value={newPost.location}
                  onChange={(e) => setNewPost((prev) => ({ ...prev, location: e.target.value }))}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="price">Price</Label>
                <Input
                  id="price"
                  placeholder="e.g., £800/month"
                  value={newPost.price}
                  onChange={(e) => setNewPost((prev) => ({ ...prev, price: e.target.value }))}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                placeholder="Describe your room, flat, or what you're looking for..."
                className="min-h-[120px]"
                value={newPost.description}
                onChange={(e) => setNewPost((prev) => ({ ...prev, description: e.target.value }))}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="tags">Tags (comma separated)</Label>
              <Input
                id="tags"
                placeholder="e.g., Non-smoker, Pet-friendly, Professional"
                value={newPost.tags}
                onChange={(e) => setNewPost((prev) => ({ ...prev, tags: e.target.value }))}
              />
            </div>

            <div className="space-y-2">
              <Label>Photos (optional)</Label>
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
                <Upload className="w-8 h-8 mx-auto mb-2 text-gray-400" />
                <p className="text-sm text-gray-500">Click to upload photos or drag and drop</p>
                <p className="text-xs text-gray-400 mt-1">PNG, JPG up to 10MB each</p>
              </div>
            </div>

            <div className="flex gap-3 pt-4">
              <Button onClick={handleCreatePost} className="flex-1">
                Create Post
              </Button>
              <Button variant="outline" onClick={() => setIsCreateModalOpen(false)}>
                Cancel
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
