document.addEventListener("DOMContentLoaded", () => {
  const cityInput = document.getElementById("city-Input");
  const getWetherBtn = document.getElementById("get-wether-btn");
  const cityName = document.getElementById("city-name");
  const currentDate = document.getElementById("current-date");
  const currentTemp = document.getElementById("current-temp");
  const weatherCondition = document.getElementById("weather-condition");
  const weatherIcon = document.getElementById("weatherIcon");
  const feelsLike = document.getElementById("feels-like");
  const humidity = document.getElementById("feels-humidity");

  const maxTemp = document.getElementById("max-Temp");
  const minTemp = document.getElementById("min-Temp");
  const windSpeed = document.getElementById("wind-Speed");
  const eyeVisibility = document.getElementById("eye-Visibility");

  const API_KEY = "588e5f07ebdce4a1914sb7b1f450771e7dd"; //weather API Key for perticulor location
  const MAP_KEY = "cCt0fds8giyoOZoSHJsdOmFW"; //API Key for map
  const weatherInfo = document.getElementById("weather-info");
  const errorMsg = document.getElementById("error-msg");
  const map = L.map("weatherMap").setView([20.5937, 78.9629], 5);
  const cityImg = document.getElementById("city-image");
  const UNSPLASH_KEY = "LAIDFFcYy0HGqAPQfRozYrss9T2U7IqOWYzfZe4OUo5OZms"; // Get free key at ://unsplash.com
  const DEFAULT_IMAGE = "./Images/default.jpg";

  getWetherBtn.addEventListener("click", async () => {
    const city = cityInput.value.trim();
    if (!city) return;
    try {
      const weatherdData = await fetchWeatherData(city);
      displayWeatherData(weatherdData);
    } catch (error) {
      showerror();
    }
  });

  async function fetchWeatherData(city) {
    const url = `https://api.openweathermap.org/data/2.5/weather?q=${city}&units=metric&appid=${API_KEY}`;
    const response = await fetch(url);
    console.log(typeof response);
    console.log("RESPONSE", response);
    if (!response.ok) {
      throw new Error("City Not Found");
    }
    const data = await response.json();
    return data;
  }

  //Update background city image
  async function updateCityImage(cityName, weatherMain) {
    const query = encodeURIComponent(`${cityName} city ${weatherMain}`);
    const url = `https://api.unsplash.com/search/photos?query=${query}&orientation=landscape&per_page=1&client_id=${UNSPLASH_KEY}`;

    // Default image path
    const defaultImage = "Images/bg.jpg";
    // Show default image initially
    cityImg.src = defaultImage;
    cityImg.alt = "Default city image";
    cityImg.classList.remove("hidden");

    try {
      console.log("Fetching image from Unsplash...");
      const res = await fetch(url);
      console.log("API Status:", res.status);
      if (!res.ok) {
        const errorData = await res.json();
        console.error("Unsplash API Error:", errorData);
        throw new Error(`Unsplash API error: ${res.status}`);
      }
      const imgData = await res.json();
      console.log("Image data:", imgData);
      if (imgData.results && imgData.results.length > 0) {
        cityImg.src = imgData.results[0].urls.regular;
        cityImg.alt = `${cityName} - ${weatherMain}`;
        cityImg.classList.remove("hidden");
      } else {
        console.log("No city images found.");
        cityImg.classList.add("hidden");
      }
    } catch (error) {
      console.error("Error fetching city image:", error);
      cityImg.classList.add("hidden");
      cityImg.classList.remove("hidden");
    }
    // If Unsplash image URL is broken, show default image
    cityImg.onerror = function () {
      cityImg.onerror = null;
      cityImg.src = defaultImage;
    };
  }

  // Display Data
  function displayWeatherData(data) {
    // display information
    console.log(data);
    const { name, main, weather } = data;

    // city & country name start
    const regionNames = new Intl.DisplayNames(["en"], { type: "region" });
    const countryCode = data.sys.country; // e.g., "IN", "US", "JP"
    // const fullCountryName = regionNames.of(countryCode); // Converts "IN" -> "India"
    cityName.textContent = `${data.name}, ${countryCode}`;
    // city & country name end

    currentTemp.textContent = `${main.temp}`;
    weatherCondition.textContent = data.weather[0].description;
    const iconCode = data.weather[0].icon;
    weatherIcon.src = `https://openweathermap.org/payload/api/media/file/10d@2x.png`;
    weatherIcon.alt = data.weather[0].description;

    // Fetch city image from Unsplash
    updateCityImage(name, weather[0].main);

    //card image
    updateWeatherBackground(weather[0].main);
    //Update city date & time
    updateCityDate(data);

    //Fells Like
    feelsLike.textContent = `${main.feels_like}`;

    //Humadity
    humidity.textContent = `${main.humidity}`;

    // maxTemp
    maxTemp.textContent = `${main.temp_max}°C`;
    // minTemp
    minTemp.textContent = `${main.temp_min}°C`;
    // windSpeed
    windSpeed.textContent = `${data.wind.speed} m/s`;
    // eyeVisibility
    eyeVisibility.textContent = `${data.visibility / 1000} km`;

    // Add OpenStreetMap tiles
    L.tileLayer(
      `https://api.maptiler.com/maps/streets/{z}/{x}/{y}.png?key=${MAP_KEY}`,
      {
        attribution: "&copy; MapTiler &copy; OpenStreetMap contributors",
        tileSize: 512,
        zoomOffset: -1,
      },
    ).addTo(map);

    // Create a marker variable so we can move it on each search
    let marker;

    const lat = data.coord.lat;
    const lon = data.coord.lon;

    // Crucial: Tell Leaflet to recalculate size after removing 'hidden' class
    setTimeout(() => {
      map.invalidateSize();
      map.setView([lat, lon], 11);

      // Remove previous marker if it exists
      if (marker) {
        map.removeLayer(marker);
      }

      // Add new marker with a city popup
      marker = L.marker([lat, lon])
        .addTo(map)
        .bindPopup(
          `<b>${data.name}</b><br>${data.main.temp}°C - ${data.weather[0].description}`,
        )
        .openPopup();
    }, 100);

    // Show weather information
    weatherInfo.classList.remove("hidden");
    // Hide error message
    errorMsg.classList.add("hidden");
  }

  //Update card background image related weather
  function updateWeatherBackground(condition) {
    const weatherCard = document.getElementById("weather-card");

    // Check whether weather card exists
    if (!weatherCard) {
      console.error("Weather card element not found!");
      return;
    }

    // Handle empty or undefined condition
    if (!condition) {
      console.warn("Weather condition is missing!");
      condition = "clouds";
    }

    const weather = condition.toLowerCase().trim();

    // Remove previous weather classes
    weatherCard.classList.remove("sunny", "cloudy", "rainy", "foggy", "snow");

    // Apply background based on weather
    if (weather.includes("clear")) {
      weatherCard.classList.add("sunny");
    } else if (weather.includes("cloud")) {
      weatherCard.classList.add("cloudy");
    } else if (
      weather.includes("rain") ||
      weather.includes("drizzle") ||
      weather.includes("thunderstorm")
    ) {
      weatherCard.classList.add("rainy");
    } else if (
      weather.includes("fog") ||
      weather.includes("mist") ||
      weather.includes("haze")
    ) {
      weatherCard.classList.add("foggy");
    } else if (weather.includes("snow")) {
      weatherCard.classList.add("snow");
    } else {
      weatherCard.classList.add("cloudy");
    }

    console.log("Weather condition:", condition);
    console.log("Applied class:", weatherCard.className);
  }

  //Update city Date
  function updateCityDate(data) {
    // 1. Convert OpenWeather's Unix timestamp (seconds) + city timezone offset to milliseconds
    const localTimestamp = (data.dt + data.timezone) * 1000;
    const cityDate = new Date(localTimestamp);

    // 2. Format nicely (e.g., "Sunday, Nov 22, 2026 • 7:24 PM")
    const options = {
      weekday: "long",
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "UTC", // Must be 'UTC' since we already added data.timezone manually
    };

    const formattedDate = cityDate.toLocaleString("en-US", options);

    // 3. Display it in your #current-date element
    document.getElementById("current-date").textContent = formattedDate;
  }

  // Display error message
  function showerror() {
    console.log("weatherInfo:", weatherInfo);
    console.log("errorMsg:", errorMsg);
    // Hide weather information
    weatherInfo.classList.add("hidden");
    // Show error message
    errorMsg.classList.remove("hidden");
  }
});
