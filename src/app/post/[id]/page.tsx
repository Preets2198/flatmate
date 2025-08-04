import PostDetails from "~/components/post-details"

export default function PostPage({ params }: { params: { id: string } }) {
  return <PostDetails postId={params.id} />
}
