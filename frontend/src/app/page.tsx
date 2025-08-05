import ProtectedRoute from "~/components/protected-route"
import FlatmateFeed from "~/components/flatmate-feed"

export default function Home() {
  return (
    <ProtectedRoute>
      <FlatmateFeed />
    </ProtectedRoute>
  )
}
