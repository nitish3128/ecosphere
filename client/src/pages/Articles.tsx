import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2, Search, BookOpen, Calendar, User } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useLocation } from "wouter";

export default function Articles() {
  const [searchQuery, setSearchQuery] = useState("");
  const [, setLocation] = useLocation();

  const { data: articles, isLoading } = trpc.articles.list.useQuery();

  const filteredArticles = articles?.filter((article: any) =>
    article.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    article.category?.toLowerCase().includes(searchQuery.toLowerCase())
  ) || [];

  const categories = [
    "Conservation",
    "Climate Change",
    "Biodiversity",
    "Wildlife",
    "Ecosystems",
    "Sustainability",
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900">
      {/* Header */}
      <section className="py-12 px-4 sm:px-6 lg:px-8 bg-white dark:bg-slate-900 border-b">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-4xl font-bold text-slate-900 dark:text-white mb-2">
            Educational Content
          </h1>
          <p className="text-slate-600 dark:text-slate-400">
            Learn about biodiversity, climate change, and conservation efforts
          </p>
        </div>
      </section>

      {/* Search */}
      <section className="py-8 px-4 sm:px-6 lg:px-8 bg-white dark:bg-slate-900 border-b">
        <div className="max-w-7xl mx-auto">
          <div className="relative mb-6">
            <Search className="absolute left-3 top-3 text-slate-400 w-4 h-4" />
            <Input
              type="text"
              placeholder="Search articles..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>

          {/* Category Tags */}
          <div className="flex gap-2 flex-wrap">
            {categories.map((category) => (
              <Badge
                key={category}
                variant="outline"
                className="cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800"
                onClick={() => setSearchQuery(category)}
              >
                {category}
              </Badge>
            ))}
          </div>
        </div>
      </section>

      {/* Articles */}
      <section className="py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          {isLoading && (
            <div className="flex justify-center items-center py-12">
              <Loader2 className="animate-spin w-8 h-8 text-emerald-600" />
            </div>
          )}

          {!isLoading && filteredArticles.length > 0 && (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredArticles.map((article: any) => (
                <Card
                  key={article.id}
                  className="overflow-hidden hover:shadow-lg transition-shadow cursor-pointer flex flex-col"
                  onClick={() => setLocation(`/articles/${article.slug}`)}
                >
                  {/* Featured Image */}
                  {article.featuredImageUrl && (
                    <img
                      src={article.featuredImageUrl}
                      alt={article.title}
                      className="w-full h-48 object-cover"
                    />
                  )}

                  {/* Content */}
                  <CardHeader className="flex-1">
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <Badge className="bg-emerald-600 text-xs">
                        {article.category || "Article"}
                      </Badge>
                    </div>
                    <CardTitle className="line-clamp-2">{article.title}</CardTitle>
                    <CardDescription className="line-clamp-2">
                      {article.excerpt}
                    </CardDescription>
                  </CardHeader>

                  {/* Footer */}
                  <CardContent className="border-t pt-4">
                    <div className="flex items-center justify-between text-sm text-slate-500">
                      <div className="flex items-center gap-1">
                        <User className="w-4 h-4" />
                        <span className="line-clamp-1">{article.author}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Calendar className="w-4 h-4" />
                        {new Date(article.publishedAt).toLocaleDateString()}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          {!isLoading && filteredArticles.length === 0 && (
            <Card className="p-12 text-center">
              <BookOpen className="w-12 h-12 text-slate-400 mx-auto mb-4" />
              <p className="text-slate-600 dark:text-slate-400 text-lg mb-4">
                No articles found matching your search
              </p>
              <Button asChild variant="outline">
                <a href="/articles">View All Articles</a>
              </Button>
            </Card>
          )}
        </div>
      </section>

      {/* Featured Section */}
      {articles && articles.length > 0 && (
        <section className="py-12 px-4 sm:px-6 lg:px-8 bg-white dark:bg-slate-900">
          <div className="max-w-7xl mx-auto">
            <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-8">
              Featured Article
            </h2>
            {articles[0] && (
              <Card className="overflow-hidden">
                <div className="grid md:grid-cols-2 gap-6">
                  {articles[0].featuredImageUrl && (
                    <img
                      src={articles[0].featuredImageUrl}
                      alt={articles[0].title}
                      className="w-full h-64 object-cover"
                    />
                  )}
                  <div className="p-8 flex flex-col justify-center">
                    <Badge className="bg-emerald-600 w-fit mb-4">Featured</Badge>
                    <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-3">
                      {articles[0].title}
                    </h3>
                    <p className="text-slate-600 dark:text-slate-400 mb-6 line-clamp-4">
                      {articles[0].excerpt}
                    </p>
                    <div className="flex items-center gap-4 text-sm text-slate-500 mb-6">
                      <div className="flex items-center gap-1">
                        <User className="w-4 h-4" />
                        {articles[0].author}
                      </div>
                      <div className="flex items-center gap-1">
                        <Calendar className="w-4 h-4" />
                        {articles[0].publishedAt ? new Date(articles[0].publishedAt).toLocaleDateString() : 'N/A'}
                      </div>
                    </div>
                    <Button
                      asChild
                      className="bg-emerald-600 hover:bg-emerald-700 w-fit"
                    >
                      <a href={`/articles/${articles[0].slug}`}>Read Full Article</a>
                    </Button>
                  </div>
                </div>
              </Card>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
