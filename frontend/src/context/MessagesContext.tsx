"use client"

import { createContext, useContext, useState, useEffect, type ReactNode } from "react"
import { io, type Socket } from "socket.io-client"
import { useAuth } from "~/context/AuthContext"

interface MessagesContextType {
  hasUnreadMessages: boolean
  markMessagesAsRead: () => void
  socket: Socket | null
}

const MessagesContext = createContext<MessagesContextType | undefined>(undefined)

export const MessagesProvider = ({ children }: { children: ReactNode }) => {
  const { user } = useAuth()
  const [hasUnreadMessages, setHasUnreadMessages] = useState(false)
  const [socket, setSocket] = useState<Socket | null>(null)

  useEffect(() => {
    if (!user?._id) return

    const newSocket = io(`http://localhost:${process.env.PORT || 5000}`)
    setSocket(newSocket)

    newSocket.on("connect", () => {
      newSocket.emit("addUser", user._id)
    })

    newSocket.on("getMessage", () => {
      // Only set unread if user is not currently on messages page
      if (!window.location.pathname.includes("/messages")) {
        setHasUnreadMessages(true)
      }
    })

    return () => {
      newSocket.disconnect()
    }
  }, [user])

  const markMessagesAsRead = () => {
    setHasUnreadMessages(false)
  }

  return (
    <MessagesContext.Provider value={{ hasUnreadMessages, markMessagesAsRead, socket }}>
      {children}
    </MessagesContext.Provider>
  )
}

export const useMessages = () => {
  const context = useContext(MessagesContext)
  if (context === undefined) {
    throw new Error("useMessages must be used within a MessagesProvider")
  }
  return context
}
