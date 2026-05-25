(function () {
  const FAVORITES_KEY = "weatherNow.favorites";
  const LAST_SEARCH_KEY = "weatherNow.lastSearch";

  function readFavorites() {
    try {
      const stored = JSON.parse(localStorage.getItem(FAVORITES_KEY) || "[]");
      return Array.isArray(stored) ? stored : [];
    } catch (error) {
      localStorage.removeItem(FAVORITES_KEY);
      return [];
    }
  }

  function saveFavorites(favorites) {
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
  }

  function saveLastSearch(location) {
    sessionStorage.setItem(LAST_SEARCH_KEY, JSON.stringify(location));
  }

  function readLastSearch() {
    try {
      return JSON.parse(sessionStorage.getItem(LAST_SEARCH_KEY));
    } catch (error) {
      sessionStorage.removeItem(LAST_SEARCH_KEY);
      return null;
    }
  }

  window.WeatherNowStorage = {
    readFavorites,
    readLastSearch,
    saveFavorites,
    saveLastSearch
  };
}());
