import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Heart, MessageCircle, Share2, MapPin, Calendar, Loader2 } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";

export default function Community() {
  const { user } = useAuth();
  const [selectedObservation, setSelectedObservation] = useState<number | null>(null);
  const [commentText, setCommentText] = useState("");

  const { data: observations, isLoading } = trpc.observations.list.useQuery();
  const { data: comments } = trpc.observations.getComments.useQuery(
    { observationId: selectedObservation || 0 },
    { enabled: selectedObservation !== null }
  );

  const addCommentMutation = trpc.observations.addComment.useMutation();

  const handleAddComment = async () => {
    if (!selectedObservation || !commentText.trim()) return;

    try {
      await addCommentMutation.mutateAsync({
        observationId: selectedObservation,
        content: commentText,
      });
      setCommentText("");
    } catch (error) {
      console.error("Error adding comment:", error);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="animate-spin w-8 h-8" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900">
      {/* Header */}
      <section className="py-12 px-4 sm:px-6 lg:px-8 bg-white dark:bg-slate-900 border-b">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div>
            <h1 className="text-4xl font-bold text-slate-900 dark:text-white">
              Community Feed
            </h1>
            <p className="text-slate-600 dark:text-slate-400 mt-2">
              Discover wildlife observations from around the world
            </p>
          </div>
          {user && (
            <Button asChild className="bg-emerald-600 hover:bg-emerald-700">
              <a href="/upload">Share Observation</a>
            </Button>
          )}
        </div>
      </section>

      {/* Feed */}
      <section className="py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto space-y-6">
          {observations && observations.length > 0 ? (
            observations.map((obs: any) => (
              <Card
                key={obs.id}
                className="overflow-hidden hover:shadow-lg transition-shadow cursor-pointer"
                onClick={() => setSelectedObservation(obs.id)}
              >
                {/* Observation Header */}
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex gap-3 flex-1">
                      <Avatar>
                        <AvatarImage src={obs.user?.avatarUrl} />
                        <AvatarFallback>{obs.user?.name?.charAt(0)}</AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <CardTitle className="text-base">{obs.user?.name}</CardTitle>
                          {obs.isVerified && (
                            <Badge className="bg-green-600 text-xs">Verified</Badge>
                          )}
                        </div>
                        <div className="flex gap-4 text-sm text-slate-500 mt-1">
                          <div className="flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            {new Date(obs.observationDate).toLocaleDateString()}
                          </div>
                          {obs.location && (
                            <div className="flex items-center gap-1">
                              <MapPin className="w-3 h-3" />
                              {obs.location}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </CardHeader>

                {/* Observation Content */}
                <CardContent className="space-y-3">
                  <div>
                    <h3 className="font-semibold text-lg">{obs.title}</h3>
                    {obs.description && (
                      <p className="text-slate-600 dark:text-slate-400 mt-2 line-clamp-3">
                        {obs.description}
                      </p>
                    )}
                  </div>

                  {/* Images */}
                  {obs.imageUrls && obs.imageUrls.length > 0 && (
                    <div className="grid grid-cols-2 gap-2">
                      {obs.imageUrls.slice(0, 2).map((url: string, idx: number) => (
                        <img
                          key={idx}
                          src={url}
                          alt={`Observation ${idx + 1}`}
                          className="w-full h-40 object-cover rounded-lg"
                        />
                      ))}
                    </div>
                  )}

                  {/* Species Info */}
                  {obs.species && (
                    <div className="flex gap-2">
                      <Badge variant="outline">{obs.species.commonName}</Badge>
                      <Badge className="bg-emerald-100 text-emerald-800">
                        {obs.confidence}% confidence
                      </Badge>
                    </div>
                  )}

                  {/* Engagement */}
                  <div className="flex gap-4 pt-2 text-slate-600 dark:text-slate-400 text-sm">
                    <button className="flex items-center gap-1 hover:text-red-600">
                      <Heart className="w-4 h-4" />
                      {obs.likes || 0}
                    </button>
                    <button className="flex items-center gap-1 hover:text-blue-600">
                      <MessageCircle className="w-4 h-4" />
                      {obs.commentCount || 0}
                    </button>
                    <button className="flex items-center gap-1 hover:text-green-600">
                      <Share2 className="w-4 h-4" />
                      Share
                    </button>
                  </div>
                </CardContent>
              </Card>
            ))
          ) : (
            <Card className="p-8 text-center">
              <p className="text-slate-600 dark:text-slate-400">
                No observations yet. Be the first to share!
              </p>
            </Card>
          )}
        </div>
      </section>

      {/* Comments Section */}
      {selectedObservation && (
        <section className="fixed bottom-0 right-0 w-96 h-96 bg-white dark:bg-slate-900 border-l border-t rounded-tl-lg shadow-lg overflow-y-auto">
          <div className="p-4 border-b">
            <h3 className="font-semibold">Comments</h3>
            <button
              onClick={() => setSelectedObservation(null)}
              className="absolute top-4 right-4 text-slate-500 hover:text-slate-700"
            >
              ✕
            </button>
          </div>

          <div className="p-4 space-y-3 max-h-64 overflow-y-auto">
            {comments && comments.length > 0 ? (
              comments.map((comment: any) => (
                <div key={comment.id} className="flex gap-2">
                  <Avatar className="w-8 h-8">
                    <AvatarFallback>{comment.user?.name?.charAt(0)}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <p className="text-sm font-semibold">{comment.user?.name}</p>
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      {comment.content}
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-sm text-slate-500 text-center py-4">No comments yet</p>
            )}
          </div>

          {user && (
            <div className="p-4 border-t">
              <Textarea
                placeholder="Add a comment..."
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                className="text-sm mb-2"
                rows={2}
              />
              <Button
                onClick={handleAddComment}
                disabled={addCommentMutation.isPending}
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-sm"
              >
                {addCommentMutation.isPending ? "Posting..." : "Post"}
              </Button>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
