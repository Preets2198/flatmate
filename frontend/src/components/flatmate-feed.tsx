"use client"

import { useState, useEffect, useCallback, useRef } from "react"
import Link from "next/link"
import { useDebounce } from "use-debounce"
import api from "~/lib/api"
import { useAuth } from "~/context/AuthContext"

import AppHeader from "~/components/app-header" // Import new header
import { Avatar, AvatarFallback, AvatarImage } from "~/components/ui/avatar"
import { Badge } from "~/components/ui/badge"
import { Button } from "~/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader } from "~/components/ui/card"
import { Input } from "~/components/ui/input"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "~/components/ui/dialog"
import { Label } from "~/components/ui/label"
import { Textarea } from "~/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "~/components/ui/select"
import { Heart, MessageCircle, MapPin, Plus, Search, Users, Home, FileText, Loader2 } from "lucide-react"

export default function FlatmateFeed() {
  const { user } = useAuth()

  const [posts, setPosts] = useState<any[]>([])
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(true)
  const [isLoading, setIsLoading] = useState(false)

  const [searchQuery, setSearchQuery] = useState("")
  const [debouncedSearchQuery] = useDebounce(searchQuery, 500)

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [newPost, setNewPost] = useState({
    type: "looking-for-flatmate",
    title: "",
    location: "",
    price: "",
    description: "",
    tags: "",
    details: {
      moveInDate: "",
      leaseDuration: "",
    },
    phone: "",
    email: "",
  })

  const observer = useRef<IntersectionObserver>()
  const lastPostElementRef = useCallback(
    (node: any) => {
      if (isLoading) return
      if (observer.current) observer.current.disconnect()
      observer.current = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting && hasMore) {
          setPage((prevPage) => prevPage + 1)
        }
      })
      if (node) observer.current.observe(node)
    },
    [isLoading, hasMore],
  )

  const fetchPosts = useCallback(async (currentPage: number, query: string) => {
    setIsLoading(true)
    try {
      const { data } = await api.get(`/posts?page=${currentPage}&limit=5&q=${query}`)
      setPosts((prevPosts) => (currentPage === 1 ? data.posts : [...prevPosts, ...data.posts]))
      setHasMore(data.page < data.pages)
    } catch (error) {
      console.error("Failed to fetch posts:", error)
    } finally {
      setIsLoading(false)
    }
  }, [])

  // Effect for initial load and search
  useEffect(() => {
    setPosts([])
    setPage(1)
    fetchPosts(1, debouncedSearchQuery)
  }, [debouncedSearchQuery, fetchPosts])

  // Effect for pagination
  useEffect(() => {
    if (page > 1) {
      fetchPosts(page, debouncedSearchQuery)
    }
  }, [page, fetchPosts])

  const handleLike = async (postId: string) => {
    try {
      const { data } = await api.post(`/posts/${postId}/like`)
      setPosts((prevPosts) =>
        prevPosts.map((p) =>
          p._id === postId ? { ...p, likes: Array(data.likes).fill(0), isLiked: data.isLiked } : p,
        ),
      )
    } catch (error) {
      console.error("Failed to like post:", error)
    }
  }

  const handleCreatePost = async () => {
    if (!newPost.title || !newPost.location || !newPost.price || !newPost.description) {
      alert("Please fill all required fields.")
      return
    }
    try {
      const postData = {
        ...newPost,
        tags: newPost.tags
          .split(",")
          .map((tag) => tag.trim())
          .filter(Boolean),
      }
      const { data } = await api.post("/posts", postData)
      // To show user details immediately, we can manually add them
      const newPostWithUser = { ...data, user: { name: user?.name, avatar: user?.avatar, verified: false } }
      setPosts((prev) => [newPostWithUser, ...prev])
      setNewPost({
        type: "looking-for-flatmate",
        title: "",
        location: "",
        price: "",
        description: "",
        tags: "",
        details: { moveInDate: "", leaseDuration: "" },
        phone: "",
        email: "",
      })
      setIsCreateModalOpen(false)
    } catch (error) {
      console.error("Failed to create post:", error)
      alert("Failed to create post. Please try again.")
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <AppHeader />
      <main className="max-w-2xl mx-auto px-4 py-6">
        <div className="relative mb-6">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
          <Input
            placeholder="Search by location, price, or preferences..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>

        <div className="space-y-6">
          {posts.length === 0 && !isLoading ? (
            <Card className="text-center py-12">
              <CardContent>
                <FileText className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-lg font-medium text-gray-900">
                  {debouncedSearchQuery ? "No posts found" : "No posts yet"}
                </h3>
                <p className="mt-1 text-sm text-gray-500">
                  {debouncedSearchQuery
                    ? "Try adjusting your search."
                    : "Be the first to share a listing in your area!"}
                </p>
                <div className="mt-6">
                  <Button onClick={() => setIsCreateModalOpen(true)}>
                    <Plus className="-ml-1 mr-2 h-5 w-5" />
                    Create Post
                  </Button>
                </div>
              </CardContent>
            </Card>
          ) : (
            posts.map((post, index) => (
              <Card
                key={post._id}
                ref={posts.length === index + 1 ? lastPostElementRef : null}
                className="overflow-hidden hover:shadow-md transition-shadow"
              >
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <Avatar>
                        <AvatarImage src={post.user?.avatar || "/placeholder.svg"} alt={post.user?.name} />
                        <AvatarFallback>
                          {post.user?.name
                            ?.split(" ")
                            .map((n: string) => n[0])
                            .join("")}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold text-sm">{post.user?.name}</h3>
                          {post.user?.verified && (
                            <Badge variant="secondary" className="text-xs px-1.5 py-0.5">
                              ✓
                            </Badge>
                          )}
                        </div>
                        <p className="text-xs text-gray-500">{new Date(post.postedAt).toLocaleDateString()}</p>
                      </div>
                    </div>
                    <Badge variant={post.type === "looking-for-flatmate" ? "default" : "outline"} className="text-xs">
                      {post.type === "looking-for-flatmate" ? (
                        <Users className="w-3 h-3 mr-1" />
                      ) : (
                        <Home className="w-3 h-3 mr-1" />
                      )}
                      {post.type === "looking-for-flatmate" ? "Has Room" : "Needs Room"}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <h2 className="font-semibold text-lg">{post.title}</h2>
                  <div className="flex items-center gap-4 text-sm text-gray-600">
                    <div className="flex items-center gap-1">
                      <MapPin className="w-4 h-4" /> {post.location}
                    </div>
                    <div className="font-semibold text-green-600">{post.price}</div>
                  </div>
                  <p className="text-gray-700 text-sm leading-relaxed line-clamp-3">{post.description}</p>
                  <div className="flex flex-wrap gap-1.5">
                    {post.tags.map((tag: string, index: number) => (
                      <Badge key={index} variant="outline" className="text-xs px-2 py-1">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
                <CardFooter className="pt-3 border-t">
                  <div className="flex items-center justify-between w-full">
                    <div className="flex items-center gap-4">
                      <Button
                        variant="ghost"
                        size="sm"
                        className={`${post.isLiked ? "text-red-500" : "text-gray-600"} hover:text-red-500`}
                        onClick={() => handleLike(post._id)}
                      >
                        <Heart className={`w-4 h-4 mr-1 ${post.isLiked ? "fill-current" : ""}`} />
                        {post.likes.length}
                      </Button>
                      <Button variant="ghost" size="sm" asChild>
                        <Link href={`/post/${post._id}`}>
                          <MessageCircle className="w-4 h-4 mr-1" />
                          {post.comments.length}
                        </Link>
                      </Button>
                    </div>
                    <Link href={`/post/${post._id}`}>
                      <Button size="sm">View Details</Button>
                    </Link>
                  </div>
                </CardFooter>
              </Card>
            ))
          )}
          {isLoading && (
            <div className="flex justify-center py-4">
              <Loader2 className="h-6 w-6 animate-spin text-primary" />
            </div>
          )}
          {!hasMore && posts.length > 0 && (
            <div className="text-center py-4 text-gray-500">You've reached the end!</div>
          )}
        </div>
      </main>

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
              <Label htmlFor="post-type">I am...</Label>
              <Select value={newPost.type} onValueChange={(value) => setNewPost((prev) => ({ ...prev, type: value }))}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="looking-for-flatmate">Offering a room</SelectItem>
                  <SelectItem value="looking-for-flat">Looking for a room</SelectItem>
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
            <div className="space-y-2 pt-2">
              <h4 className="font-medium">Additional Details (Optional)</h4>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="moveInDate">Move-in Date</Label>
                  <Input
                    id="moveInDate"
                    type="text"
                    placeholder="e.g., Available now"
                    value={newPost.details.moveInDate}
                    onChange={(e) =>
                      setNewPost((prev) => ({ ...prev, details: { ...prev.details, moveInDate: e.target.value } }))
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="leaseDuration">Lease Duration</Label>
                  <Input
                    id="leaseDuration"
                    type="text"
                    placeholder="e.g., 6 months min"
                    value={newPost.details.leaseDuration}
                    onChange={(e) =>
                      setNewPost((prev) => ({ ...prev, details: { ...prev.details, leaseDuration: e.target.value } }))
                    }
                  />
                </div>
              </div>
            </div>
            <div className="space-y-2 pt-2">
              <h4 className="font-medium">Contact Info (Optional)</h4>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone Number</Label>
                  <Input
                    id="phone"
                    type="tel"
                    placeholder="Your phone number"
                    value={newPost.phone}
                    onChange={(e) => setNewPost((prev) => ({ ...prev, phone: e.target.value }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Contact Email</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="Your contact email"
                    value={newPost.email}
                    onChange={(e) => setNewPost((prev) => ({ ...prev, email: e.target.value }))}
                  />
                </div>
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
