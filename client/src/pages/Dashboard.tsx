import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Loader2, Heart, MapPin, TrendingUp, Users, BookOpen, AlertCircle } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useLocation } from "wouter";

export default function Dashboard() {
  const { user, loading } = useAuth();
  const [, setLocation] = useLocation();

  const { data: profile } = trpc.user.profile.useQuery();
  const { data: observations } = trpc.user.observations.useQuery();
  const { data: bookmarks } = trpc.user.bookmarks.useQuery();
  const { data: impact } = trpc.user.environmentalImpact.useQuery();
  const { data: notifications } = trpc.notifications.list.useQuery();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="animate-spin w-8 h-8" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Please log in to access your dashboard.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900">
      {/* Header */}
      <section className="py-8 px-4 sm:px-6 lg:px-8 bg-white dark:bg-slate-900 border-b">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div>
            <h1 className="text-4xl font-bold text-slate-900 dark:text-white">
              Welcome, {user.name}!
            </h1>
            <p className="text-slate-600 dark:text-slate-400 mt-2">
              Your personal biodiversity and climate dashboard
            </p>
          </div>
          <Button asChild>
            <a href="/settings">Settings</a>
          </Button>
        </div>
      </section>

      {/* Stats Overview */}
      <section className="py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto grid md:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-slate-600 dark:text-slate-400">
                Total Observations
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-emerald-600">
                {observations?.length || 0}
              </div>
              <p className="text-xs text-slate-500 mt-1">Wildlife sightings recorded</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-slate-600 dark:text-slate-400">
                Saved Species
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-blue-600">
                {bookmarks?.length || 0}
              </div>
              <p className="text-xs text-slate-500 mt-1">Bookmarked for later</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-slate-600 dark:text-slate-400">
                Reputation
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-purple-600">
                {profile?.reputation || 0}
              </div>
              <p className="text-xs text-slate-500 mt-1">Community points</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-slate-600 dark:text-slate-400">
                Alerts
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-orange-600">
                {notifications?.filter((n: any) => !n.isRead).length || 0}
              </div>
              <p className="text-xs text-slate-500 mt-1">Unread notifications</p>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <Tabs defaultValue="observations" className="w-full">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="observations">Observations</TabsTrigger>
              <TabsTrigger value="impact">Environmental Impact</TabsTrigger>
              <TabsTrigger value="saved">Saved Items</TabsTrigger>
              <TabsTrigger value="alerts">Alerts</TabsTrigger>
            </TabsList>

            {/* Observations Tab */}
            <TabsContent value="observations" className="space-y-4">
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
                  Your Observations
                </h2>
                <Button asChild>
                  <a href="/upload">Upload Observation</a>
                </Button>
              </div>

              {observations && observations.length > 0 ? (
                <div className="grid md:grid-cols-2 gap-4">
                  {observations.map((obs: any) => (
                    <Card key={obs.id} className="cursor-pointer hover:shadow-lg transition-shadow">
                      {obs.imageUrls && obs.imageUrls[0] && (
                        <img
                          src={obs.imageUrls[0]}
                          alt={obs.title}
                          className="w-full h-40 object-cover"
                        />
                      )}
                      <CardHeader>
                        <CardTitle className="line-clamp-2">{obs.title}</CardTitle>
                        <CardDescription>{obs.location}</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="flex gap-2">
                          {obs.isVerified && (
                            <Badge className="bg-green-600">Verified</Badge>
                          )}
                          <Badge variant="outline">{obs.confidence}% confidence</Badge>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <Card className="p-8 text-center">
                  <p className="text-slate-600 dark:text-slate-400 mb-4">
                    No observations yet. Start by uploading your first wildlife sighting!
                  </p>
                  <Button asChild>
                    <a href="/upload">Upload Your First Observation</a>
                  </Button>
                </Card>
              )}
            </TabsContent>

            {/* Environmental Impact Tab */}
            <TabsContent value="impact" className="space-y-4">
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
                Your Environmental Impact
              </h2>

              {impact && impact.length > 0 ? (
                <div className="grid md:grid-cols-2 gap-4">
                  {impact.slice(0, 6).map((item: any) => (
                    <Card key={item.id}>
                      <CardHeader>
                        <CardTitle className="text-lg capitalize">
                          {item.activityType}
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-2">
                          {item.carbonFootprint && (
                            <div className="flex justify-between">
                              <span className="text-slate-600 dark:text-slate-400">
                                Carbon Footprint:
                              </span>
                              <span className="font-semibold">
                                {item.carbonFootprint} kg CO₂
                              </span>
                            </div>
                          )}
                          {item.waterUsage && (
                            <div className="flex justify-between">
                              <span className="text-slate-600 dark:text-slate-400">
                                Water Usage:
                              </span>
                              <span className="font-semibold">
                                {item.waterUsage} L
                              </span>
                            </div>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <Card className="p-8 text-center">
                  <p className="text-slate-600 dark:text-slate-400 mb-4">
                    Start tracking your environmental impact today!
                  </p>
                  <Button asChild>
                    <a href="/calculator">Calculate Your Impact</a>
                  </Button>
                </Card>
              )}
            </TabsContent>

            {/* Saved Items Tab */}
            <TabsContent value="saved" className="space-y-4">
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
                Saved Items
              </h2>

              {bookmarks && bookmarks.length > 0 ? (
                <div className="grid md:grid-cols-3 gap-4">
                  {bookmarks.map((bookmark: any) => (
                    <Card key={bookmark.id} className="cursor-pointer hover:shadow-lg transition-shadow">
                      <CardHeader>
                        <CardTitle className="text-lg">
                          {bookmark.bookmarkType}
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <p className="text-sm text-slate-600 dark:text-slate-400">
                          Saved on {new Date(bookmark.createdAt).toLocaleDateString()}
                        </p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <Card className="p-8 text-center">
                  <Heart className="w-12 h-12 text-slate-400 mx-auto mb-4" />
                  <p className="text-slate-600 dark:text-slate-400">
                    No saved items yet. Start bookmarking species and articles!
                  </p>
                </Card>
              )}
            </TabsContent>

            {/* Alerts Tab */}
            <TabsContent value="alerts" className="space-y-4">
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
                Your Alerts
              </h2>

              {notifications && notifications.length > 0 ? (
                <div className="space-y-2">
                  {notifications.map((notif: any) => (
                    <Card key={notif.id} className={notif.isRead ? "opacity-60" : ""}>
                      <CardHeader>
                        <div className="flex justify-between items-start">
                          <div>
                            <CardTitle className="text-base">{notif.title}</CardTitle>
                            <CardDescription>{notif.message}</CardDescription>
                          </div>
                          <Badge
                            className={
                              notif.type === "weather_alert"
                                ? "bg-orange-600"
                                : notif.type === "endangered_species"
                                ? "bg-red-600"
                                : "bg-blue-600"
                            }
                          >
                            {notif.type.replace(/_/g, " ")}
                          </Badge>
                        </div>
                      </CardHeader>
                    </Card>
                  ))}
                </div>
              ) : (
                <Card className="p-8 text-center">
                  <AlertCircle className="w-12 h-12 text-slate-400 mx-auto mb-4" />
                  <p className="text-slate-600 dark:text-slate-400">
                    No alerts at the moment. You're all caught up!
                  </p>
                </Card>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </section>
    </div>
  );
}
