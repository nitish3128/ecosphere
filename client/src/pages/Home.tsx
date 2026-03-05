import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, Search, Globe, Leaf, Zap, Users, TrendingUp, MapPin } from "lucide-react";
import { getLoginUrl } from "@/const";
import { useState } from "react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";

export default function Home() {
  const { user, loading, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();
  const [searchQuery, setSearchQuery] = useState("");
  
  const { data: recentObservations } = trpc.observations.list.useQuery();
  const { data: articles } = trpc.articles.list.useQuery();
  const { data: hotspots } = trpc.hotspots.list.useQuery();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setLocation(`/search?q=${encodeURIComponent(searchQuery)}`);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="animate-spin w-8 h-8" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900">
      {/* Hero Section */}
      <section className="relative py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h1 className="text-5xl sm:text-6xl font-bold text-slate-900 dark:text-white mb-6">
              Explore <span className="text-emerald-600 dark:text-emerald-400">Biodiversity</span>
              <br />
              Understand <span className="text-blue-600 dark:text-blue-400">Climate</span>
            </h1>
            <p className="text-xl text-slate-600 dark:text-slate-300 max-w-2xl mx-auto mb-8">
              Discover the world's incredible wildlife, track environmental changes, and join a global community dedicated to conservation and climate action.
            </p>

            {/* Search Bar */}
            <form onSubmit={handleSearch} className="max-w-2xl mx-auto mb-8">
              <div className="flex gap-2">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-3 text-slate-400 w-5 h-5" />
                  <Input
                    type="text"
                    placeholder="Search species, locations, or topics..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10 h-12 text-base"
                  />
                </div>
                <Button type="submit" size="lg" className="bg-emerald-600 hover:bg-emerald-700">
                  Search
                </Button>
              </div>
            </form>

            {/* CTA Buttons */}
            <div className="flex gap-4 justify-center flex-wrap">
              {!isAuthenticated ? (
                <>
                  <Button asChild size="lg" className="bg-emerald-600 hover:bg-emerald-700">
                    <a href={getLoginUrl()}>Get Started</a>
                  </Button>
                  <Button asChild size="lg" variant="outline">
                    <a href="#features">Learn More</a>
                  </Button>
                </>
              ) : (
                <>
                  <Button asChild size="lg" className="bg-emerald-600 hover:bg-emerald-700">
                    <a href="/explore">Explore Species</a>
                  </Button>
                  <Button asChild size="lg" variant="outline">
                    <a href="/map">View Map</a>
                  </Button>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-16 px-4 sm:px-6 lg:px-8 bg-white dark:bg-slate-900">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-4xl font-bold text-center text-slate-900 dark:text-white mb-12">
            Powerful Features for Conservation
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: Globe,
                title: "Interactive Mapping",
                description: "Explore biodiversity hotspots, species distribution, and climate zones on our interactive global map.",
              },
              {
                icon: Zap,
                title: "AI Species ID",
                description: "Upload photos and use AI to identify species, get scientific data, and conservation status instantly.",
              },
              {
                icon: TrendingUp,
                title: "Climate Tracking",
                description: "Monitor weather patterns, temperature trends, and environmental changes in real-time.",
              },
              {
                icon: Leaf,
                title: "Impact Calculator",
                description: "Calculate your carbon footprint and ecological impact, then take action to reduce it.",
              },
              {
                icon: Users,
                title: "Community Science",
                description: "Share observations, join citizen science projects, and contribute to real conservation efforts.",
              },
              {
                icon: MapPin,
                title: "Local Insights",
                description: "Discover wildlife and environmental data specific to your location and interests.",
              },
            ].map((feature, idx) => (
              <Card key={idx} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <feature.icon className="w-8 h-8 text-emerald-600 dark:text-emerald-400 mb-4" />
                  <CardTitle>{feature.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-slate-600 dark:text-slate-400">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Recent Observations */}
      {recentObservations && recentObservations.length > 0 && (
        <section className="py-16 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto">
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-4xl font-bold text-slate-900 dark:text-white">
                Recent Observations
              </h2>
              <Button asChild variant="outline">
                <a href="/observations">View All</a>
              </Button>
            </div>
            <div className="grid md:grid-cols-3 gap-6">
              {recentObservations.slice(0, 3).map((obs: any) => (
                <Card key={obs.id} className="overflow-hidden hover:shadow-lg transition-shadow cursor-pointer">
                  {obs.imageUrls && obs.imageUrls[0] && (
                    <img
                      src={obs.imageUrls[0]}
                      alt={obs.title}
                      className="w-full h-48 object-cover"
                    />
                  )}
                  <CardHeader>
                    <CardTitle className="line-clamp-2">{obs.title}</CardTitle>
                    <CardDescription>{obs.location}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-slate-600 dark:text-slate-400 line-clamp-2">
                      {obs.description}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Biodiversity Hotspots */}
      {hotspots && hotspots.length > 0 && (
        <section className="py-16 px-4 sm:px-6 lg:px-8 bg-white dark:bg-slate-900">
          <div className="max-w-7xl mx-auto">
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-4xl font-bold text-slate-900 dark:text-white">
                Biodiversity Hotspots
              </h2>
              <Button asChild variant="outline">
                <a href="/hotspots">Explore All</a>
              </Button>
            </div>
            <div className="grid md:grid-cols-2 gap-6">
              {hotspots.slice(0, 4).map((hotspot: any) => (
                <Card key={hotspot.id} className="hover:shadow-lg transition-shadow cursor-pointer">
                  <CardHeader>
                    <CardTitle>{hotspot.name}</CardTitle>
                    <CardDescription>{hotspot.protectionStatus}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <p className="text-sm text-slate-600 dark:text-slate-400">
                        {hotspot.description}
                      </p>
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <span className="font-semibold text-emerald-600">
                            {hotspot.speciesDiversity}
                          </span>
                          <p className="text-slate-500">Species</p>
                        </div>
                        <div>
                          <span className="font-semibold text-blue-600">
                            {hotspot.endemicSpecies}
                          </span>
                          <p className="text-slate-500">Endemic</p>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Educational Articles */}
      {articles && articles.length > 0 && (
        <section className="py-16 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto">
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-4xl font-bold text-slate-900 dark:text-white">
                Latest Insights
              </h2>
              <Button asChild variant="outline">
                <a href="/articles">Read More</a>
              </Button>
            </div>
            <div className="grid md:grid-cols-3 gap-6">
              {articles.slice(0, 3).map((article: any) => (
                <Card key={article.id} className="overflow-hidden hover:shadow-lg transition-shadow cursor-pointer">
                  {article.featuredImageUrl && (
                    <img
                      src={article.featuredImageUrl}
                      alt={article.title}
                      className="w-full h-48 object-cover"
                    />
                  )}
                  <CardHeader>
                    <CardTitle className="line-clamp-2">{article.title}</CardTitle>
                    <CardDescription>{article.category}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-slate-600 dark:text-slate-400 line-clamp-2">
                      {article.excerpt}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CTA Section */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-gradient-to-r from-emerald-600 to-blue-600">
        <div className="max-w-4xl mx-auto text-center text-white">
          <h2 className="text-4xl font-bold mb-6">
            Join the Global Conservation Movement
          </h2>
          <p className="text-lg mb-8 opacity-90">
            Start tracking biodiversity, share your observations, and make a real impact on climate and conservation efforts.
          </p>
          {!isAuthenticated ? (
            <Button asChild size="lg" className="bg-white text-emerald-600 hover:bg-slate-100">
              <a href={getLoginUrl()}>Create Account</a>
            </Button>
          ) : (
            <Button asChild size="lg" className="bg-white text-emerald-600 hover:bg-slate-100">
              <a href="/dashboard">Go to Dashboard</a>
            </Button>
          )}
        </div>
      </section>
    </div>
  );
}
