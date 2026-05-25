(function () {
  const GEOCODING_API = "https://geocoding-api.open-meteo.com/v1/search";
  const FORECAST_API = "https://api.open-meteo.com/v1/forecast";

  function normalizedName(name) {
    return name
      .trim()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();
  }

  async function fetchJson(url, signal) {
    const response = await fetch(url, { signal });
    if (!response.ok) {
      throw new Error("Le service météo ne répond pas actuellement.");
    }
    return response.json();
  }

  async function findLocations(query, signal, count = 10) {
    const url = new URL(GEOCODING_API);
    url.searchParams.set("name", query);
    url.searchParams.set("count", String(count));
    url.searchParams.set("language", "fr");
    url.searchParams.set("format", "json");

    const data = await fetchJson(url, signal);
    return (data.results || []).map((result) => ({
      name: result.name,
      country: result.country,
      latitude: result.latitude,
      longitude: result.longitude
    }));
  }

  async function findLocation(query, signal) {
    const locations = await findLocations(query, signal);
    if (locations.length === 0) {
      throw new Error("Ville introuvable. Vérifiez son nom puis réessayez.");
    }

    return locations.find(
      (location) => normalizedName(location.name) === normalizedName(query)
    ) || locations[0];
  }

  async function findWeather(location, signal) {
    const url = new URL(FORECAST_API);
    url.searchParams.set("latitude", location.latitude);
    url.searchParams.set("longitude", location.longitude);
    url.searchParams.set(
      "current",
      "temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,is_day"
    );
    url.searchParams.set("timezone", "auto");
    return fetchJson(url, signal);
  }

  window.WeatherNowApi = {
    findLocation,
    findLocations,
    findWeather
  };
}());
