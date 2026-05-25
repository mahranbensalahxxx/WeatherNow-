(function () {
  function weatherPresentation(code, isDay) {
    if (!isDay) {
      if (code >= 51) {
        return { icon: "☔", theme: "theme-night" };
      }
      return { icon: "☾", theme: "theme-night" };
    }

    if (code <= 1) {
      return { icon: "☀", theme: "theme-sunny" };
    }
    if (code <= 3 || code === 45 || code === 48) {
      return { icon: "☁", theme: "theme-cloudy" };
    }
    return { icon: "☔", theme: "theme-rainy" };
  }

  function weatherDescription(code) {
    const descriptions = {
      0: "ciel dégagé",
      1: "principalement dégagé",
      2: "partiellement nuageux",
      3: "couvert",
      45: "brouillard",
      48: "brouillard givrant",
      51: "bruine légère",
      53: "bruine modérée",
      55: "bruine dense",
      56: "bruine verglaçante légère",
      57: "bruine verglaçante dense",
      61: "pluie légère",
      63: "pluie modérée",
      65: "forte pluie",
      66: "pluie verglaçante légère",
      67: "forte pluie verglaçante",
      71: "neige légère",
      73: "neige modérée",
      75: "fortes chutes de neige",
      77: "grains de neige",
      80: "averses légères",
      81: "averses modérées",
      82: "fortes averses",
      85: "averses de neige légères",
      86: "fortes averses de neige",
      95: "orage",
      96: "orage avec grêle légère",
      99: "orage avec forte grêle"
    };
    return descriptions[code] || "conditions variables";
  }

  window.WeatherNowWeather = {
    weatherDescription,
    weatherPresentation
  };
}());
