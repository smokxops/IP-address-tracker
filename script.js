let map;
let marker;

// ==============================
// DOM ELEMENTS
// ==============================
const ipInput = document.getElementById("ipInput");
const trackBtn = document.getElementById("trackBtn");
const myIpBtn = document.getElementById("myIpBtn");
const exampleBtns = document.querySelectorAll("[data-ip]");
const yearEl = document.getElementById("year");

// ==============================
// EVENT LISTENERS
// ==============================

// Track button click
trackBtn.addEventListener("click", trackIP);

// Enter key support
ipInput.addEventListener("keypress", (e) => {
  if (e.key === "Enter") {
    trackIP();
  }
});

// Track my IP
myIpBtn.addEventListener("click", trackMyIP);

// Example IP buttons
exampleBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    ipInput.value = btn.dataset.ip;
    trackIP();
  });
});

// Footer year
yearEl.textContent = new Date().getFullYear();

// ==============================
// CORE FUNCTIONS
// ==============================

async function trackMyIP() {
  showLoading();
  hideError();

  try {
    const response = await fetch("https://api.ipify.org?format=json");
    const data = await response.json();
    ipInput.value = data.ip;
    await trackIP();
  } catch {
    showError("Failed to get your IP address. Please try again.");
    hideLoading();
  }
}

async function trackIP() {
  const ip = ipInput.value.trim();

  if (!ip) {
    showError("Please enter an IP address");
    return;
  }

  // Basic IPv4 validation
  const ipPattern = /^(\d{1,3}\.){3}\d{1,3}$/;
  if (!ipPattern.test(ip)) {
    showError("Please enter a valid IP address (e.g., 8.8.8.8)");
    return;
  }

  showLoading();
  hideError();
  hideResults();

  try {
    const response = await fetch(
      `https://ip-api.com/json/${ip}?fields=status,message,country,countryCode,regionName,city,zip,lat,lon,timezone,isp,query`
    );

    const data = await response.json();

    if (data.status === "fail") {
      showError(data.message || "IP lookup failed");
      hideLoading();
      return;
    }

    displayResults(data);
  } catch {
    showError("Failed to fetch IP data. Please try again.");
  } finally {
    hideLoading();
  }
}

// ==============================
// UI FUNCTIONS
// ==============================

function displayResults(data) {
  document.getElementById("ip").textContent = data.query;
  document.getElementById("location").textContent = data.city || "Unknown";
  document.getElementById("country").textContent =
    `${data.country} ${getCountryFlag(data.countryCode)}`;
  document.getElementById("region").textContent = data.regionName || "Unknown";
  document.getElementById("timezone").textContent = data.timezone || "Unknown";
  document.getElementById("isp").textContent = data.isp || "Unknown";
  document.getElementById("coordinates").textContent =
    `${data.lat}, ${data.lon}`;
  document.getElementById("postal").textContent = data.zip || "N/A";

  initMap(data.lat, data.lon, data.city, data.country, data.query);

  showResults();
}

function initMap(lat, lon, city, country, ip) {
  if (!map) {
    map = L.map("map").setView([lat, lon], 13);

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "© OpenStreetMap contributors",
    }).addTo(map);
  } else {
    map.setView([lat, lon], 13);
  }

  if (marker) {
    map.removeLayer(marker);
  }

  marker = L.marker([lat, lon])
    .addTo(map)
    .bindPopup(
      `<b>${city || "Unknown location"}</b><br>${country}<br>IP: ${ip}`
    )
    .openPopup();
}

// ==============================
// HELPERS
// ==============================

function getCountryFlag(code) {
  if (!code) return "";
  return code
    .toUpperCase()
    .split("")
    .map((char) => String.fromCodePoint(127397 + char.charCodeAt()))
    .join("");
}

function showLoading() {
  document.getElementById("loading").classList.remove("hidden");
}

function hideLoading() {
  document.getElementById("loading").classList.add("hidden");
}

function showResults() {
  document.getElementById("results").classList.remove("hidden");
}

function hideResults() {
  document.getElementById("results").classList.add("hidden");
}

function showError(message) {
  const errorEl = document.getElementById("error");
  errorEl.textContent = `⚠️ ${message}`;
  errorEl.classList.remove("hidden");
}

function hideError() {
  document.getElementById("error").classList.add("hidden");
}
