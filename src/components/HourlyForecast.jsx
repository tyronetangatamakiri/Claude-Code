import { getWeatherEmoji } from '../hooks/useWeather';

export default function HourlyForecast({ hourly }) {
  if (!hourly) return null;

  const now = new Date();
  const startIdx = hourly.time.findIndex(t => new Date(t) >= now);
  const hours = [];
  for (let i = startIdx; i < startIdx + 24 && i < hourly.time.length; i++) {
    if (i < 0) continue;
    hours.push({
      time: hourly.time[i],
      temp: hourly.temperature_2m[i],
      code: hourly.weather_code[i],
      precip: hourly.precipitation_probability[i],
      isDay: hourly.is_day[i],
    });
  }

  return (
    <div className="section">
      <h2 className="section-title">Next 24 Hours</h2>
      <div className="hourly-scroll">
        {hours.map((h) => {
          const d = new Date(h.time);
          const hour = d.toLocaleTimeString('en-NZ', {
            hour: 'numeric',
            hour12: true,
            timeZone: 'Pacific/Auckland',
          });
          return (
            <div className="hourly-item" key={h.time}>
              <span className="hourly-time">{hour}</span>
              <span className="hourly-emoji">{getWeatherEmoji(h.code, h.isDay)}</span>
              <span className="hourly-temp">{Math.round(h.temp)}°</span>
              {h.precip > 0 && (
                <span className="hourly-precip">{h.precip}%</span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
