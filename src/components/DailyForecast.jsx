import { getWeatherDescription, getWeatherEmoji } from '../hooks/useWeather';

export default function DailyForecast({ daily }) {
  if (!daily) return null;

  const days = daily.time.map((t, i) => ({
    date: t,
    code: daily.weather_code[i],
    max: daily.temperature_2m_max[i],
    min: daily.temperature_2m_min[i],
    precip: daily.precipitation_sum[i],
    precipProb: daily.precipitation_probability_max[i],
    wind: daily.wind_speed_10m_max[i],
    sunrise: daily.sunrise[i],
    sunset: daily.sunset[i],
  }));

  return (
    <div className="section">
      <h2 className="section-title">7-Day Forecast</h2>
      <div className="daily-list">
        {days.map((day) => {
          const d = new Date(day.date + 'T00:00:00');
          const isToday = new Date().toDateString() === d.toDateString();
          const dayName = isToday
            ? 'Today'
            : d.toLocaleDateString('en-NZ', { weekday: 'short', timeZone: 'Pacific/Auckland' });
          const dateStr = d.toLocaleDateString('en-NZ', {
            month: 'short',
            day: 'numeric',
            timeZone: 'Pacific/Auckland',
          });

          return (
            <div className="daily-item" key={day.date}>
              <div className="daily-day">
                <span className="daily-name">{dayName}</span>
                <span className="daily-date">{dateStr}</span>
              </div>
              <span className="daily-emoji">{getWeatherEmoji(day.code)}</span>
              <span className="daily-condition">{getWeatherDescription(day.code)}</span>
              <div className="daily-temps">
                <span className="daily-max">{Math.round(day.max)}°</span>
                <span className="daily-min">{Math.round(day.min)}°</span>
              </div>
              {day.precipProb > 0 && (
                <span className="daily-precip">💧 {day.precipProb}%</span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
