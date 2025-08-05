import ProtectedRoute from "~/components/protected-route"
import PostDetails from "~/components/post-details"

export default function PostPage({ params }: { params: { id: string } }) {
  return (
    <ProtectedRoute>
      <PostDetails postId={params.id} />
    </ProtectedRoute>
  )
}
