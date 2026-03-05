import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Loader2, Search, Heart, Share2, MapPin } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useLocation } from "wouter";

export default function Explore() {
  const [searchQuery, setSearchQuery] = useState("");
  const [speciesType, setSpeciesType] = useState("all");
  const [conservationStatus, setConservationStatus] = useState("all");
  const [, setLocation] = useLocation();

  const { data: searchResults, isLoading } = trpc.species.search.useQuery(
    { query: searchQuery, limit: 50 },
    { enabled: searchQuery.length > 2 }
  );

  const { data: byType } = trpc.species.byType.useQuery(
    { type: speciesType, limit: 50 },
    { enabled: speciesType !== "all" }
  );

  const { data: byStatus } = trpc.species.byConservationStatus.useQuery(
    { status: conservationStatus, limit: 50 },
    { enabled: conservationStatus !== "all" }
  );

  let displayResults: any[] = [];
  if (searchQuery.length > 2 && searchResults) {
    displayResults = searchResults as any[];
  } else if (speciesType !== "all" && byType) {
    displayResults = byType as any[];
  } else if (conservationStatus !== "all" && byStatus) {
    displayResults = byStatus as any[];
  }

  const conservationColors: Record<string, string> = {
    extinct: "bg-gray-600",
    extinct_in_wild: "bg-gray-700",
    critically_endangered: "bg-red-600",
    endangered: "bg-orange-600",
    vulnerable: "bg-yellow-600",
    near_threatened: "bg-lime-600",
    least_concern: "bg-green-600",
    data_deficient: "bg-slate-400",
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900">
      {/* Header */}
      <section className="py-12 px-4 sm:px-6 lg:px-8 bg-white dark:bg-slate-900 border-b">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-4xl font-bold text-slate-900 dark:text-white mb-2">
            Species Explorer
          </h1>
          <p className="text-slate-600 dark:text-slate-400">
            Discover and learn about thousands of species from around the world
          </p>
        </div>
      </section>

      {/* Filters */}
      <section className="py-8 px-4 sm:px-6 lg:px-8 bg-white dark:bg-slate-900 border-b">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-3 gap-4">
            {/* Search */}
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                Search Species
              </label>
              <div className="relative">
                <Search className="absolute left-3 top-3 text-slate-400 w-4 h-4" />
                <Input
                  type="text"
                  placeholder="Search by name..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            {/* Type Filter */}
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                Species Type
              </label>
              <Select value={speciesType} onValueChange={setSpeciesType}>
                <SelectTrigger>
                  <SelectValue placeholder="All Types" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="animal">Animals</SelectItem>
                  <SelectItem value="bird">Birds</SelectItem>
                  <SelectItem value="plant">Plants</SelectItem>
                  <SelectItem value="insect">Insects</SelectItem>
                  <SelectItem value="amphibian">Amphibians</SelectItem>
                  <SelectItem value="reptile">Reptiles</SelectItem>
                  <SelectItem value="fish">Fish</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Conservation Status Filter */}
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                Conservation Status
              </label>
              <Select value={conservationStatus} onValueChange={setConservationStatus}>
                <SelectTrigger>
                  <SelectValue placeholder="All Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="extinct">Extinct</SelectItem>
                  <SelectItem value="critically_endangered">Critically Endangered</SelectItem>
                  <SelectItem value="endangered">Endangered</SelectItem>
                  <SelectItem value="vulnerable">Vulnerable</SelectItem>
                  <SelectItem value="near_threatened">Near Threatened</SelectItem>
                  <SelectItem value="least_concern">Least Concern</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
      </section>

      {/* Results */}
      <section className="py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          {isLoading && (
            <div className="flex justify-center items-center py-12">
              <Loader2 className="animate-spin w-8 h-8 text-emerald-600" />
            </div>
          )}

          {!isLoading && displayResults.length === 0 && (
            <div className="text-center py-12">
              <p className="text-slate-600 dark:text-slate-400 text-lg">
                No species found. Try adjusting your filters.
              </p>
            </div>
          )}

          {displayResults.length > 0 && (
            <>
              <p className="text-slate-600 dark:text-slate-400 mb-6">
                Found {displayResults.length} species
              </p>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {displayResults.map((species: any) => (
                  <Card
                    key={species.id}
                    className="overflow-hidden hover:shadow-lg transition-shadow cursor-pointer"
                    onClick={() => setLocation(`/species/${species.id}`)}
                  >
                    {species.imageUrl && (
                      <img
                        src={species.imageUrl}
                        alt={species.commonName}
                        className="w-full h-48 object-cover"
                      />
                    )}
                    <CardHeader>
                      <div className="flex justify-between items-start gap-2">
                        <div className="flex-1">
                          <CardTitle className="line-clamp-2">
                            {species.commonName}
                          </CardTitle>
                          <CardDescription className="italic">
                            {species.scientificName}
                          </CardDescription>
                        </div>
                        <Badge
                          className={`${
                            conservationColors[species.conservationStatus] || "bg-slate-400"
                          } text-white text-xs whitespace-nowrap`}
                        >
                          {species.conservationStatus.replace(/_/g, " ")}
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        {species.habitat && (
                          <div>
                            <p className="text-xs font-semibold text-slate-500 uppercase">
                              Habitat
                            </p>
                            <p className="text-sm text-slate-600 dark:text-slate-400 line-clamp-2">
                              {species.habitat}
                            </p>
                          </div>
                        )}
                        {species.diet && (
                          <div>
                            <p className="text-xs font-semibold text-slate-500 uppercase">
                              Diet
                            </p>
                            <p className="text-sm text-slate-600 dark:text-slate-400">
                              {species.diet}
                            </p>
                          </div>
                        )}
                        <div className="flex gap-2 pt-2">
                          <Button
                            size="sm"
                            variant="outline"
                            className="flex-1"
                            onClick={(e) => {
                              e.stopPropagation();
                            }}
                          >
                            <Heart className="w-4 h-4 mr-2" />
                            Save
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            className="flex-1"
                            onClick={(e) => {
                              e.stopPropagation();
                            }}
                          >
                            <Share2 className="w-4 h-4 mr-2" />
                            Share
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </>
          )}
        </div>
      </section>
    </div>
  );
}
