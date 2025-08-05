"use client"

import Link from "next/link"
import type React from "react"
import { useState, useEffect, useRef } from "react"
import api from "~/lib/api"
import { useAuth } from "~/context/AuthContext"
import { useMessages } from "~/context/MessagesContext"
import { cn, formatRelativeTime } from "~/lib/utils"

import { Avatar, AvatarFallback, AvatarImage } from "~/components/ui/avatar"
import { Button } from "~/components/ui/button"
import { Input } from "~/components/ui/input"
import { ScrollArea } from "~/components/ui/scroll-area"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "~/components/ui/tooltip"
import { Send, MessageSquare, ArrowLeft } from "lucide-react"

export default function MessagesView() {
  const { user } = useAuth()
  const { markMessagesAsRead, socket } = useMessages()
  const [conversations, setConversations] = useState<any[]>([])
  const [selectedConvo, setSelectedConvo] = useState<any>(null)
  const [messages, setMessages] = useState<any[]>([])
  const [newMessage, setNewMessage] = useState("")
  const [isLoading, setIsLoading] = useState(true)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    markMessagesAsRead()
  }, [markMessagesAsRead])

  useEffect(() => {
    if (!socket) return

    const handleNewMessage = (data: { senderId: string; text: string }) => {
      if (selectedConvo && data.senderId === selectedConvo.otherParticipant._id) {
        setMessages((prev) => [...prev, { sender: { _id: data.senderId }, text: data.text, timestamp: new Date() }])
      }
    }

    socket.on("getMessage", handleNewMessage)

    return () => {
      socket.off("getMessage", handleNewMessage)
    }
  }, [socket, selectedConvo])

  useEffect(() => {
    const fetchConversations = async () => {
      try {
        const { data } = await api.get("/messages/conversations")
        const processedConversations = data.map((convo: any) => ({
          ...convo,
          otherParticipant: convo.participants.find((p: any) => p._id !== user?._id),
        }))
        setConversations(processedConversations)
      } catch (error) {
        console.error("Failed to fetch conversations", error)
      } finally {
        setIsLoading(false)
      }
    }
    fetchConversations()
  }, [user])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  const handleSelectConvo = async (convo: any) => {
    setSelectedConvo(convo)
    setMessages([])
    try {
      const { data } = await api.get(`/messages/conversations/${convo._id}`)
      setMessages(data)

      if (user?._id) {
        setConversations((prevConvos) =>
          prevConvos.map((c) =>
            c._id === convo._id ? { ...c, unreadCounts: { ...c.unreadCounts, [user._id]: 0 } } : c,
          ),
        )
      }
    } catch (error) {
      console.error("Failed to fetch messages", error)
    }
  }

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newMessage.trim() || !selectedConvo) return

    const message = {
      sender: { _id: user?._id },
      text: newMessage,
      timestamp: new Date(),
    }
    setMessages((prev) => [...prev, message])

    socket?.emit("sendMessage", {
      senderId: user?._id,
      receiverId: selectedConvo.otherParticipant._id,
      text: newMessage,
    })

    try {
      await api.post("/messages", {
        receiverId: selectedConvo.otherParticipant._id,
        postId: selectedConvo.post._id,
        text: newMessage,
      })
    } catch (error) {
      console.error("Failed to send message via API", error)
    }

    setNewMessage("")
  }

  const formatFullDateTime = (date: string | Date) => {
    return new Date(date).toLocaleString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    })
  }

  return (
    <TooltipProvider>
      <div className="flex flex-1 border-t overflow-hidden">
        {/* Conversation List */}
        <aside
          className={cn(
            "w-full md:w-1/3 lg:w-1/4 border-r flex-col bg-white",
            "md:flex",
            selectedConvo ? "hidden" : "flex",
          )}
        >
          <div className="p-4 border-b flex-shrink-0">
            <h2 className="text-xl font-semibold">Inbox</h2>
          </div>
          <ScrollArea className="flex-1">
            {isLoading ? (
              <div className="p-4 text-center">Loading...</div>
            ) : (
              conversations.map((convo) => {
                const unreadCount = convo.unreadCounts?.[user?._id ?? ""] || 0
                return (
                  <div
                    key={convo._id}
                    className={cn(
                      "flex items-start gap-3 p-4 cursor-pointer hover:bg-gray-100",
                      selectedConvo?._id === convo._id && "bg-gray-100",
                    )}
                    onClick={() => handleSelectConvo(convo)}
                  >
                    <Avatar>
                      <AvatarImage src={convo.otherParticipant.avatar || "/placeholder.svg"} />
                      <AvatarFallback>{convo.otherParticipant.name.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1 overflow-hidden">
                      <div className="flex justify-between items-center">
                        <p className="font-semibold truncate">{convo.otherParticipant.name}</p>
                        {unreadCount > 0 && (
                          <span className="bg-primary text-primary-foreground text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center flex-shrink-0">
                            {unreadCount}
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-gray-500 truncate">
                        {convo.lastMessage || `Regarding: ${convo.post.title}`}
                      </p>
                    </div>
                  </div>
                )
              })
            )}
          </ScrollArea>
        </aside>

        {/* Chat Window */}
        <main className={cn("flex-1 flex-col bg-gray-50", "md:flex", selectedConvo ? "flex" : "hidden")}>
          {selectedConvo ? (
            <>
              <div className="p-4 border-b flex items-center gap-3 bg-white flex-shrink-0">
                <Button variant="ghost" size="icon" className="md:hidden mr-2" onClick={() => setSelectedConvo(null)}>
                  <ArrowLeft className="h-5 w-5" />
                </Button>
                <Avatar>
                  <AvatarImage src={selectedConvo.otherParticipant.avatar || "/placeholder.svg"} />
                  <AvatarFallback>{selectedConvo.otherParticipant.name.charAt(0)}</AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-semibold">{selectedConvo.otherParticipant.name}</p>
                  <p className="text-sm text-gray-500">
                    Inquiry about:{" "}
                    <Link href={`/post/${selectedConvo.post._id}`} className="underline hover:text-primary">
                      {selectedConvo.post.title}
                    </Link>
                  </p>
                </div>
              </div>
              <ScrollArea className="flex-1 p-4">
                <div className="space-y-4">
                  {messages.map((msg, index) => (
                    <div
                      key={index}
                      className={cn(
                        "flex items-end gap-2",
                        msg.sender._id === user?._id ? "justify-end" : "justify-start",
                      )}
                    >
                      {msg.sender._id !== user?._id && (
                        <Avatar className="w-6 h-6">
                          <AvatarImage src={msg.sender.avatar || "/placeholder.svg"} />
                          <AvatarFallback>{msg.sender.name?.charAt(0) || "U"}</AvatarFallback>
                        </Avatar>
                      )}
                      <div
                        className={cn(
                          "max-w-xs lg:max-w-md p-3 rounded-lg",
                          msg.sender._id === user?._id ? "bg-primary text-primary-foreground" : "bg-white border",
                        )}
                      >
                        <p className="text-sm">{msg.text}</p>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <p
                              className={cn(
                                "text-xs mt-1 text-right cursor-help",
                                msg.sender._id === user?._id ? "text-primary-foreground/70" : "text-gray-500",
                              )}
                            >
                              {formatRelativeTime(msg.timestamp)}
                            </p>
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>{formatFullDateTime(msg.timestamp)}</p>
                          </TooltipContent>
                        </Tooltip>
                      </div>
                    </div>
                  ))}
                  <div ref={messagesEndRef} />
                </div>
              </ScrollArea>
              <form
                onSubmit={handleSendMessage}
                className="p-4 border-t bg-white flex items-center gap-3 flex-shrink-0"
              >
                <Input
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder="Type a message..."
                  autoComplete="off"
                />
                <Button type="submit" disabled={!newMessage.trim()}>
                  <Send className="w-4 h-4" />
                </Button>
              </form>
            </>
          ) : (
            <div className="hidden md:flex flex-1 flex-col items-center justify-center text-center p-4">
              <MessageSquare className="w-16 h-16 text-gray-300" />
              <h3 className="mt-4 text-lg font-medium">Select a conversation</h3>
              <p className="mt-1 text-sm text-gray-500">Your messages will appear here.</p>
            </div>
          )}
        </main>
      </div>
    </TooltipProvider>
  )
}
