import { useState, useEffect } from 'react';
import useWeather from './hooks/useWeather';
import CurrentWeather from './components/CurrentWeather';
import HourlyForecast from './components/HourlyForecast';
import DailyForecast from './components/DailyForecast';
import './App.css';

export default function App() {
  const { data, loading, error, lastUpdated, refetch } = useWeather();
  const [clock, setClock] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setClock(new Date()), 60_000);
    return () => clearInterval(timer);
  }, []);

  const formattedTime = clock.toLocaleTimeString('en-NZ', {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Pacific/Auckland',
  });

  const formattedDate = clock.toLocaleDateString('en-NZ', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'Pacific/Auckland',
  });

  return (
    <div className="app">
      <header className="header">
        <div className="header-left">
          <h1 className="city-name">Auckland</h1>
          <span className="city-region">New Zealand</span>
        </div>
        <div className="header-right">
          <span className="header-time">{formattedTime}</span>
          <span className="header-date">{formattedDate}</span>
        </div>
      </header>

      {loading && !data && (
        <div className="loading">
          <div className="spinner" />
          <p>Loading weather data...</p>
        </div>
      )}

      {error && (
        <div className="error">
          <p>Failed to load weather data: {error}</p>
          <button className="retry-btn" onClick={refetch}>Retry</button>
        </div>
      )}

      {data && (
        <main className="main">
          <CurrentWeather
            current={data.current}
            units={data.current_units}
          />
          <HourlyForecast hourly={data.hourly} />
          <DailyForecast daily={data.daily} />
        </main>
      )}

      {lastUpdated && (
        <footer className="footer">
          <span>
            Last updated: {lastUpdated.toLocaleTimeString('en-NZ', {
              hour: '2-digit',
              minute: '2-digit',
              second: '2-digit',
              timeZone: 'Pacific/Auckland',
            })}
          </span>
          <button className="refresh-btn" onClick={refetch} disabled={loading}>
            {loading ? 'Refreshing...' : 'Refresh'}
          </button>
        </footer>
      )}
    </div>
  );
}
