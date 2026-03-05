import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2, Cloud, Droplets, Wind, Eye, AlertTriangle, TrendingUp } from "lucide-react";
import { trpc } from "@/lib/trpc";

export default function Climate() {
  const [location, setLocation] = useState("");
  const [selectedLocation, setSelectedLocation] = useState("");

  const { data: weatherData, isLoading } = trpc.climate.getByLocation.useQuery(
    { location: selectedLocation },
    { enabled: selectedLocation.length > 0 }
  );

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (location.trim()) {
      setSelectedLocation(location);
    }
  };

  const getWeatherIcon = (condition: string) => {
    if (!condition) return "🌤️";
    const lower = condition.toLowerCase();
    if (lower.includes("rain")) return "🌧️";
    if (lower.includes("cloud")) return "☁️";
    if (lower.includes("sunny") || lower.includes("clear")) return "☀️";
    if (lower.includes("snow")) return "❄️";
    if (lower.includes("storm")) return "⛈️";
    return "🌤️";
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900">
      {/* Header */}
      <section className="py-12 px-4 sm:px-6 lg:px-8 bg-white dark:bg-slate-900 border-b">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-4xl font-bold text-slate-900 dark:text-white mb-2">
            Climate & Weather Dashboard
          </h1>
          <p className="text-slate-600 dark:text-slate-400">
            Real-time weather data and climate insights for biodiversity monitoring
          </p>
        </div>
      </section>

      {/* Search */}
      <section className="py-8 px-4 sm:px-6 lg:px-8 bg-white dark:bg-slate-900 border-b">
        <div className="max-w-7xl mx-auto">
          <form onSubmit={handleSearch} className="flex gap-2">
            <Input
              type="text"
              placeholder="Enter location (city, region, or coordinates)..."
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="flex-1"
            />
            <Button type="submit" className="bg-blue-600 hover:bg-blue-700">
              Search
            </Button>
          </form>
        </div>
      </section>

      {/* Weather Data */}
      <section className="py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          {isLoading && (
            <div className="flex justify-center items-center py-12">
              <Loader2 className="animate-spin w-8 h-8 text-blue-600" />
            </div>
          )}

          {!isLoading && weatherData && weatherData.length > 0 && (
            <>
              {weatherData.map((weather: any, idx: number) => (
                <div key={idx} className="space-y-6">
                  {/* Current Conditions */}
                  <Card className="bg-gradient-to-r from-blue-50 to-cyan-50 dark:from-blue-950 dark:to-cyan-950 border-blue-200 dark:border-blue-800">
                    <CardHeader>
                      <div className="flex justify-between items-start">
                        <div>
                          <CardTitle className="text-3xl">
                            {weather.location}
                          </CardTitle>
                          <CardDescription>Current Conditions</CardDescription>
                        </div>
                        <div className="text-6xl">
                          {getWeatherIcon(weather.weatherCondition)}
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="grid md:grid-cols-2 gap-8">
                        <div>
                          <div className="text-6xl font-bold text-blue-600">
                            {weather.temperature}°C
                          </div>
                          <p className="text-lg text-slate-600 dark:text-slate-400 mt-2">
                            {weather.weatherCondition}
                          </p>
                          <p className="text-sm text-slate-500 mt-1">
                            Feels like {weather.feelsLike}°C
                          </p>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div className="bg-white dark:bg-slate-800 p-4 rounded-lg">
                            <div className="flex items-center gap-2 mb-2">
                              <Droplets className="w-4 h-4 text-blue-600" />
                              <span className="text-sm font-medium">Humidity</span>
                            </div>
                            <p className="text-2xl font-bold">
                              {weather.humidity}%
                            </p>
                          </div>
                          <div className="bg-white dark:bg-slate-800 p-4 rounded-lg">
                            <div className="flex items-center gap-2 mb-2">
                              <Wind className="w-4 h-4 text-blue-600" />
                              <span className="text-sm font-medium">Wind</span>
                            </div>
                            <p className="text-2xl font-bold">
                              {weather.windSpeed} km/h
                            </p>
                          </div>
                          <div className="bg-white dark:bg-slate-800 p-4 rounded-lg">
                            <div className="flex items-center gap-2 mb-2">
                              <Eye className="w-4 h-4 text-blue-600" />
                              <span className="text-sm font-medium">Visibility</span>
                            </div>
                            <p className="text-2xl font-bold">
                              {weather.visibility} km
                            </p>
                          </div>
                          <div className="bg-white dark:bg-slate-800 p-4 rounded-lg">
                            <div className="flex items-center gap-2 mb-2">
                              <TrendingUp className="w-4 h-4 text-blue-600" />
                              <span className="text-sm font-medium">UV Index</span>
                            </div>
                            <p className="text-2xl font-bold">
                              {weather.uvIndex}
                            </p>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Climate Impact */}
                  <Card>
                    <CardHeader>
                      <CardTitle>Climate Impact on Local Biodiversity</CardTitle>
                      <CardDescription>
                        How current weather affects wildlife in this region
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        {weather.temperature > 35 && (
                          <div className="flex gap-3 p-4 bg-orange-50 dark:bg-orange-950 border border-orange-200 dark:border-orange-800 rounded-lg">
                            <AlertTriangle className="w-5 h-5 text-orange-600 flex-shrink-0 mt-0.5" />
                            <div>
                              <p className="font-semibold text-orange-900 dark:text-orange-100">
                                High Temperature Alert
                              </p>
                              <p className="text-sm text-orange-800 dark:text-orange-200 mt-1">
                                Extreme heat can stress local wildlife. Many species seek shelter and reduce activity during peak heat hours.
                              </p>
                            </div>
                          </div>
                        )}

                        {weather.humidity > 80 && (
                          <div className="flex gap-3 p-4 bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 rounded-lg">
                            <Cloud className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                            <div>
                              <p className="font-semibold text-blue-900 dark:text-blue-100">
                                High Humidity
                              </p>
                              <p className="text-sm text-blue-800 dark:text-blue-200 mt-1">
                                Humid conditions increase insect activity and can affect bird migration patterns.
                              </p>
                            </div>
                          </div>
                        )}

                        {weather.windSpeed > 40 && (
                          <div className="flex gap-3 p-4 bg-red-50 dark:bg-red-950 border border-red-200 dark:border-red-800 rounded-lg">
                            <Wind className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                            <div>
                              <p className="font-semibold text-red-900 dark:text-red-100">
                                Strong Winds
                              </p>
                              <p className="text-sm text-red-800 dark:text-red-200 mt-1">
                                High winds can disrupt bird flight patterns and affect seed dispersal in plants.
                              </p>
                            </div>
                          </div>
                        )}

                        {weather.temperature < 0 && (
                          <div className="flex gap-3 p-4 bg-cyan-50 dark:bg-cyan-950 border border-cyan-200 dark:border-cyan-800 rounded-lg">
                            <AlertTriangle className="w-5 h-5 text-cyan-600 flex-shrink-0 mt-0.5" />
                            <div>
                              <p className="font-semibold text-cyan-900 dark:text-cyan-100">
                                Freezing Conditions
                              </p>
                              <p className="text-sm text-cyan-800 dark:text-cyan-200 mt-1">
                                Cold temperatures can impact hibernation cycles and food availability for wildlife.
                              </p>
                            </div>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>

                  {/* Location Info */}
                  <Card>
                    <CardHeader>
                      <CardTitle>Location Information</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="grid md:grid-cols-3 gap-4">
                        <div>
                          <p className="text-sm text-slate-600 dark:text-slate-400">Latitude</p>
                          <p className="text-lg font-semibold">{weather.latitude}</p>
                        </div>
                        <div>
                          <p className="text-sm text-slate-600 dark:text-slate-400">Longitude</p>
                          <p className="text-lg font-semibold">{weather.longitude}</p>
                        </div>
                        <div>
                          <p className="text-sm text-slate-600 dark:text-slate-400">Pressure</p>
                          <p className="text-lg font-semibold">{weather.pressure} mb</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              ))}
            </>
          )}

          {!isLoading && (!weatherData || weatherData.length === 0) && selectedLocation && (
            <Card className="p-8 text-center">
              <p className="text-slate-600 dark:text-slate-400">
                No weather data available for "{selectedLocation}". Try another location.
              </p>
            </Card>
          )}

          {!selectedLocation && (
            <Card className="p-8 text-center">
              <Cloud className="w-12 h-12 text-slate-400 mx-auto mb-4" />
              <p className="text-slate-600 dark:text-slate-400">
                Enter a location to view weather and climate data
              </p>
            </Card>
          )}
        </div>
      </section>
    </div>
  );
}
