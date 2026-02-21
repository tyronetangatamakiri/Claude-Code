import { getWeatherDescription, getWeatherEmoji, getWindDirection } from '../hooks/useWeather';

export default function CurrentWeather({ current, units }) {
  if (!current) return null;

  const {
    temperature_2m,
    apparent_temperature,
    relative_humidity_2m,
    precipitation,
    weather_code,
    wind_speed_10m,
    wind_direction_10m,
    is_day,
  } = current;

  return (
    <div className="current-weather">
      <div className="current-main">
        <span className="weather-emoji">{getWeatherEmoji(weather_code, is_day)}</span>
        <div className="current-temp-group">
          <span className="current-temp">{Math.round(temperature_2m)}°</span>
          <span className="current-condition">{getWeatherDescription(weather_code)}</span>
        </div>
      </div>
      <div className="current-details">
        <DetailItem label="Feels like" value={`${Math.round(apparent_temperature)}°C`} />
        <DetailItem label="Humidity" value={`${relative_humidity_2m}%`} />
        <DetailItem label="Wind" value={`${wind_speed_10m} ${units.wind_speed_10m}`} extra={getWindDirection(wind_direction_10m)} />
        <DetailItem label="Precipitation" value={`${precipitation} ${units.precipitation}`} />
      </div>
    </div>
  );
}

function DetailItem({ label, value, extra }) {
  return (
    <div className="detail-item">
      <span className="detail-label">{label}</span>
      <span className="detail-value">
        {value}
        {extra && <span className="detail-extra"> {extra}</span>}
      </span>
    </div>
  );
}
