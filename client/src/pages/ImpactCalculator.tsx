import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { Leaf, Droplets, Zap, Trash2 } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";

export default function ImpactCalculator() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState("transportation");
  const [quantity, setQuantity] = useState("");
  const [unit, setUnit] = useState("");
  const [results, setResults] = useState<any>(null);

  const recordImpactMutation = trpc.impact.recordImpact.useMutation();

  const activityOptions: Record<string, { units: Record<string, string>; description: string }> = {
    transportation: {
      description: "Calculate emissions from travel",
      units: {
        km_car: "km by car",
        km_bus: "km by bus",
        km_train: "km by train",
        km_flight: "km by flight",
      },
    },
    energy: {
      description: "Calculate energy consumption",
      units: {
        kwh: "kWh of electricity",
      },
    },
    food: {
      description: "Calculate food-related emissions",
      units: {
        kg_beef: "kg of beef",
        kg_chicken: "kg of chicken",
        kg_vegetables: "kg of vegetables",
      },
    },
    waste: {
      description: "Calculate waste impact",
      units: {
        kg: "kg of waste",
      },
    },
  };

  const calculateImpact = () => {
    if (!quantity || !unit) return;

    const q = parseFloat(quantity);
    
    // Carbon emission factors
    const emissionFactors: Record<string, number> = {
      km_car: 0.21,
      km_bus: 0.089,
      km_train: 0.041,
      km_flight: 0.255,
      kwh: 0.233,
      kg_beef: 27,
      kg_chicken: 6.9,
      kg_vegetables: 2,
      kg: 0.5,
    };

    const carbon = q * (emissionFactors[unit] || 0);
    const water = activeTab === "food" ? q * 100 : q * 10; // Simplified water calculation
    const ecological = (carbon / 10000) + (water / 1000);

    setResults({
      activity: activeTab,
      quantity: q,
      unit: unit,
      carbon,
      water,
      ecological,
    });
  };

  const handleSaveImpact = async () => {
    if (!results || !user) return;

    try {
      await recordImpactMutation.mutateAsync({
        carbonFootprint: results.carbon,
        waterUsage: results.water,
        activityType: results.activity,
      });
      // Show success message
    } catch (error) {
      console.error("Error saving impact:", error);
    }
  };

  const impactData = results
    ? [
        { name: "Carbon", value: results.carbon, color: "#ef4444" },
        { name: "Water", value: results.water / 100, color: "#3b82f6" },
      ]
    : [];

  const comparisonData = [
    { name: "Your Impact", carbon: results?.carbon || 0 },
    { name: "Average Person", carbon: 16000 },
    { name: "Sustainable Goal", carbon: 2300 },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900">
      {/* Header */}
      <section className="py-12 px-4 sm:px-6 lg:px-8 bg-white dark:bg-slate-900 border-b">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-4xl font-bold text-slate-900 dark:text-white mb-2">
            Environmental Impact Calculator
          </h1>
          <p className="text-slate-600 dark:text-slate-400">
            Calculate your carbon footprint, water usage, and ecological impact
          </p>
        </div>
      </section>

      {/* Calculator */}
      <section className="py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto grid md:grid-cols-3 gap-8">
          {/* Input Section */}
          <Card className="md:col-span-1">
            <CardHeader>
              <CardTitle>Calculate Impact</CardTitle>
              <CardDescription>Select an activity and enter the quantity</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                  Activity Type
                </label>
                <Select value={activeTab} onValueChange={setActiveTab}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="transportation">Transportation</SelectItem>
                    <SelectItem value="energy">Energy</SelectItem>
                    <SelectItem value="food">Food</SelectItem>
                    <SelectItem value="waste">Waste</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                  Unit
                </label>
                <Select value={unit} onValueChange={setUnit}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select unit" />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(activityOptions[activeTab]?.units || {}).map(([key, value]) => (
                      <SelectItem key={key} value={key}>
                        {value}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                  Quantity
                </label>
                <Input
                  type="number"
                  placeholder="Enter quantity"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  step="0.1"
                />
              </div>

              <Button
                onClick={calculateImpact}
                className="w-full bg-emerald-600 hover:bg-emerald-700"
              >
                Calculate
              </Button>

              {results && user && (
                <Button
                  onClick={handleSaveImpact}
                  variant="outline"
                  className="w-full"
                  disabled={recordImpactMutation.isPending}
                >
                  {recordImpactMutation.isPending ? "Saving..." : "Save to Profile"}
                </Button>
              )}
            </CardContent>
          </Card>

          {/* Results Section */}
          <div className="md:col-span-2 space-y-6">
            {results ? (
              <>
                {/* Impact Metrics */}
                <div className="grid grid-cols-3 gap-4">
                  <Card>
                    <CardHeader className="pb-2">
                      <div className="flex items-center gap-2">
                        <Leaf className="w-4 h-4 text-red-600" />
                        <CardTitle className="text-sm">Carbon</CardTitle>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold text-red-600">
                        {results.carbon.toFixed(2)}
                      </div>
                      <p className="text-xs text-slate-500">kg CO₂</p>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader className="pb-2">
                      <div className="flex items-center gap-2">
                        <Droplets className="w-4 h-4 text-blue-600" />
                        <CardTitle className="text-sm">Water</CardTitle>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold text-blue-600">
                        {results.water.toFixed(0)}
                      </div>
                      <p className="text-xs text-slate-500">liters</p>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader className="pb-2">
                      <div className="flex items-center gap-2">
                        <Zap className="w-4 h-4 text-yellow-600" />
                        <CardTitle className="text-sm">Ecological</CardTitle>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold text-yellow-600">
                        {results.ecological.toFixed(3)}
                      </div>
                      <p className="text-xs text-slate-500">hectares</p>
                    </CardContent>
                  </Card>
                </div>

                {/* Charts */}
                <Card>
                  <CardHeader>
                    <CardTitle>Impact Breakdown</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <PieChart>
                        <Pie
                          data={impactData}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          label={({ name, value }) => `${name}: ${value.toFixed(1)}`}
                          outerRadius={80}
                          fill="#8884d8"
                          dataKey="value"
                        >
                          {impactData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>

                {/* Comparison */}
                <Card>
                  <CardHeader>
                    <CardTitle>Carbon Comparison</CardTitle>
                    <CardDescription>How your impact compares to averages</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <BarChart data={comparisonData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" />
                        <YAxis />
                        <Tooltip />
                        <Bar dataKey="carbon" fill="#ef4444" />
                      </BarChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>

                {/* Recommendations */}
                <Card>
                  <CardHeader>
                    <CardTitle>Recommendations</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {results.activity === "transportation" && (
                      <>
                        <div className="flex gap-3">
                          <Badge className="bg-emerald-600">Tip</Badge>
                          <p className="text-sm text-slate-600 dark:text-slate-400">
                            Consider using public transport or cycling for shorter trips
                          </p>
                        </div>
                        <div className="flex gap-3">
                          <Badge className="bg-emerald-600">Tip</Badge>
                          <p className="text-sm text-slate-600 dark:text-slate-400">
                            Carpool or combine trips to reduce overall emissions
                          </p>
                        </div>
                      </>
                    )}
                    {results.activity === "food" && (
                      <>
                        <div className="flex gap-3">
                          <Badge className="bg-emerald-600">Tip</Badge>
                          <p className="text-sm text-slate-600 dark:text-slate-400">
                            Reduce meat consumption, especially beef and dairy
                          </p>
                        </div>
                        <div className="flex gap-3">
                          <Badge className="bg-emerald-600">Tip</Badge>
                          <p className="text-sm text-slate-600 dark:text-slate-400">
                            Buy local and seasonal produce to reduce transport emissions
                          </p>
                        </div>
                      </>
                    )}
                    {results.activity === "energy" && (
                      <>
                        <div className="flex gap-3">
                          <Badge className="bg-emerald-600">Tip</Badge>
                          <p className="text-sm text-slate-600 dark:text-slate-400">
                            Switch to renewable energy sources when possible
                          </p>
                        </div>
                        <div className="flex gap-3">
                          <Badge className="bg-emerald-600">Tip</Badge>
                          <p className="text-sm text-slate-600 dark:text-slate-400">
                            Use energy-efficient appliances and LED lighting
                          </p>
                        </div>
                      </>
                    )}
                  </CardContent>
                </Card>
              </>
            ) : (
              <Card className="p-8 text-center">
                <Leaf className="w-12 h-12 text-slate-400 mx-auto mb-4" />
                <p className="text-slate-600 dark:text-slate-400">
                  Enter your activity details to calculate your environmental impact
                </p>
              </Card>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
