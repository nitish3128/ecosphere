import axios from "axios";
import { ENV } from "./_core/env";

/**
 * AccuWeather API Integration
 */
export async function getWeatherByLocation(location: string) {
  try {
    const apiKey = process.env.ACCUWEATHER_API_KEY;
    if (!apiKey) {
      console.warn("AccuWeather API key not configured");
      return null;
    }

    // First, get location key
    const locationResponse = await axios.get(
      `https://dataservice.accuweather.com/locations/v1/cities/search`,
      {
        params: {
          apikey: apiKey,
          q: location,
          details: true,
        },
      }
    );

    if (!locationResponse.data || locationResponse.data.length === 0) {
      return null;
    }

    const locationKey = locationResponse.data[0].Key;
    const lat = locationResponse.data[0].GeoPosition.Latitude;
    const lon = locationResponse.data[0].GeoPosition.Longitude;

    // Get current conditions
    const weatherResponse = await axios.get(
      `https://dataservice.accuweather.com/currentconditions/v1/${locationKey}`,
      {
        params: {
          apikey: apiKey,
          details: true,
        },
      }
    );

    if (!weatherResponse.data || weatherResponse.data.length === 0) {
      return null;
    }

    const weather = weatherResponse.data[0];

    return {
      location,
      latitude: lat,
      longitude: lon,
      temperature: weather.Temperature?.Metric?.Value,
      humidity: weather.RelativeHumidity,
      windSpeed: weather.Wind?.Speed?.Metric?.Value,
      pressure: weather.Pressure?.Metric?.Value,
      weatherCondition: weather.WeatherText,
      uvIndex: weather.UVIndex,
      visibility: weather.Visibility?.Metric?.Value,
      feelsLike: weather.ApparentTemperature?.Metric?.Value,
    };
  } catch (error) {
    console.error("Error fetching weather data:", error);
    return null;
  }
}

export async function get5DayForecast(location: string) {
  try {
    const apiKey = process.env.ACCUWEATHER_API_KEY;
    if (!apiKey) {
      console.warn("AccuWeather API key not configured");
      return null;
    }

    // Get location key
    const locationResponse = await axios.get(
      `https://dataservice.accuweather.com/locations/v1/cities/search`,
      {
        params: {
          apikey: apiKey,
          q: location,
        },
      }
    );

    if (!locationResponse.data || locationResponse.data.length === 0) {
      return null;
    }

    const locationKey = locationResponse.data[0].Key;

    // Get 5-day forecast
    const forecastResponse = await axios.get(
      `https://dataservice.accuweather.com/forecasts/v1/daily/5day/${locationKey}`,
      {
        params: {
          apikey: apiKey,
          details: true,
        },
      }
    );

    return forecastResponse.data;
  } catch (error) {
    console.error("Error fetching forecast data:", error);
    return null;
  }
}

/**
 * API Ninjas - Animal Species Integration
 */
export async function getAnimalData(animalName: string) {
  try {
    const apiKey = process.env.API_NINJAS_KEY;
    if (!apiKey) {
      console.warn("API Ninjas key not configured");
      return null;
    }

    const response = await axios.get(
      `https://api.api-ninjas.com/v1/animals?name=${encodeURIComponent(animalName)}`,
      {
        headers: {
          "X-Api-Key": apiKey,
        },
      }
    );

    return response.data;
  } catch (error) {
    console.error("Error fetching animal data:", error);
    return null;
  }
}

/**
 * eBird API Integration
 */
export async function getBirdSightingsByLocation(lat: number, lon: number, distance = 50) {
  try {
    const apiKey = process.env.EBIRD_API_KEY;
    if (!apiKey) {
      console.warn("eBird API key not configured");
      return null;
    }

    const response = await axios.get(
      `https://api.ebird.org/v2/data/obs/geo/recent`,
      {
        params: {
          lat,
          lng: lon,
          dist: distance,
          fmt: "json",
        },
        headers: {
          "X-eBirdApiToken": apiKey,
        },
      }
    );

    return response.data;
  } catch (error) {
    console.error("Error fetching bird sightings:", error);
    return null;
  }
}

export async function getBirdHotspots(lat: number, lon: number, distance = 50) {
  try {
    const apiKey = process.env.EBIRD_API_KEY;
    if (!apiKey) {
      console.warn("eBird API key not configured");
      return null;
    }

    const response = await axios.get(
      `https://api.ebird.org/v2/ref/hotspot/geo`,
      {
        params: {
          lat,
          lng: lon,
          dist: distance,
          fmt: "json",
        },
        headers: {
          "X-eBirdApiToken": apiKey,
        },
      }
    );

    return response.data;
  } catch (error) {
    console.error("Error fetching bird hotspots:", error);
    return null;
  }
}

/**
 * Website Carbon API Integration
 */
export async function getWebsiteCarbon(bytes: number) {
  try {
    const response = await axios.get(
      `https://api.websitecarbon.com/data?bytes=${bytes}&green=1`
    );

    return response.data;
  } catch (error) {
    console.error("Error fetching carbon data:", error);
    return null;
  }
}

/**
 * AI-powered species identification using built-in Forge API
 */
export async function identifySpeciesFromImage(imageUrl: string): Promise<any> {
  try {
    // This would use the built-in Forge API for image analysis
    // The actual implementation depends on the Forge API capabilities
    // For now, returning a placeholder structure
    return {
      species: "Unknown",
      confidence: 0,
      scientificName: "Unknown",
      conservationStatus: "data_deficient",
    };
  } catch (error) {
    console.error("Error identifying species:", error);
    return null;
  }
}

/**
 * Generate AI insights about species
 */
export async function generateSpeciesInsight(
  speciesName: string,
  context: string
): Promise<string> {
  try {
    // This would use the built-in Forge API for text generation
    // For now, returning a placeholder
    return `Learn more about ${speciesName} and its role in ${context}.`;
  } catch (error) {
    console.error("Error generating insight:", error);
    return "";
  }
}

/**
 * Calculate environmental impact
 */
export function calculateCarbonFootprint(
  activityType: string,
  quantity: number,
  unit: string
): number {
  // Carbon emission factors (kg CO2 per unit)
  const emissionFactors: Record<string, Record<string, number>> = {
    transportation: {
      km_car: 0.21, // kg CO2 per km by car
      km_bus: 0.089, // kg CO2 per km by bus
      km_train: 0.041, // kg CO2 per km by train
      km_flight: 0.255, // kg CO2 per km by flight
    },
    energy: {
      kwh: 0.233, // kg CO2 per kWh (average grid)
    },
    food: {
      kg_beef: 27, // kg CO2 per kg of beef
      kg_chicken: 6.9, // kg CO2 per kg of chicken
      kg_vegetables: 2, // kg CO2 per kg of vegetables
    },
    waste: {
      kg: 0.5, // kg CO2 per kg of waste
    },
  };

  const factor = emissionFactors[activityType]?.[unit] || 0;
  return quantity * factor;
}

export function calculateWaterUsage(activityType: string, quantity: number): number {
  // Water usage in liters
  const waterFactors: Record<string, number> = {
    shower_minute: 9.5,
    toilet_flush: 6,
    laundry_load: 150,
    dishwasher_cycle: 27,
    car_wash: 150,
  };

  return quantity * (waterFactors[activityType] || 0);
}

export function calculateEcologicalFootprint(
  carbonFootprint: number,
  waterUsage: number
): number {
  // Simplified ecological footprint calculation in hectares
  // 1 hectare of forest absorbs ~10 tons of CO2 per year
  const carbonHectares = carbonFootprint / 10000;
  // Water footprint: 1 hectare produces ~1000 liters per year
  const waterHectares = waterUsage / 1000;

  return carbonHectares + waterHectares;
}
