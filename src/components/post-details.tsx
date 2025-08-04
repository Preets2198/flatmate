"use client"

import { useState } from "react"
import Link from "next/link"
import { Avatar, AvatarFallback, AvatarImage } from "~/components/ui/avatar"
import { Badge } from "~/components/ui/badge"
import { Button } from "~/components/ui/button"
import { Card, CardContent, CardHeader } from "~/components/ui/card"
import { Separator } from "~/components/ui/separator"
import { Textarea } from "~/components/ui/textarea"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "~/components/ui/dialog"
import { Input } from "~/components/ui/input"
import { Label } from "~/components/ui/label"
import {
  ArrowLeft,
  Heart,
  MessageCircle,
  MapPin,
  Users,
  Home,
  Phone,
  Mail,
  Calendar,
  Shield,
  Star,
  Send,
  Bookmark,
} from "lucide-react"
// import Image from "next/image"

// Mock data for the detailed post
const initialPost = {
  id: 1,
  user: {
    name: "Shivam J",
    avatar: "/placeholder.svg?height=60&width=60",
    verified: true,
    joinDate: "Member since March 2023",
    rating: 4.8,
    reviewCount: 12,
  },
  type: "looking-for-flatmate",
  title: "Looking for a clean & friendly flatmate!",
  location: "Shoreditch, London",
  price: "£800/month",
  description:
    "Hi! I'm a 25yo marketing professional looking for a like-minded flatmate to share my 2-bed flat in trendy Shoreditch. The flat is modern, fully furnished, and just 5 mins from Old Street station.\n\nThe room is spacious with a large window overlooking a quiet courtyard. You'll have access to a fully equipped kitchen, comfortable living room, and a clean bathroom. The building has a gym and rooftop terrace.\n\nI work regular hours and enjoy cooking, reading, and occasional Netflix nights. Looking for someone who's clean, respectful, and enjoys good conversation over coffee!",
  images: [
    "/placeholder.svg?height=300&width=400",
    "/placeholder.svg?height=300&width=400",
    "/placeholder.svg?height=300&width=400",
  ],
  tags: ["Non-smoker", "Pet-friendly", "Professional", "LGBTQ+ friendly"],
  details: {
    moveInDate: "Available from 1st February",
    leaseDuration: "Minimum 6 months",
    deposit: "£800 (1 month)",
    bills: "£100/month (all inclusive)",
    furnished: "Fully furnished",
    transport: "Old Street (5 min), Liverpool Street (10 min)",
  },
  postedAt: "2 hours ago",
  likes: 12,
  isLiked: false,
  isSaved: false,
}

const initialComments = [
  {
    id: 1,
    user: "Sachin K",
    avatar: "/placeholder.svg?height=32&width=32",
    comment: "This looks perfect! I'm very interested. When would be a good time to arrange a viewing?",
    time: "1 hour ago",
  },
  {
    id: 2,
    user: "Emma Wilson",
    avatar: "/placeholder.svg?height=32&width=32",
    comment: "Great location! Is the room still available?",
    time: "30 minutes ago",
  },
]

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export default function PostDetails({ postId }: { postId: string }) {
  const [post, setPost] = useState(initialPost)
  const [comments, setComments] = useState(initialComments)
  const [newComment, setNewComment] = useState("")
  const [isMessageModalOpen, setIsMessageModalOpen] = useState(false)
  const [messageForm, setMessageForm] = useState({
    subject: "",
    message: "",
  })

  const handleLike = () => {
    setPost((prev) => ({
      ...prev,
      isLiked: !prev.isLiked,
      likes: prev.isLiked ? prev.likes - 1 : prev.likes + 1,
    }))
  }

  const handleSave = () => {
    setPost((prev) => ({
      ...prev,
      isSaved: !prev.isSaved,
    }))
  }

  const handleAddComment = () => {
    if (!newComment.trim()) return

    const comment = {
      id: comments.length + 1,
      user: "You",
      avatar: "/placeholder.svg?height=32&width=32",
      comment: newComment,
      time: "Just now",
    }

    setComments([...comments, comment])
    setNewComment("")
  }

  const handleSendMessage = () => {
    if (!messageForm.subject.trim() || !messageForm.message.trim()) return

    // In a real app, this would send the message to the backend
    alert(`Message sent to ${post.user.name}!\n\nSubject: ${messageForm.subject}\nMessage: ${messageForm.message}`)

    setMessageForm({ subject: "", message: "" })
    setIsMessageModalOpen(false)
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="sticky top-0 z-40 bg-white border-b">
        <div className="max-w-4xl mx-auto px-4 py-3">
          <div className="flex items-center gap-3">
            <Link href="/">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Feed
              </Button>
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Post Header */}
            <Card>
              <CardHeader>
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-4">
                    <Avatar className="w-12 h-12">
                      <AvatarImage src={post.user.avatar || "/placeholder.svg"} alt={post.user.name} />
                      <AvatarFallback>
                        {post.user.name
                          .split(" ")
                          .map((n) => n[0])
                          .join("")}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-semibold">{post.user.name}</h3>
                        {post.user.verified && (
                          <Badge variant="secondary" className="text-xs px-1.5 py-0.5">
                            <Shield className="w-3 h-3 mr-1" />
                            Verified
                          </Badge>
                        )}
                      </div>
                      <div className="flex items-center gap-2 text-sm text-gray-500">
                        <span>{post.user.joinDate}</span>
                        <span>•</span>
                        <div className="flex items-center gap-1">
                          <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                          <span>{post.user.rating}</span>
                          <span>({post.user.reviewCount} reviews)</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  <Badge
                    variant={post.type === "looking-for-flatmate" ? "default" : "outline"}
                    className="text-sm px-3 py-1"
                  >
                    {post.type === "looking-for-flatmate" ? (
                      <>
                        <Users className="w-4 h-4 mr-2" /> Has Room
                      </>
                    ) : (
                      <>
                        <Home className="w-4 h-4 mr-2" /> Needs Room
                      </>
                    )}
                  </Badge>
                </div>

                <div>
                  <h1 className="text-2xl font-bold mb-3">{post.title}</h1>
                  <div className="flex items-center gap-6 text-gray-600 mb-4">
                    <div className="flex items-center gap-2">
                      <MapPin className="w-5 h-5" />
                      <span className="font-medium">{post.location}</span>
                    </div>
                    <div className="text-2xl font-bold text-green-600">{post.price}</div>
                  </div>
                  <div className="flex flex-wrap gap-2 mb-4">
                    {post.tags.map((tag, index) => (
                      <Badge key={index} variant="outline" className="px-3 py-1">
                        {tag}
                      </Badge>
                    ))}
                  </div>

                  {/* Like and Save buttons */}
                  <div className="flex items-center gap-3">
                    <Button
                      variant="ghost"
                      size="sm"
                      className={`${post.isLiked ? "text-red-500" : "text-gray-600"} hover:text-red-500`}
                      onClick={handleLike}
                    >
                      <Heart className={`w-4 h-4 mr-1 ${post.isLiked ? "fill-current" : ""}`} />
                      {post.likes}
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className={`${post.isSaved ? "text-blue-500" : "text-gray-600"} hover:text-blue-500`}
                      onClick={handleSave}
                    >
                      <Bookmark className={`w-4 h-4 mr-1 ${post.isSaved ? "fill-current" : ""}`} />
                      {post.isSaved ? "Saved" : "Save"}
                    </Button>
                  </div>
                </div>
              </CardHeader>
            </Card>

            {/* Images */}
            {post.images.length > 0 && (
              <Card>
                <CardContent className="p-0">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2 p-4">
                    {post.images.map((image, index) => (
                      <img
                        key={index}
                        src={image || "/placeholder.svg"}
                        alt={`Property image ${index + 1}`}
                        className="w-full h-48 object-cover rounded-lg"
                      />
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Description */}
            <Card>
              <CardHeader>
                <h2 className="text-xl font-semibold">Description</h2>
              </CardHeader>
              <CardContent>
                <p className="text-gray-700 leading-relaxed whitespace-pre-line">{post.description}</p>
              </CardContent>
            </Card>

            {/* Comments */}
            <Card>
              <CardHeader>
                <h2 className="text-xl font-semibold">Comments ({comments.length})</h2>
              </CardHeader>
              <CardContent className="space-y-4">
                {comments.map((comment) => (
                  <div key={comment.id} className="flex gap-3">
                    <Avatar className="w-8 h-8">
                      <AvatarImage src={comment.avatar || "/placeholder.svg"} alt={comment.user} />
                      <AvatarFallback>
                        {comment.user
                          .split(" ")
                          .map((n) => n[0])
                          .join("")}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-medium text-sm">{comment.user}</span>
                        <span className="text-xs text-gray-500">{comment.time}</span>
                      </div>
                      <p className="text-sm text-gray-700">{comment.comment}</p>
                    </div>
                  </div>
                ))}

                <Separator />

                <div className="space-y-3">
                  <Textarea
                    placeholder="Write a comment..."
                    className="min-h-[80px]"
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                  />
                  <Button onClick={handleAddComment} disabled={!newComment.trim()}>
                    Post Comment
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <h3 className="font-semibold">Interested?</h3>
              </CardHeader>
              <CardContent className="space-y-3">
                <Dialog open={isMessageModalOpen} onOpenChange={setIsMessageModalOpen}>
                  <DialogTrigger asChild>
                    <Button className="w-full" size="lg">
                      <MessageCircle className="w-4 h-4 mr-2" />
                      Send Message
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-md">
                    <DialogHeader>
                      <DialogTitle>Send Message to {post.user.name}</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                      <div className="space-y-2">
                        <Label htmlFor="subject">Subject</Label>
                        <Input
                          id="subject"
                          placeholder="e.g., Interested in your room"
                          value={messageForm.subject}
                          onChange={(e) => setMessageForm((prev) => ({ ...prev, subject: e.target.value }))}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="message">Message</Label>
                        <Textarea
                          id="message"
                          placeholder="Hi! I'm interested in your room listing..."
                          className="min-h-[120px]"
                          value={messageForm.message}
                          onChange={(e) => setMessageForm((prev) => ({ ...prev, message: e.target.value }))}
                        />
                      </div>
                      <div className="flex gap-3">
                        <Button onClick={handleSendMessage} className="flex-1">
                          <Send className="w-4 h-4 mr-2" />
                          Send Message
                        </Button>
                        <Button variant="outline" onClick={() => setIsMessageModalOpen(false)}>
                          Cancel
                        </Button>
                      </div>
                    </div>
                  </DialogContent>
                </Dialog>

                <Button
                  variant="outline"
                  className={`w-full ${post.isSaved ? "bg-blue-50 border-blue-200 text-blue-700" : ""}`}
                  onClick={handleSave}
                >
                  <Bookmark className={`w-4 h-4 mr-2 ${post.isSaved ? "fill-current" : ""}`} />
                  {post.isSaved ? "Saved" : "Save Post"}
                </Button>

                <div className="flex gap-2">
                  <Button variant="outline" size="sm" className="flex-1">
                    <Phone className="w-4 h-4 mr-1" />
                    Call
                  </Button>
                  <Button variant="outline" size="sm" className="flex-1">
                    <Mail className="w-4 h-4 mr-1" />
                    Email
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Property Details */}
            <Card>
              <CardHeader>
                <h3 className="font-semibold">Details</h3>
              </CardHeader>
              <CardContent className="space-y-3">
                {Object.entries(post.details).map(([key, value]) => (
                  <div key={key} className="flex justify-between text-sm">
                    <span className="text-gray-600 capitalize">{key.replace(/([A-Z])/g, " $1").trim()}:</span>
                    <span className="font-medium text-right">{value}</span>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Posted Info */}
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-2 text-sm text-gray-500">
                  <Calendar className="w-4 h-4" />
                  <span>Posted {post.postedAt}</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
