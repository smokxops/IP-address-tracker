let map;
let marker;

// DOM ELEMENTS

const ipInput = document.getElementById("ipInput");
const trackBtn = document.getElementById("trackBtn");
const myIpBtn = document.getElementById("myIpBtn");
const exampleBtns = document.querySelectorAll("[data-ip]");
const yearEl = document.getElementById("year");

// EVENT LISTENERS

trackBtn.addEventListener("click", trackIP);

ipInput.addEventListener("keypress", (e) => {
  if (e.key === "Enter") {
    trackIP();
  }
});

myIpBtn.addEventListener("click", trackMyIP);

exampleBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    ipInput.value = btn.dataset.ip;
    trackIP();
  });
});

yearEl.textContent = new Date().getFullYear();

// CORE FUNCTIONS

async function trackMyIP() {
  showLoading();
  hideError();

  try {
    const res = await fetch("https://api.ipify.org?format=json");
    const data = await res.json();
    ipInput.value = data.ip;
    await trackIP();
  } catch {
    showError("Unable to detect your IP address.");
    hideLoading();
  }
}

async function trackIP() {
  const ip = ipInput.value.trim();

  if (!ip) {
    showError("Please enter an IP address");
    return;
  }

  showLoading();
  hideError();
  hideResults();

  try {
    const response = await fetch(`https://ipapi.co/${ip}/json/`);
    const data = await response.json();

    if (data.error) {
      showError(data.reason || "Invalid IP address");
      return;
    }

    displayResults(data);
  } catch {
    showError("Failed to fetch IP data. Please try again.");
  } finally {
    hideLoading();
  }
}

// UI FUNCTIONS

function displayResults(data) {
  document.getElementById("ip").textContent = data.ip;
  document.getElementById("location").textContent = data.city || "Unknown";
  document.getElementById("country").textContent =
    `${data.country_name} ${getCountryFlag(data.country_code)}`;
  document.getElementById("region").textContent = data.region || "Unknown";
  document.getElementById("timezone").textContent = data.timezone || "Unknown";
  document.getElementById("isp").textContent = data.org || "Unknown";
  document.getElementById("coordinates").textContent =
    `${data.latitude}, ${data.longitude}`;
  document.getElementById("postal").textContent = data.postal || "N/A";

  initMap(
    data.latitude,
    data.longitude,
    data.city,
    data.country_name,
    data.ip
  );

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

// HELPERS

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
