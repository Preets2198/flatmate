"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import api from "~/lib/api"
import { useAuth } from "~/context/AuthContext"
import { formatRelativeTime } from "~/lib/utils"

import { Avatar, AvatarFallback, AvatarImage } from "~/components/ui/avatar"
import { Button } from "~/components/ui/button"
import { Card, CardContent, CardHeader } from "~/components/ui/card"
import { Separator } from "~/components/ui/separator"
import { Textarea } from "~/components/ui/textarea"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "~/components/ui/dialog"
import { Loader2, ArrowLeft, Heart, MessageCircle, MapPin, Phone, Mail, Calendar, Send, Bookmark } from "lucide-react"

export default function PostDetails({ postId }: { postId: string }) {
  const { user } = useAuth()

  const [post, setPost] = useState<any>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [newComment, setNewComment] = useState("")
  const [isMessageModalOpen, setIsMessageModalOpen] = useState(false)
  const [messageForm, setMessageForm] = useState({ subject: "", message: "" })

  useEffect(() => {
    if (postId) {
      const fetchPost = async () => {
        setIsLoading(true)
        try {
          const { data } = await api.get(`/posts/${postId}`)
          setPost(data)
        } catch (error) {
          console.error("Failed to fetch post:", error)
        } finally {
          setIsLoading(false)
        }
      }
      fetchPost()
    }
  }, [postId])

  const handleLike = async () => {
    try {
      const { data } = await api.post(`/posts/${postId}/like`)
      setPost((prev: any) => ({ ...prev, isLiked: data.isLiked, likes: Array(data.likes).fill(0) }))
    } catch (error) {
      console.error("Failed to like post:", error)
    }
  }

  const handleSave = async () => {
    try {
      const { data } = await api.post(`/users/save-post/${postId}`)
      setPost((prev: any) => ({ ...prev, isSaved: data.isSaved }))
    } catch (error) {
      console.error("Failed to save post:", error)
    }
  }

  const handleAddComment = async () => {
    if (!newComment.trim()) return
    try {
      const { data: savedComment } = await api.post(`/posts/${postId}/comment`, { comment: newComment })
      setPost((prev: any) => ({ ...prev, comments: [savedComment, ...prev.comments] }))
      setNewComment("")
    } catch (error) {
      console.error("Failed to add comment:", error)
    }
  }

  const handleSendMessage = async () => {
    if (!messageForm.message.trim()) return
    try {
      await api.post("/messages", {
        receiverId: post.user._id,
        postId: post._id,
        text: messageForm.message,
      })
      alert("Message sent successfully!")
      setIsMessageModalOpen(false)
      setMessageForm({ subject: "", message: "" })
    } catch (error) {
      console.error("Failed to send message:", error)
      alert("Failed to send message. Please try again.")
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    )
  }

  if (!post) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Post not found.</p>
      </div>
    )
  }

  const isMyPost = user?._id === post.user._id

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="sticky top-0 z-40 bg-white border-b">
        <div className="max-w-4xl mx-auto px-4 py-3">
          <Link href="/" passHref>
            <Button variant="ghost" size="sm">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Feed
            </Button>
          </Link>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-center gap-4 mb-4">
                  <Avatar className="w-12 h-12">
                    <AvatarImage src={post.user.avatar || "/placeholder.svg"} />
                    <AvatarFallback>{post.user.name.charAt(0)}</AvatarFallback>
                  </Avatar>
                  <div>
                    <h3 className="font-semibold">{post.user.name}</h3>
                    <div className="flex items-center gap-2 text-sm text-gray-500">
                      <span>Member since {new Date(post.user.joinDate).getFullYear()}</span>
                    </div>
                  </div>
                </div>
                <h1 className="text-2xl font-bold">{post.title}</h1>
                <div className="flex items-center gap-6 text-gray-600 pt-2">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-5 h-5" />
                    {post.location}
                  </div>
                  <div className="text-2xl font-bold text-green-600">{post.price}</div>
                </div>
                <div className="flex items-center gap-3 pt-4">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleLike}
                    className={`${post.isLiked ? "text-red-500" : "text-gray-600"} hover:text-red-500`}
                  >
                    <Heart className={`w-4 h-4 mr-1 ${post.isLiked ? "fill-current" : ""}`} /> {post.likes.length}
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleSave}
                    className={`${post.isSaved ? "text-blue-500" : "text-gray-600"} hover:text-blue-500`}
                  >
                    <Bookmark className={`w-4 h-4 mr-1 ${post.isSaved ? "fill-current" : ""}`} />{" "}
                    {post.isSaved ? "Saved" : "Save"}
                  </Button>
                </div>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader>
                <h2 className="text-xl font-semibold">Description</h2>
              </CardHeader>
              <CardContent>
                <p className="text-gray-700 leading-relaxed whitespace-pre-line">{post.description}</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <h2 className="text-xl font-semibold">Comments ({post.comments.length})</h2>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <Textarea
                    placeholder="Write a comment..."
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                  />
                  <Button onClick={handleAddComment} disabled={!newComment.trim()}>
                    Post Comment
                  </Button>
                </div>
                <Separator />
                {post.comments.map((comment: any) => (
                  <div key={comment._id} className="flex gap-3">
                    <Avatar className="w-8 h-8">
                      <AvatarImage src={comment.user.avatar || "/placeholder.svg"} />
                      <AvatarFallback>{comment.user.name.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-medium text-sm">
                          {comment.user._id === user?._id ? `${comment.user.name} (You)` : comment.user.name}
                        </span>
                        <span className="text-xs text-gray-500">{formatRelativeTime(comment.time)}</span>
                      </div>
                      <p className="text-sm text-gray-700">{comment.comment}</p>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            {!isMyPost && (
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
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Send Message to {post.user.name}</DialogTitle>
                      </DialogHeader>
                      <div className="space-y-4 py-4">
                        <Textarea
                          placeholder="Hi! I'm interested in your listing..."
                          className="min-h-[120px]"
                          value={messageForm.message}
                          onChange={(e) => setMessageForm((prev) => ({ ...prev, message: e.target.value }))}
                        />
                        <Button onClick={handleSendMessage} className="w-full">
                          <Send className="w-4 h-4 mr-2" />
                          Send
                        </Button>
                      </div>
                    </DialogContent>
                  </Dialog>
                  <div className="flex gap-2">
                    {post.phone && (
                      <Button asChild variant="outline" className="flex-1 bg-transparent">
                        <a href={`tel:${post.phone}`}>
                          <Phone className="w-4 h-4 mr-1" />
                          Call
                        </a>
                      </Button>
                    )}
                    {post.email && (
                      <Button asChild variant="outline" className="flex-1 bg-transparent">
                        <a href={`mailto:${post.email}`}>
                          <Mail className="w-4 h-4 mr-1" />
                          Email
                        </a>
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}

            {Object.values(post.details ?? {}).some((v) => v) && (
              <Card>
                <CardHeader>
                  <h3 className="font-semibold">Details</h3>
                </CardHeader>
                <CardContent className="space-y-3">
                  {Object.entries(post.details).map(
                    ([key, value]) =>
                      value && (
                        <div key={key} className="flex justify-between text-sm">
                          <span className="text-gray-600 capitalize">{key.replace(/([A-Z])/g, " $1").trim()}:</span>
                          <span className="font-medium text-right">{String(value)}</span>
                        </div>
                      ),
                  )}
                </CardContent>
              </Card>
            )}

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-2 text-sm text-gray-500">
                  <Calendar className="w-4 h-4" />
                  <span>Posted {formatRelativeTime(post.postedAt)}</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
