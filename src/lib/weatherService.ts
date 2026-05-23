// Weather Service for Pune
// Uses OpenWeatherMap API if key is configured, otherwise returns realistic mock data

export interface WeatherData {
  city: string;
  temp: number;       // Celsius
  feelsLike: number;
  humidity: number;   // %
  windSpeed: number;  // km/h
  condition: string;  // 'Clear' | 'Clouds' | 'Rain' | 'Drizzle' | 'Fog' | 'Thunderstorm'
  description: string;
  icon: string;       // emoji
  updatedAt: Date;
  aqi?: number;       // Air Quality Index 1-5
}

const CACHE_DURATION_MS = 10 * 60 * 1000; // 10 minutes
let cache: { data: WeatherData; fetchedAt: number } | null = null;

const PUNE_LAT = 18.5204;
const PUNE_LNG = 73.8567;

// Realistic Pune weather mock patterns by time of day
function getMockWeather(): WeatherData {
  const hour = new Date().getHours();
  const month = new Date().getMonth(); // 0-11

  // Monsoon months June-Sept
  const isMonsoon = month >= 5 && month <= 8;
  // Summer months March-May
  const isSummer = month >= 2 && month <= 4;
  // Winter months Nov-Feb
  const isWinter = month <= 1 || month >= 10;

  let temp: number, condition: string, description: string, icon: string, humidity: number;

  if (isMonsoon) {
    const patterns = [
      { condition: 'Rain', description: 'moderate rain', icon: '🌧️', temp: 24, humidity: 88 },
      { condition: 'Drizzle', description: 'light drizzle', icon: '🌦️', temp: 25, humidity: 82 },
      { condition: 'Thunderstorm', description: 'thunderstorm with rain', icon: '⛈️', temp: 22, humidity: 91 },
      { condition: 'Clouds', description: 'overcast clouds', icon: '☁️', temp: 26, humidity: 78 },
    ];
    const pick = patterns[hour % patterns.length];
    ({ condition, description, icon, temp, humidity } = pick);
  } else if (isSummer) {
    const patterns = [
      { condition: 'Clear', description: 'clear sky', icon: '☀️', temp: 38, humidity: 35 },
      { condition: 'Clouds', description: 'few clouds', icon: '⛅', temp: 36, humidity: 40 },
      { condition: 'Haze', description: 'haze', icon: '🌫️', temp: 34, humidity: 45 },
    ];
    const pick = patterns[hour % patterns.length];
    ({ condition, description, icon, temp, humidity } = pick);
  } else if (isWinter) {
    const patterns = [
      { condition: 'Clear', description: 'clear sky', icon: '🌤️', temp: 18, humidity: 55 },
      { condition: 'Fog', description: 'morning fog', icon: '🌫️', temp: 15, humidity: 68 },
      { condition: 'Clouds', description: 'broken clouds', icon: '⛅', temp: 20, humidity: 52 },
    ];
    const pick = patterns[hour % patterns.length];
    ({ condition, description, icon, temp, humidity } = pick);
  } else {
    // Post-monsoon/Oct
    condition = 'Clouds';
    description = 'scattered clouds';
    icon = '🌤️';
    temp = 28;
    humidity = 62;
  }

  // Add slight variation based on hour
  const tempVariation = hour < 6 ? -3 : hour < 12 ? 0 : hour < 15 ? 3 : hour < 18 ? 2 : -1;
  const finalTemp = temp + tempVariation;

  return {
    city: 'Pune, MH',
    temp: finalTemp,
    feelsLike: Math.round(finalTemp + (humidity > 70 ? 2 : -1)),
    humidity,
    windSpeed: Math.round(8 + Math.random() * 12),
    condition,
    description,
    icon,
    updatedAt: new Date(),
    aqi: isMonsoon ? 2 : isSummer ? 4 : 2,
  };
}

export async function fetchPuneWeather(apiKey?: string): Promise<WeatherData> {
  // Return cached data if still fresh
  if (cache && Date.now() - cache.fetchedAt < CACHE_DURATION_MS) {
    return cache.data;
  }

  // Try live API if key provided
  if (apiKey && apiKey.length > 8) {
    try {
      const url = `https://api.openweathermap.org/data/2.5/weather?lat=${PUNE_LAT}&lon=${PUNE_LNG}&appid=${apiKey}&units=metric`;
      const res = await fetch(url);
      if (res.ok) {
        const json = await res.json();
        const conditionMain = json.weather[0]?.main ?? 'Clear';
        const iconMap: Record<string, string> = {
          Clear: '☀️', Clouds: '☁️', Rain: '🌧️', Drizzle: '🌦️',
          Thunderstorm: '⛈️', Snow: '❄️', Fog: '🌫️', Haze: '🌫️', Mist: '🌫️',
        };
        const data: WeatherData = {
          city: 'Pune, MH',
          temp: Math.round(json.main.temp),
          feelsLike: Math.round(json.main.feels_like),
          humidity: json.main.humidity,
          windSpeed: Math.round((json.wind.speed ?? 0) * 3.6),
          condition: conditionMain,
          description: json.weather[0]?.description ?? '',
          icon: iconMap[conditionMain] ?? '🌤️',
          updatedAt: new Date(),
        };
        cache = { data, fetchedAt: Date.now() };
        return data;
      }
    } catch {
      // Fall through to mock
    }
  }

  // Use smart mock
  const data = getMockWeather();
  cache = { data, fetchedAt: Date.now() };
  return data;
}

export function getWeatherAlertLevel(weather: WeatherData): 'safe' | 'caution' | 'warning' {
  if (weather.condition === 'Thunderstorm') return 'warning';
  if (weather.condition === 'Rain' && weather.windSpeed > 30) return 'warning';
  if (weather.condition === 'Rain' || weather.condition === 'Drizzle') return 'caution';
  if (weather.condition === 'Fog' || weather.condition === 'Haze') return 'caution';
  if (weather.temp > 40) return 'warning';
  if (weather.temp > 36) return 'caution';
  return 'safe';
}

export function getAqiLabel(aqi?: number): { label: string; color: string } {
  switch (aqi) {
    case 1: return { label: 'Good', color: 'text-emerald-600' };
    case 2: return { label: 'Fair', color: 'text-green-600' };
    case 3: return { label: 'Moderate', color: 'text-amber-600' };
    case 4: return { label: 'Poor', color: 'text-orange-600' };
    case 5: return { label: 'Very Poor', color: 'text-red-600' };
    default: return { label: 'N/A', color: 'text-slate-400' };
  }
}
