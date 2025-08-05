import ProtectedRoute from "~/components/protected-route"
import MessagesView from "~/components/messages-view"
import AppHeader from "~/components/app-header"

export default function MessagesPage() {
  return (
    <ProtectedRoute>
      <div className="flex flex-col h-screen bg-white">
        <AppHeader />
        <MessagesView />
      </div>
    </ProtectedRoute>
  )
}
