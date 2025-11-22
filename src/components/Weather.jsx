import React, { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, Droplets, Wind, Eye, Gauge, Sun, Moon, Sunrise, Sunset, Thermometer, Cloud, CloudRain, CloudSnow, CloudLightning, Compass, Waves, CloudDrizzle, Navigation, Activity, BarChart3, Zap, Droplet, WindIcon, ThermometerSun, CloudFog } from 'lucide-react'
import './Weather.css'

const Weather = () => {
  const [weatherData, setWeatherData] = useState(null)
  const [hourlyForecast, setHourlyForecast] = useState([])
  const [dailyForecast, setDailyForecast] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const inputRef = useRef()

  const getWeatherIcon = (iconCode, size = 'large') => {
    const iconMap = {
      '01d': <Sun size={size === 'large' ? 120 : size === 'medium' ? 40 : 24} />,
      '01n': <Moon size={size === 'large' ? 120 : size === 'medium' ? 40 : 24} />,
      '02d': <Cloud size={size === 'large' ? 120 : size === 'medium' ? 40 : 24} />,
      '02n': <Cloud size={size === 'large' ? 120 : size === 'medium' ? 40 : 24} />,
      '03d': <Cloud size={size === 'large' ? 120 : size === 'medium' ? 40 : 24} />,
      '03n': <Cloud size={size === 'large' ? 120 : size === 'medium' ? 40 : 24} />,
      '04d': <Cloud size={size === 'large' ? 120 : size === 'medium' ? 40 : 24} />,
      '04n': <Cloud size={size === 'large' ? 120 : size === 'medium' ? 40 : 24} />,
      '09d': <CloudRain size={size === 'large' ? 120 : size === 'medium' ? 40 : 24} />,
      '09n': <CloudRain size={size === 'large' ? 120 : size === 'medium' ? 40 : 24} />,
      '10d': <CloudRain size={size === 'large' ? 120 : size === 'medium' ? 40 : 24} />,
      '10n': <CloudRain size={size === 'large' ? 120 : size === 'medium' ? 40 : 24} />,
      '11d': <CloudLightning size={size === 'large' ? 120 : size === 'medium' ? 40 : 24} />,
      '11n': <CloudLightning size={size === 'large' ? 120 : size === 'medium' ? 40 : 24} />,
      '13d': <CloudSnow size={size === 'large' ? 120 : size === 'medium' ? 40 : 24} />,
      '13n': <CloudSnow size={size === 'large' ? 120 : size === 'medium' ? 40 : 24} />,
      '50d': <Cloud size={size === 'large' ? 120 : size === 'medium' ? 40 : 24} />,
      '50n': <Cloud size={size === 'large' ? 120 : size === 'medium' ? 40 : 24} />,
    }
    return iconMap[iconCode] || <Sun size={size === 'large' ? 120 : size === 'medium' ? 40 : 24} />
  }

  const getGradient = (iconCode, isDay) => {
    const hour = new Date().getHours()
    const isNight = hour >= 20 || hour < 6

    if (iconCode?.includes('01')) {
      return isNight 
        ? 'linear-gradient(180deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)'
        : 'linear-gradient(180deg, #4facfe 0%, #00f2fe 100%)'
    }
    if (iconCode?.includes('02') || iconCode?.includes('03') || iconCode?.includes('04')) {
      return 'linear-gradient(180deg, #6c7a89 0%, #4a5568 50%, #2d3748 100%)'
    }
    if (iconCode?.includes('09') || iconCode?.includes('10')) {
      return 'linear-gradient(180deg, #4a5568 0%, #2d3748 50%, #1a202c 100%)'
    }
    if (iconCode?.includes('11')) {
      return 'linear-gradient(180deg, #2d3748 0%, #1a202c 50%, #0d1117 100%)'
    }
    if (iconCode?.includes('13')) {
      return 'linear-gradient(180deg, #e0e7ff 0%, #c7d2fe 50%, #a5b4fc 100%)'
    }
    return 'linear-gradient(180deg, #4facfe 0%, #00f2fe 100%)'
  }

  const formatTime = (timestamp) => {
    const date = new Date(timestamp * 1000)
    return date.toLocaleTimeString('en-US', { hour: 'numeric', hour12: true })
  }

  const formatDate = (timestamp) => {
    const date = new Date(timestamp * 1000)
    const today = new Date()
    const tomorrow = new Date(today)
    tomorrow.setDate(tomorrow.getDate() + 1)

    if (date.toDateString() === today.toDateString()) return 'Today'
    if (date.toDateString() === tomorrow.toDateString()) return 'Tomorrow'
    return date.toLocaleDateString('en-US', { weekday: 'long' })
  }

  const search = async (city) => {
    if (city === '') {
      setError('Please enter a city name')
      return
    }

    setLoading(true)
    setError(null)

    try {
      const apiKey = import.meta.env.VITE_APP_ID
      
      // Fetch current weather
      const currentUrl = `https://api.openweathermap.org/data/2.5/weather?q=${city}&units=metric&appid=${apiKey}`
      const currentResponse = await fetch(currentUrl)
      const currentData = await currentResponse.json()

      if (!currentResponse.ok) {
        setError(currentData.message || 'City not found')
        setLoading(false)
        return
      }

      // Fetch forecast (includes hourly and daily)
      const forecastUrl = `https://api.openweathermap.org/data/2.5/forecast?q=${city}&units=metric&appid=${apiKey}`
      const forecastResponse = await fetch(forecastUrl)
      const forecastData = await forecastResponse.json()

      if (!forecastResponse.ok) {
        setError(forecastData.message || 'Forecast not available')
        setLoading(false)
        return
      }

      // Process hourly forecast (next 24 hours, 3-hour intervals) with all details
      const hourly = forecastData.list.slice(0, 16).map(item => ({
        time: item.dt,
        temp: Math.round(item.main.temp),
        feelsLike: Math.round(item.main.feels_like),
        icon: item.weather[0].icon,
        description: item.weather[0].description,
        pop: item.pop * 100,
        humidity: item.main.humidity,
        windSpeed: item.wind?.speed || 0,
        windDeg: item.wind?.deg || 0,
        windGust: item.wind?.gust || 0,
        cloudCover: item.clouds?.all || 0,
        pressure: item.main.pressure,
        visibility: item.visibility ? (item.visibility / 1000).toFixed(1) : null
      }))
      setHourlyForecast(hourly)

      // Process daily forecast (group by day) with comprehensive data
      const dailyMap = new Map()
      forecastData.list.forEach(item => {
        const date = new Date(item.dt * 1000)
        const dayKey = date.toDateString()
        const hour = date.getHours()
        
        if (!dailyMap.has(dayKey)) {
          dailyMap.set(dayKey, {
            date: item.dt,
            temp_max: item.main.temp_max,
            temp_min: item.main.temp_min,
            icon: item.weather[0].icon,
            description: item.weather[0].description,
            pop: item.pop,
            humidity: item.main.humidity,
            windSpeed: item.wind?.speed || 0,
            windDeg: item.wind?.deg || 0,
            windGust: item.wind?.gust || 0,
            cloudCover: item.clouds?.all || 0,
            pressure: item.main.pressure,
            morning: null,
            afternoon: null,
            evening: null,
            night: null,
            count: 1
          })
        } else {
          const existing = dailyMap.get(dayKey)
          existing.temp_max = Math.max(existing.temp_max, item.main.temp_max)
          existing.temp_min = Math.min(existing.temp_min, item.main.temp_min)
          existing.pop = Math.max(existing.pop, item.pop)
          existing.humidity = Math.max(existing.humidity, item.main.humidity)
          existing.windSpeed = Math.max(existing.windSpeed, item.wind?.speed || 0)
          existing.windGust = Math.max(existing.windGust, item.wind?.gust || 0)
          existing.cloudCover = Math.max(existing.cloudCover, item.clouds?.all || 0)
          existing.count++
          
          // Categorize by time of day
          if (hour >= 6 && hour < 12 && !existing.morning) {
            existing.morning = { temp: Math.round(item.main.temp), icon: item.weather[0].icon }
          } else if (hour >= 12 && hour < 18 && !existing.afternoon) {
            existing.afternoon = { temp: Math.round(item.main.temp), icon: item.weather[0].icon }
            existing.icon = item.weather[0].icon
          } else if (hour >= 18 && hour < 22 && !existing.evening) {
            existing.evening = { temp: Math.round(item.main.temp), icon: item.weather[0].icon }
          } else if ((hour >= 22 || hour < 6) && !existing.night) {
            existing.night = { temp: Math.round(item.main.temp), icon: item.weather[0].icon }
          }
        }
      })

      // Convert to array and sort by date
      const daily = Array.from(dailyMap.values())
        .sort((a, b) => a.date - b.date)
        .map(item => ({
          date: item.date,
          temp_max: Math.round(item.temp_max),
          temp_min: Math.round(item.temp_min),
          icon: item.icon,
          description: item.description,
          pop: Math.round(item.pop * 100),
          humidity: item.humidity,
          windSpeed: Math.round(item.windSpeed * 3.6), // Convert to km/h
          windDeg: item.windDeg,
          windGust: Math.round((item.windGust || 0) * 3.6),
          cloudCover: item.cloudCover,
          pressure: item.pressure,
          morning: item.morning,
          afternoon: item.afternoon,
          evening: item.evening,
          night: item.night
        }))
      setDailyForecast(daily)

      // Set current weather data with all available metrics
      const sunrise = currentData.sys.sunrise
      const sunset = currentData.sys.sunset
      const now = Math.floor(Date.now() / 1000)
      const isDay = now > sunrise && now < sunset

      // Calculate derived metrics
      const temp = currentData.main.temp
      const humidity = currentData.main.humidity
      const windSpeed = currentData.wind?.speed || 0
      const windGust = currentData.wind?.gust || 0
      
      // Dew point calculation (approximate)
      const dewPoint = temp - ((100 - humidity) / 5)
      
      // Heat index calculation (simplified)
      const heatIndex = temp > 27 && humidity > 40 
        ? 0.5 * (temp + 61.0 + ((temp - 68.0) * 1.2) + (humidity * 0.094))
        : temp
      
      // Wind chill (for temps below 10°C)
      const windChill = temp < 10 && windSpeed > 4.8
        ? 13.12 + 0.6215 * temp - 11.37 * Math.pow(windSpeed, 0.16) + 0.3965 * temp * Math.pow(windSpeed, 0.16)
        : temp

      // Wind direction in compass format
      const windDirections = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW']
      const windDir = windDirections[Math.round((currentData.wind?.deg || 0) / 22.5) % 16]

      setWeatherData({
        temperature: Math.round(temp),
        feelsLike: Math.round(currentData.main.feels_like),
        humidity: humidity,
        windSpeed: Math.round(windSpeed * 3.6), // Convert m/s to km/h
        windGust: Math.round(windGust * 3.6),
        windDeg: currentData.wind?.deg || 0,
        windDir: windDir,
        pressure: currentData.main.pressure,
        seaLevel: currentData.main.sea_level || currentData.main.pressure,
        groundLevel: currentData.main.grnd_level || currentData.main.pressure,
        visibility: currentData.visibility / 1000,
        uvIndex: 5, // OpenWeatherMap free tier doesn't include UV, using placeholder
        description: currentData.weather[0].description,
        icon: currentData.weather[0].icon,
        location: `${currentData.name}, ${currentData.sys.country}`,
        sunrise: sunrise,
        sunset: sunset,
        isDay: isDay,
        cloudCover: currentData.clouds?.all || 0,
        dewPoint: Math.round(dewPoint),
        heatIndex: Math.round(heatIndex),
        windChill: Math.round(windChill),
        tempMax: Math.round(currentData.main.temp_max),
        tempMin: Math.round(currentData.main.temp_min),
        coordinates: {
          lat: currentData.coord.lat,
          lon: currentData.coord.lon
        },
        timezone: currentData.timezone,
        country: currentData.sys.country
      })

      setLoading(false)
    } catch (error) {
      setError('Failed to fetch weather data')
      setLoading(false)
      console.error('Error fetching weather:', error)
    }
  }

  useEffect(() => {
    search('bhopal')
  }, [])

  const handleSearch = (e) => {
    if (e.key === 'Enter' || e.type === 'click') {
      search(inputRef.current.value)
    }
  }

  if (loading && !weatherData) {
    return (
      <div className="weather-container loading">
        <div className="loader"></div>
      </div>
    )
  }

  const gradient = weatherData ? getGradient(weatherData.icon, weatherData.isDay) : 'linear-gradient(180deg, #4facfe 0%, #00f2fe 100%)'

  return (
    <motion.div 
      className="weather-container"
      style={{ background: gradient }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      <div className="weather-content">
        {/* Search Bar */}
        <motion.div 
          className="search-bar"
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          <div className="search-input-wrapper">
            <Search className="search-icon" size={20} />
            <input 
              ref={inputRef}
              type="text"
              placeholder="Search for a city..."
              onKeyPress={handleSearch}
              className="search-input"
            />
            <button onClick={handleSearch} className="search-button">Search</button>
          </div>
        </motion.div>

        {error && (
          <motion.div 
            className="error-message"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            {error}
          </motion.div>
        )}

        {weatherData && (
          <AnimatePresence>
            <motion.div
              key={weatherData.location}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.5 }}
            >
              {/* Hero Section */}
              <motion.div
                className="hero-section"
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
              >
                <div className="location-name">{weatherData.location}</div>
                <div className="weather-icon-wrapper">
                  {getWeatherIcon(weatherData.icon, 'large')}
                </div>
                <div className="temperature-display">
                  {weatherData.temperature}°
                </div>
                <div className="weather-description">
                  {weatherData.description.charAt(0).toUpperCase() + weatherData.description.slice(1)}
                </div>
                <div className="feels-like">
                  Feels like {weatherData.feelsLike}°
                </div>
                <div className="high-low">
                  H:{dailyForecast[0]?.temp_max || weatherData.temperature}° 
                  {' '}L:{dailyForecast[0]?.temp_min || weatherData.temperature}°
                </div>
              </motion.div>

              {/* Details Grid Section */}
              <div className="details-section">
                {/* Hourly Forecast - Full Width */}
                <motion.div
                  className="grid-card hourly-card"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                >
                  <div className="section-title">Hourly Forecast</div>
                  <div className="hourly-scroll">
                    {hourlyForecast.map((hour, index) => (
                      <div key={index} className="hourly-item">
                        <div className="hourly-time">{formatTime(hour.time)}</div>
                        <div className="hourly-icon">
                          {getWeatherIcon(hour.icon, 'small')}
                        </div>
                        <div className="hourly-temp">{hour.temp}°</div>
                        {hour.pop > 10 && (
                          <div className="hourly-pop">{hour.pop}%</div>
                        )}
                      </div>
                    ))}
                  </div>
                </motion.div>

                {/* Daily Forecast Grid */}
                <div className="section-title" style={{gridColumn: '1 / -1', marginTop: '30px', marginBottom: '15px'}}>5-Day Forecast</div>
                {dailyForecast.map((day, index) => (
                  <motion.div
                    key={index}
                    className="grid-card daily-card"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.3 + index * 0.1 }}
                  >
                    <div className="daily-date">{formatDate(day.date)}</div>
                    <div className="daily-icon">
                      {getWeatherIcon(day.icon, 'medium')}
                    </div>
                    <div className="daily-temps">
                      <span className="daily-high">{day.temp_max}°</span>
                      <span className="daily-low">{day.temp_min}°</span>
                    </div>
                    {day.pop > 10 && (
                      <div className="daily-pop">Precipitation: {day.pop}%</div>
                    )}
                    <div className="daily-extras">
                      <span>Humidity: {day.humidity}%</span>
                      <span>Wind: {day.windSpeed}km/h</span>
                    </div>
                  </motion.div>
                ))}

                {/* Weather Details Grid */}
                <div className="section-title" style={{gridColumn: '1 / -1', marginTop: '30px', marginBottom: '15px'}}>Current Conditions</div>
                {[
                  { icon: <Sunrise size={24} />, label: 'Sunrise', value: formatTime(weatherData.sunrise) },
                  { icon: <Sunset size={24} />, label: 'Sunset', value: formatTime(weatherData.sunset) },
                  { icon: <Droplets size={24} />, label: 'Humidity', value: `${weatherData.humidity}%` },
                  { icon: <Wind size={24} />, label: 'Wind Speed', value: `${weatherData.windSpeed} km/h` },
                  { icon: <Compass size={24} />, label: 'Wind Direction', value: `${weatherData.windDir} (${weatherData.windDeg}°)` },
                  { icon: <Waves size={24} />, label: 'Wind Gust', value: `${weatherData.windGust} km/h` },
                  { icon: <Eye size={24} />, label: 'Visibility', value: `${weatherData.visibility.toFixed(1)} km` },
                  { icon: <Gauge size={24} />, label: 'Pressure', value: `${weatherData.pressure} hPa` },
                  { icon: <BarChart3 size={24} />, label: 'Sea Level', value: `${weatherData.seaLevel} hPa` },
                  { icon: <Activity size={24} />, label: 'Ground Level', value: `${weatherData.groundLevel} hPa` },
                  { icon: <Thermometer size={24} />, label: 'Feels Like', value: `${weatherData.feelsLike}°` },
                  { icon: <ThermometerSun size={24} />, label: 'Heat Index', value: `${weatherData.heatIndex}°` },
                  { icon: <Zap size={24} />, label: 'Wind Chill', value: `${weatherData.windChill}°` },
                  { icon: <Droplet size={24} />, label: 'Dew Point', value: `${weatherData.dewPoint}°` },
                  { icon: <Cloud size={24} />, label: 'Cloud Cover', value: `${weatherData.cloudCover}%` },
                  { icon: <Sun size={24} />, label: 'UV Index', value: `${weatherData.uvIndex}` },
                  { icon: <Navigation size={24} />, label: 'Coordinates', value: `${weatherData.coordinates.lat.toFixed(2)}, ${weatherData.coordinates.lon.toFixed(2)}` },
                  { icon: <Activity size={24} />, label: 'High / Low', value: `${weatherData.tempMax}° / ${weatherData.tempMin}°` },
                ].map((detail, index) => (
                  <motion.div
                    key={index}
                    className="grid-card detail-card"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.5 + index * 0.05 }}
                  >
                    <div className="detail-icon">{detail.icon}</div>
                    <div className="detail-label">{detail.label}</div>
                    <div className="detail-value">{detail.value}</div>
                  </motion.div>
                ))}

                {/* Statistics Grid */}
                <div className="section-title" style={{gridColumn: '1 / -1', marginTop: '30px', marginBottom: '15px'}}>Weather Statistics</div>
                {[
                  { label: 'Temperature Range', value: `${weatherData.tempMin}° - ${weatherData.tempMax}°`, detail: 'Daily variation' },
                  { label: 'Temperature Difference', value: `${weatherData.tempMax - weatherData.tempMin}°`, detail: 'Max - Min' },
                  { label: 'Feels Like Difference', value: `${Math.abs(weatherData.temperature - weatherData.feelsLike)}°`, detail: 'From actual temp' },
                  { label: 'Pressure Difference', value: `${Math.abs(weatherData.seaLevel - weatherData.groundLevel)}`, detail: 'hPa variation' },
                  { label: 'Wind Gust Ratio', value: `${weatherData.windGust > 0 ? (weatherData.windGust / weatherData.windSpeed).toFixed(1) : '1.0'}x`, detail: 'Gust to speed' },
                  { label: 'Dew Point Spread', value: `${Math.abs(weatherData.temperature - weatherData.dewPoint)}°`, detail: 'Temp - Dew point' },
                ].map((stat, index) => (
                  <motion.div
                    key={`stat-${index}`}
                    className="grid-card stat-card"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.8 + index * 0.1 }}
                  >
                    <div className="stat-label">{stat.label}</div>
                    <div className="stat-value">{stat.value}</div>
                    <div className="stat-detail">{stat.detail}</div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </AnimatePresence>
        )}
      </div>
    </motion.div>
  )
}

export default Weather
