const { findLocation, findLocations, findWeather } = window.WeatherNowApi;
const {
  readFavorites,
  readLastSearch,
  saveFavorites,
  saveLastSearch: storeLastSearch
} = window.WeatherNowStorage;
const { weatherDescription, weatherPresentation } = window.WeatherNowWeather;

const elements = {
  body: document.body,
  cityInput: document.querySelector("#city-input"),
  suggestions: document.querySelector("#city-suggestions"),
  searchForm: document.querySelector("#search-form"),
  submitButton: document.querySelector("#submit-button"),
  feedback: document.querySelector("#feedback"),
  card: document.querySelector("#weather-card"),
  welcomeCard: document.querySelector("#welcome-card"),
  cityName: document.querySelector("#city-name"),
  description: document.querySelector("#description"),
  icon: document.querySelector("#weather-icon"),
  temperature: document.querySelector("#temperature"),
  localTime: document.querySelector("#local-time"),
  humidity: document.querySelector("#humidity"),
  wind: document.querySelector("#wind"),
  feelsLike: document.querySelector("#feels-like"),
  favoriteButton: document.querySelector("#favorite-button"),
  favoritesList: document.querySelector("#favorites-list"),
  favoriteCount: document.querySelector("#favorite-count"),
  emptyFavorites: document.querySelector("#empty-favorites"),
  lastSearch: document.querySelector("#last-search"),
  themeColor: document.querySelector('meta[name="theme-color"]')
};

let favorites = readFavorites();
let currentLocation = null;
let currentRequest = null;
let suggestionRequest = null;
let suggestionTimer = null;
let suggestions = [];
let activeSuggestionIndex = -1;

function locationId(location) {
  return `${Number(location.latitude).toFixed(4)}:${Number(location.longitude).toFixed(4)}`;
}

function locationLabel(location) {
  return [location.name, location.country].filter(Boolean).join(", ");
}

function setFeedback(message, type = "") {
  elements.feedback.textContent = message;
  elements.feedback.classList.toggle("error", type === "error");
}

function setLoading(isLoading) {
  elements.submitButton.disabled = isLoading;
  elements.submitButton.textContent = isLoading ? "Chargement..." : "Rechercher";
}

function updateTheme(code, isDay) {
  const presentation = weatherPresentation(code, isDay);
  elements.body.className = presentation.theme;
  elements.icon.textContent = presentation.icon;

  const themeColors = {
    "theme-sunny": "#c96a13",
    "theme-cloudy": "#47677b",
    "theme-rainy": "#186388",
    "theme-night": "#101c35"
  };
  elements.themeColor.setAttribute("content", themeColors[presentation.theme]);
}

function updateFavoriteButton() {
  const saved = currentLocation
    && favorites.some((favorite) => locationId(favorite) === locationId(currentLocation));

  elements.favoriteButton.classList.toggle("saved", Boolean(saved));
  elements.favoriteButton.innerHTML = saved
    ? '<span aria-hidden="true">✓</span> Retirer des favoris'
    : '<span aria-hidden="true">+</span> Ajouter aux favoris';
}

function renderWeather(location, weather) {
  currentLocation = location;
  const label = locationLabel(location);
  const current = weather.current;

  elements.cityName.textContent = label;
  elements.description.textContent = weatherDescription(current.weather_code);
  elements.temperature.textContent = `${Math.round(current.temperature_2m)}°`;
  elements.localTime.textContent = `Mise à jour : ${current.time.slice(11, 16)}`;
  elements.humidity.textContent = `${current.relative_humidity_2m}%`;
  elements.wind.textContent = `${Math.round(current.wind_speed_10m)} km/h`;
  elements.feelsLike.textContent = `${Math.round(current.apparent_temperature)}°C`;

  updateTheme(current.weather_code, Boolean(current.is_day));
  updateFavoriteButton();
  elements.card.classList.remove("hidden");
  elements.welcomeCard.classList.add("hidden");
  setFeedback(`Données actuelles affichées pour ${label}.`);
}

function saveLastSearch(location) {
  storeLastSearch(location);
  renderLastSearch();
}

function renderLastSearch() {
  const lastSearch = readLastSearch();
  if (!lastSearch) {
    elements.lastSearch.classList.add("hidden");
    return;
  }

  elements.lastSearch.textContent = `Dernière recherche : ${locationLabel(lastSearch)}`;
  elements.lastSearch.classList.remove("hidden");
}

async function displayLocation(location, saveAsLatest = true) {
  if (currentRequest) {
    currentRequest.abort();
  }
  const request = new AbortController();
  currentRequest = request;
  setLoading(true);
  setFeedback("Récupération des données météo...");

  try {
    const weather = await findWeather(location, request.signal);
    renderWeather(location, weather);
    if (saveAsLatest) {
      saveLastSearch(location);
    }
  } catch (error) {
    if (error.name !== "AbortError") {
      setFeedback(error.message || "Impossible de charger la météo.", "error");
    }
  } finally {
    if (currentRequest === request) {
      setLoading(false);
    }
  }
}

async function searchCity(query) {
  hideSuggestions();
  if (currentRequest) {
    currentRequest.abort();
  }
  const request = new AbortController();
  currentRequest = request;
  setLoading(true);
  setFeedback("Recherche de la ville...");

  try {
    const location = await findLocation(query, request.signal);
    const weather = await findWeather(location, request.signal);
    renderWeather(location, weather);
    saveLastSearch(location);
  } catch (error) {
    if (error.name !== "AbortError") {
      setFeedback(error.message || "Impossible de terminer la recherche.", "error");
    }
  } finally {
    if (currentRequest === request) {
      setLoading(false);
    }
  }
}

function hideSuggestions() {
  clearTimeout(suggestionTimer);
  if (suggestionRequest) {
    suggestionRequest.abort();
    suggestionRequest = null;
  }
  suggestions = [];
  activeSuggestionIndex = -1;
  elements.suggestions.replaceChildren();
  elements.suggestions.classList.add("hidden");
  elements.cityInput.setAttribute("aria-expanded", "false");
  elements.cityInput.removeAttribute("aria-activedescendant");
}

function setActiveSuggestion(index) {
  if (suggestions.length === 0) {
    return;
  }

  activeSuggestionIndex = (index + suggestions.length) % suggestions.length;
  const options = elements.suggestions.querySelectorAll(".suggestion");
  options.forEach((option, optionIndex) => {
    const active = optionIndex === activeSuggestionIndex;
    option.classList.toggle("active", active);
    option.setAttribute("aria-selected", String(active));
  });
  elements.cityInput.setAttribute(
    "aria-activedescendant",
    `city-suggestion-${activeSuggestionIndex}`
  );
}

function chooseSuggestion(location) {
  elements.cityInput.value = location.name;
  hideSuggestions();
  displayLocation(location);
}

function renderSuggestions(locations) {
  suggestions = locations.filter((location, index, allLocations) => (
    index === allLocations.findIndex((item) => locationId(item) === locationId(location))
  ));
  activeSuggestionIndex = -1;
  elements.suggestions.replaceChildren();

  if (suggestions.length === 0) {
    hideSuggestions();
    return;
  }

  suggestions.forEach((location, index) => {
    const option = document.createElement("li");
    option.className = "suggestion";
    option.id = `city-suggestion-${index}`;
    option.setAttribute("role", "option");
    option.setAttribute("aria-selected", "false");

    const name = document.createElement("span");
    name.className = "suggestion-name";
    name.textContent = location.name;

    const country = document.createElement("span");
    country.className = "suggestion-country";
    country.textContent = location.country || "";

    option.append(name, country);
    option.addEventListener("mousedown", (event) => event.preventDefault());
    option.addEventListener("click", () => chooseSuggestion(location));
    elements.suggestions.append(option);
  });

  elements.suggestions.classList.remove("hidden");
  elements.cityInput.setAttribute("aria-expanded", "true");
}

async function suggestCities(query) {
  if (suggestionRequest) {
    suggestionRequest.abort();
  }
  const request = new AbortController();
  suggestionRequest = request;

  try {
    const locations = await findLocations(query, request.signal, 6);
    if (suggestionRequest === request && elements.cityInput.value.trim() === query) {
      renderSuggestions(locations);
    }
  } catch (error) {
    if (error.name !== "AbortError" && suggestionRequest === request) {
      hideSuggestions();
    }
  }
}

function scheduleSuggestions() {
  const query = elements.cityInput.value.trim();
  hideSuggestions();

  if (query.length < 2) {
    return;
  }

  suggestionTimer = setTimeout(() => suggestCities(query), 260);
}

function renderFavorites() {
  elements.favoritesList.replaceChildren();
  elements.favoriteCount.textContent = favorites.length;
  elements.emptyFavorites.classList.toggle("hidden", favorites.length > 0);

  favorites.forEach((favorite) => {
    const item = document.createElement("li");
    item.className = "favorite-item";

    const openButton = document.createElement("button");
    openButton.type = "button";
    openButton.className = "favorite-city";
    openButton.textContent = locationLabel(favorite);
    openButton.addEventListener("click", () => displayLocation(favorite));

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "delete-favorite";
    deleteButton.setAttribute("aria-label", `Retirer ${locationLabel(favorite)} des favoris`);
    deleteButton.textContent = "×";
    deleteButton.addEventListener("click", () => removeFavorite(favorite));

    item.append(openButton, deleteButton);
    elements.favoritesList.append(item);
  });
}

function removeFavorite(location) {
  favorites = favorites.filter((favorite) => locationId(favorite) !== locationId(location));
  saveFavorites(favorites);
  renderFavorites();
  updateFavoriteButton();
}

function toggleCurrentFavorite() {
  if (!currentLocation) {
    return;
  }

  const isSaved = favorites.some(
    (favorite) => locationId(favorite) === locationId(currentLocation)
  );

  if (isSaved) {
    removeFavorite(currentLocation);
  } else {
    favorites.push(currentLocation);
    saveFavorites(favorites);
    renderFavorites();
    updateFavoriteButton();
  }
}

elements.searchForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const query = elements.cityInput.value.trim();
  if (query) {
    searchCity(query);
  }
});

elements.cityInput.addEventListener("input", scheduleSuggestions);
elements.cityInput.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    hideSuggestions();
    return;
  }
  if (suggestions.length === 0) {
    return;
  }
  if (event.key === "ArrowDown") {
    event.preventDefault();
    setActiveSuggestion(activeSuggestionIndex + 1);
  } else if (event.key === "ArrowUp") {
    event.preventDefault();
    setActiveSuggestion(
      activeSuggestionIndex < 0 ? suggestions.length - 1 : activeSuggestionIndex - 1
    );
  } else if (event.key === "Enter" && activeSuggestionIndex >= 0) {
    event.preventDefault();
    chooseSuggestion(suggestions[activeSuggestionIndex]);
  }
});
elements.cityInput.addEventListener("blur", () => {
  window.setTimeout(hideSuggestions, 120);
});
elements.favoriteButton.addEventListener("click", toggleCurrentFavorite);
elements.lastSearch.addEventListener("click", () => {
  const lastSearch = readLastSearch();
  if (lastSearch) {
    displayLocation(lastSearch);
  }
});

renderFavorites();
renderLastSearch();
