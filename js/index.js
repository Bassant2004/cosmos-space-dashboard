const navLinks = document.querySelectorAll(".nav-link");
const sections = document.querySelectorAll(".app-section");
const sidebar = document.getElementById("sidebar");
const sidebarToggle = document.getElementById("sidebar-toggle");

function showSection(sectionId) {
  sections.forEach((sec) => {
    sec.classList.toggle("hidden", sec.dataset.section !== sectionId);
  });

  navLinks.forEach((link) => {
    const isActive = link.dataset.section === sectionId;
    link.classList.toggle("bg-blue-500/10", isActive);
    link.classList.toggle("text-blue-400", isActive);
    link.classList.toggle("text-slate-300", !isActive);
  });
}

navLinks.forEach((link) => {
  link.addEventListener("click", (e) => {
    e.preventDefault();
    showSection(link.dataset.section);
    sidebar?.classList.remove("sidebar-open");
  });
});

sidebarToggle?.addEventListener("click", () => {
  sidebar?.classList.toggle("sidebar-open");
});

// TODAY IN SPACE SECTION
const NASA_API_KEY = "Ddcj6zhNFWKQhKQgFQCCfM9THL6cfg9bkqRMtJJP";

const apodDateInput = document.getElementById("apod-date-input");
const loadDateBtn = document.getElementById("load-date-btn");
const todayApodBtn = document.getElementById("today-apod-btn");
const apodLoading = document.getElementById("apod-loading");
const apodImage = document.getElementById("apod-image");

function setApodLoading(isLoading) {
  apodLoading?.classList.toggle("hidden", !isLoading);
  apodImage?.classList.toggle("hidden", isLoading);
}

function renderAPOD(data) {
  if (!data) return;

  const dateEl = document.getElementById("apod-date");
  const titleEl = document.getElementById("apod-title");
  const dateDetailEl = document.getElementById("apod-date-detail");
  const explanationEl = document.getElementById("apod-explanation");
  const copyrightEl = document.getElementById("apod-copyright");
  const dateInfoEl = document.getElementById("apod-date-info");
  const mediaTypeEl = document.getElementById("apod-media-type");

  if (dateEl) dateEl.textContent = `Astronomy Picture of the Day - ${data.date}`;
  if (titleEl) titleEl.textContent = data.title || "Untitled";
  if (dateDetailEl) {
    dateDetailEl.innerHTML = `<i class="far fa-calendar mr-2"></i>${data.date || ""}`;
  }
  if (explanationEl) explanationEl.textContent = data.explanation || "";

  if (copyrightEl) {
    copyrightEl.textContent = data.copyright ? `© ${data.copyright.trim()}` : "© NASA / Public Domain";
  }

  if (dateInfoEl) dateInfoEl.textContent = data.date || "";
  if (mediaTypeEl) {
    mediaTypeEl.textContent = data.media_type === "video" ? "Video" : "Image";
  }

  if (apodImage && data.media_type === "image") {
    apodImage.src = data.hdurl || data.url || "./images/placeholder.webp";
    apodImage.alt = data.title || "Astronomy Picture of the Day";
  }
}

async function NASA_APOD(date = "2025-12-01") {
  setApodLoading(true);
  try {
    const url = date
      ? `https://api.nasa.gov/planetary/apod?api_key=${NASA_API_KEY}&date=${date}`
      : `https://api.nasa.gov/planetary/apod?api_key=${NASA_API_KEY}`;

    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    renderAPOD(data);
    return data;
  } catch (error) {
    console.error("Failed to fetch APOD:", error);
  } finally {
    setApodLoading(false);
  }
}

loadDateBtn?.addEventListener("click", () => {
  if (apodDateInput?.value) {
    NASA_APOD(apodDateInput.value);
  }
});

todayApodBtn?.addEventListener("click", () => {
  if (apodDateInput) apodDateInput.value = "";
  NASA_APOD("");
});

NASA_APOD(apodDateInput?.value || "2025-12-01");

// LAUNCHES SECTION
const LAUNCHES_API_URL = "https://lldev.thespacedevs.com/2.3.0/launches/upcoming/?limit=10";

const featuredLaunchEl = document.getElementById("featured-launch");
const launchesGridEl = document.getElementById("launches-grid");

let launchesCache = [];
let launchesLoaded = false;

function getLaunchStatusBadge(abbrev = "TBD") {
  if (abbrev === "Go") return "bg-green-500/90 text-white";
  if (abbrev === "TBC") return "bg-yellow-500/90 text-white";
  return "bg-blue-500/90 text-white";
}

function getLaunchImageUrl(launch) {
  if (!launch?.image) return "";
  if (typeof launch.image === "string") return launch.image;
  return launch.image.image_url || launch.image.thumbnail_url || "";
}

function getDaysUntilLaunch(netIso) {
  if (!netIso) return "—";
  const diffMs = new Date(netIso).getTime() - Date.now();
  return Math.max(0, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));
}

function formatLaunchDateUTC(netIso, monthStyle = "long") {
  if (!netIso) return "TBD";
  const date = new Date(netIso);
  if (Number.isNaN(date.getTime())) return "TBD";
  return date.toLocaleDateString("en-US", {
    month: monthStyle,
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

function formatLaunchTimeUTC(netIso) {
  if (!netIso) return "TBD";
  const date = new Date(netIso);
  if (Number.isNaN(date.getTime())) return "TBD";
  const time = date.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "UTC",
  });
  return `${time} UTC`;
}

function renderFeaturedLaunch(launch) {
  if (!featuredLaunchEl || !launch) return;

  const statusAbbrev = launch.status?.abbrev || "TBD";
  const imageUrl = getLaunchImageUrl(launch);
  const providerName = launch.launch_service_provider?.name || "Unknown Agency";
  const rocketName = launch.rocket?.configuration?.name || "Launch Vehicle";
  const locationName = launch.pad?.location?.name || "TBD";
  const countryName = launch.pad?.location?.country_code || "TBD";
  const description =
    launch.mission?.description ||
    "Mission details and telemetry will be updated once available.";

  featuredLaunchEl.innerHTML = `
    <div class="relative bg-slate-800/30 border border-slate-700 rounded-3xl overflow-hidden group hover:border-blue-500/50 transition-all">
      <div class="absolute inset-0 bg-linear-to-r from-blue-500/10 via-purple-500/10 to-pink-500/10 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"></div>
      <div class="relative grid grid-cols-1 lg:grid-cols-2 gap-6 p-8">
        <div class="flex flex-col justify-between">
          <div>
            <div class="flex items-center gap-3 mb-4">
              <span class="px-4 py-1.5 bg-blue-500/20 text-blue-400 rounded-full text-sm font-semibold flex items-center gap-2">
                <i class="fas fa-star"></i>
                Featured Launch
              </span>
              <span class="px-4 py-1.5 ${getLaunchStatusBadge(statusAbbrev)} rounded-full text-sm font-semibold">
                ${statusAbbrev}
              </span>
            </div>
            <h3 class="text-3xl font-bold mb-3 leading-tight">${launch.name || "Upcoming Launch"}</h3>
            <div class="flex flex-col xl:flex-row xl:items-center gap-4 mb-6 text-slate-400">
              <div class="flex items-center gap-2">
                <i class="fas fa-building"></i>
                <span>${providerName}</span>
              </div>
              <div class="flex items-center gap-2">
                <i class="fas fa-rocket"></i>
                <span>${rocketName}</span>
              </div>
            </div>
            <div class="inline-flex items-center gap-3 px-6 py-3 bg-linear-to-r from-blue-500/20 to-purple-500/20 rounded-xl mb-6">
              <i class="fas fa-clock text-2xl text-blue-400"></i>
              <div>
                <p class="text-2xl font-bold text-blue-400">${getDaysUntilLaunch(launch.net)}</p>
                <p class="text-xs text-slate-400">Days Until Launch</p>
              </div>
            </div>
            <div class="grid xl:grid-cols-2 gap-4 mb-6">
              <div class="bg-slate-900/50 rounded-xl p-4">
                <p class="text-xs text-slate-400 mb-1 flex items-center gap-2">
                  <i class="fas fa-calendar"></i>
                  Launch Date
                </p>
                <p class="font-semibold">${formatLaunchDateUTC(launch.net, "long")}</p>
              </div>
              <div class="bg-slate-900/50 rounded-xl p-4">
                <p class="text-xs text-slate-400 mb-1 flex items-center gap-2">
                  <i class="fas fa-clock"></i>
                  Launch Time
                </p>
                <p class="font-semibold">${formatLaunchTimeUTC(launch.net)}</p>
              </div>
              <div class="bg-slate-900/50 rounded-xl p-4">
                <p class="text-xs text-slate-400 mb-1 flex items-center gap-2">
                  <i class="fas fa-map-marker-alt"></i>
                  Location
                </p>
                <p class="font-semibold text-sm">${locationName}</p>
              </div>
              <div class="bg-slate-900/50 rounded-xl p-4">
                <p class="text-xs text-slate-400 mb-1 flex items-center gap-2">
                  <i class="fas fa-globe"></i>
                  Country
                </p>
                <p class="font-semibold">${countryName}</p>
              </div>
            </div>
            <p class="text-slate-300 leading-relaxed mb-6">${description}</p>
          </div>
          <div class="flex flex-col md:flex-row gap-3">
            <button
              type="button"
              data-launch-id="${launch.id || ""}"
              class="launch-details-btn flex-1 self-start md:self-center px-6 py-3 bg-blue-500 rounded-xl hover:bg-blue-600 transition-colors font-semibold flex items-center justify-center gap-2"
            >
              <i class="fas fa-info-circle"></i>
              View Full Details
            </button>
            <div class="icons self-end md:self-center flex gap-2">
              <button type="button" class="px-4 py-3 bg-slate-700 rounded-xl hover:bg-slate-600 transition-colors">
                <i class="far fa-heart"></i>
              </button>
              <button type="button" class="px-4 py-3 bg-slate-700 rounded-xl hover:bg-slate-600 transition-colors">
                <i class="fas fa-bell"></i>
              </button>
            </div>
          </div>
        </div>
        <div class="relative">
          <div class="relative h-full min-h-[400px] rounded-2xl overflow-hidden bg-slate-900/50 flex items-center justify-center">
            ${
              imageUrl
                ? `<img src="${imageUrl}" alt="${launch.name || "Launch"}" class="w-full h-full object-cover" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';" />
                   <div class="hidden items-center justify-center h-full w-full bg-slate-800">
                     <i class="fas fa-rocket text-9xl text-slate-700/50"></i>
                   </div>`
                : `<div class="flex items-center justify-center h-full w-full bg-slate-800">
                     <i class="fas fa-rocket text-9xl text-slate-700/50"></i>
                   </div>`
            }
            <div class="absolute inset-0 bg-linear-to-t from-slate-900 via-transparent to-transparent pointer-events-none"></div>
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderLaunchesGrid(launches = []) {
  if (!launchesGridEl) return;

  launchesGridEl.innerHTML = launches
    .map((launch) => {
      const statusAbbrev = launch.status?.abbrev || "TBD";
      const imageUrl = getLaunchImageUrl(launch);
      const providerName = launch.launch_service_provider?.name || "Unknown Agency";
      const rocketName = launch.rocket?.configuration?.name || "Rocket";
      const padName = launch.pad?.name || launch.pad?.location?.name || "TBD";

      return `
        <div
          data-launch-id="${launch.id || ""}"
          class="launch-card bg-slate-800/50 border border-slate-700 rounded-2xl overflow-hidden hover:border-blue-500/30 transition-all group cursor-pointer"
        >
          <div class="relative h-48 bg-slate-900/50 flex items-center justify-center overflow-hidden">
            ${
              imageUrl
                ? `<img src="${imageUrl}" alt="${launch.name || "Launch"}" class="w-full h-full object-cover" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';" />
                   <div class="hidden items-center justify-center h-full w-full">
                     <i class="fas fa-rocket text-5xl text-slate-700"></i>
                   </div>`
                : `<i class="fas fa-rocket text-5xl text-slate-700"></i>`
            }
            <div class="absolute top-3 right-3">
              <span class="px-3 py-1 ${getLaunchStatusBadge(statusAbbrev)} backdrop-blur-sm rounded-full text-xs font-semibold">
                ${statusAbbrev}
              </span>
            </div>
          </div>
          <div class="p-5">
            <div class="mb-3">
              <h4 class="font-bold text-lg mb-2 line-clamp-2 group-hover:text-blue-400 transition-colors">
                ${launch.name || "Upcoming Launch"}
              </h4>
              <p class="text-sm text-slate-400 flex items-center gap-2">
                <i class="fas fa-building text-xs"></i>
                ${providerName}
              </p>
            </div>
            <div class="space-y-2 mb-4 text-sm text-slate-300">
              <div class="flex items-center gap-2">
                <i class="fas fa-calendar text-slate-500 w-4"></i>
                <span>${formatLaunchDateUTC(launch.net, "short")}</span>
              </div>
              <div class="flex items-center gap-2">
                <i class="fas fa-clock text-slate-500 w-4"></i>
                <span>${formatLaunchTimeUTC(launch.net)}</span>
              </div>
              <div class="flex items-center gap-2">
                <i class="fas fa-rocket text-slate-500 w-4"></i>
                <span>${rocketName}</span>
              </div>
              <div class="flex items-center gap-2">
                <i class="fas fa-map-marker-alt text-slate-500 w-4"></i>
                <span class="line-clamp-1">${padName}</span>
              </div>
            </div>
            <div class="flex items-center gap-2 pt-4 border-t border-slate-700">
              <button
                type="button"
                data-launch-id="${launch.id || ""}"
                class="launch-details-btn flex-1 px-4 py-2 bg-slate-700 rounded-lg hover:bg-slate-600 transition-colors text-sm font-semibold"
              >
                Details
              </button>
              <button type="button" class="px-3 py-2 bg-slate-700 rounded-lg hover:bg-slate-600 transition-colors">
                <i class="far fa-heart"></i>
              </button>
            </div>
          </div>
        </div>
      `;
    })
    .join("");
}

async function fetchUpcomingLaunches(force = false) {
  if (launchesLoaded && !force && launchesCache.length) {
    return launchesCache;
  }

  try {
    const response = await fetch(LAUNCHES_API_URL);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    const results = Array.isArray(data.results) ? data.results : [];
    if (!results.length) return [];

    launchesCache = results;
    launchesLoaded = true;

    renderFeaturedLaunch(results[0]);
    renderLaunchesGrid(results.slice(1));

    return results;
  } catch (error) {
    console.error("Failed to fetch launches:", error);
    return [];
  }
}

document.addEventListener("click", (event) => {
  const detailsBtn = event.target.closest(".launch-details-btn");
  if (!detailsBtn) return;

  const launchId = detailsBtn.dataset.launchId;
  const selected = launchesCache.find((item) => String(item.id) === String(launchId));
  if (!selected) return;

  renderFeaturedLaunch(selected);
  featuredLaunchEl?.scrollIntoView({ behavior: "smooth", block: "start" });
});

document.querySelectorAll('[data-section="launches"], [data-target="launches"]').forEach((el) => {
  el.addEventListener("click", () => {
    fetchUpcomingLaunches();
  });
});

fetchUpcomingLaunches();

// PLANETS SECTION
const PLANETS_DATA = {
  mercury: {
    name: "Mercury",
    image: "./images/mercury.png",
    description:
      "Mercury is the smallest and innermost planet in the Solar System. Its orbit around the Sun takes 87.97 Earth days, the shortest of all the Sun's planets.",
    distance: "57.9M km",
    radius: "2,440 km",
    mass: "3.30 × 10²³ kg",
    density: "5.43 g/cm³",
    orbitalPeriod: "87.97 days",
    rotation: "58.6 days",
    moons: "0",
    gravity: "3.7 m/s²",
    discoverer: "Known since antiquity",
    discoveryDate: "Ancient",
    bodyType: "Planet",
    volume: "6.083 × 10¹⁰ km³",
    facts: [
      "Smallest planet in the Solar System",
      "Experiences extreme temperature swings",
      "Has a very thin exosphere",
      "No moons or ring system",
    ],
    perihelion: "46.0M km",
    aphelion: "69.8M km",
    eccentricity: "0.2056",
    inclination: "7.00°",
    axialTilt: "0.03°",
    temp: "167°C",
    escape: "4.25 km/s",
  },
  venus: {
    name: "Venus",
    image: "./images/venus.png",
    description:
      "Venus is the second planet from the Sun and has the densest atmosphere of the terrestrial planets, trapping heat in a runaway greenhouse effect.",
    distance: "108.2M km",
    radius: "6,052 km",
    mass: "4.87 × 10²⁴ kg",
    density: "5.24 g/cm³",
    orbitalPeriod: "224.7 days",
    rotation: "-243 days",
    moons: "0",
    gravity: "8.87 m/s²",
    discoverer: "Known since antiquity",
    discoveryDate: "Ancient",
    bodyType: "Planet",
    volume: "9.284 × 10¹¹ km³",
    facts: [
      "Hottest planet in the Solar System",
      "Rotates backward (retrograde)",
      "Thick sulfuric acid clouds",
      "Brightest natural object after the Moon",
    ],
    perihelion: "107.5M km",
    aphelion: "108.9M km",
    eccentricity: "0.0068",
    inclination: "3.39°",
    axialTilt: "177.36°",
    temp: "464°C",
    escape: "10.36 km/s",
  },
  earth: {
    name: "Earth",
    image: "./images/earth.png",
    description:
      "Earth is the third planet from the Sun and the only astronomical object known to harbor life. About 29% of Earth's surface is land and 71% is covered with water.",
    distance: "149.6M km",
    radius: "6,371 km",
    mass: "5.97 × 10²⁴ kg",
    density: "5.51 g/cm³",
    orbitalPeriod: "365.25 days",
    rotation: "24 hours",
    moons: "1",
    gravity: "9.8 m/s²",
    discoverer: "Known since antiquity",
    discoveryDate: "Ancient",
    bodyType: "Planet",
    volume: "1.083 × 10¹² km³",
    facts: [
      "Only known planet with liquid water",
      "Atmosphere contains 78% nitrogen",
      "Magnetic field protects from solar wind",
      "Formed 4.54 billion years ago",
    ],
    perihelion: "147.1M km",
    aphelion: "152.1M km",
    eccentricity: "0.0167",
    inclination: "0.00°",
    axialTilt: "23.44°",
    temp: "15°C",
    escape: "11.2 km/s",
  },
  mars: {
    name: "Mars",
    image: "./images/mars.png",
    description:
      "Mars is the fourth planet from the Sun and the second-smallest planet in the Solar System, often called the Red Planet due to iron oxide on its surface.",
    distance: "227.9M km",
    radius: "3,390 km",
    mass: "6.42 × 10²³ kg",
    density: "3.93 g/cm³",
    orbitalPeriod: "687 days",
    rotation: "24.6 hours",
    moons: "2",
    gravity: "3.71 m/s²",
    discoverer: "Known since antiquity",
    discoveryDate: "Ancient",
    bodyType: "Planet",
    volume: "1.631 × 10¹¹ km³",
    facts: [
      "Home to Olympus Mons, the largest volcano",
      "Has two small moons: Phobos and Deimos",
      "Polar ice caps contain water and dry ice",
      "Thin CO₂-dominated atmosphere",
    ],
    perihelion: "206.7M km",
    aphelion: "249.2M km",
    eccentricity: "0.0934",
    inclination: "1.85°",
    axialTilt: "25.19°",
    temp: "-65°C",
    escape: "5.03 km/s",
  },
  jupiter: {
    name: "Jupiter",
    image: "./images/jupiter.png",
    description:
      "Jupiter is the fifth planet from the Sun and the largest in the Solar System, a gas giant with a mass more than twice that of all other planets combined.",
    distance: "778.5M km",
    radius: "69,911 km",
    mass: "1.90 × 10²⁷ kg",
    density: "1.33 g/cm³",
    orbitalPeriod: "11.86 years",
    rotation: "9.9 hours",
    moons: "95",
    gravity: "24.79 m/s²",
    discoverer: "Known since antiquity",
    discoveryDate: "Ancient",
    bodyType: "Gas Giant",
    volume: "1.431 × 10¹⁵ km³",
    facts: [
      "Great Red Spot is a centuries-old storm",
      "Shortest day of all planets",
      "Strongest magnetic field in the Solar System",
      "Four large Galilean moons",
    ],
    perihelion: "740.5M km",
    aphelion: "816.6M km",
    eccentricity: "0.0489",
    inclination: "1.30°",
    axialTilt: "3.13°",
    temp: "-110°C",
    escape: "59.5 km/s",
  },
  saturn: {
    name: "Saturn",
    image: "./images/saturn.png",
    description:
      "Saturn is the sixth planet from the Sun and the second-largest in the Solar System, famous for its extensive icy ring system.",
    distance: "1.43B km",
    radius: "58,232 km",
    mass: "5.68 × 10²⁶ kg",
    density: "0.69 g/cm³",
    orbitalPeriod: "29.45 years",
    rotation: "10.7 hours",
    moons: "146",
    gravity: "10.44 m/s²",
    discoverer: "Known since antiquity",
    discoveryDate: "Ancient",
    bodyType: "Gas Giant",
    volume: "8.271 × 10¹⁴ km³",
    facts: [
      "Lowest average density of any planet",
      "Iconic multi-band ring system",
      "Titan has a dense nitrogen atmosphere",
      "Hexagonal jet stream at its north pole",
    ],
    perihelion: "1.35B km",
    aphelion: "1.51B km",
    eccentricity: "0.0565",
    inclination: "2.49°",
    axialTilt: "26.73°",
    temp: "-140°C",
    escape: "35.5 km/s",
  },
  uranus: {
    name: "Uranus",
    image: "./images/uranus.png",
    description:
      "Uranus is the seventh planet from the Sun and an ice giant with a dramatic axial tilt that makes it appear to roll on its side.",
    distance: "2.87B km",
    radius: "25,362 km",
    mass: "8.68 × 10²⁵ kg",
    density: "1.27 g/cm³",
    orbitalPeriod: "84 years",
    rotation: "-17.2 hours",
    moons: "28",
    gravity: "8.69 m/s²",
    discoverer: "William Herschel",
    discoveryDate: "13/03/1781",
    bodyType: "Ice Giant",
    volume: "6.833 × 10¹³ km³",
    facts: [
      "Rotates nearly on its side",
      "Coldest planetary atmosphere in the Solar System",
      "Methane gives it a cyan hue",
      "Has 13 faint rings",
    ],
    perihelion: "2.75B km",
    aphelion: "3.00B km",
    eccentricity: "0.0463",
    inclination: "0.77°",
    axialTilt: "97.77°",
    temp: "-195°C",
    escape: "21.3 km/s",
  },
  neptune: {
    name: "Neptune",
    image: "./images/neptune.png",
    description:
      "Neptune is the eighth and farthest known planet from the Sun, an ice giant known for supersonic winds and deep blue color.",
    distance: "4.50B km",
    radius: "24,622 km",
    mass: "1.02 × 10²⁶ kg",
    density: "1.64 g/cm³",
    orbitalPeriod: "164.8 years",
    rotation: "16.1 hours",
    moons: "16",
    gravity: "11.15 m/s²",
    discoverer: "Urbain Le Verrier, John Couch Adams, Johann Galle",
    discoveryDate: "23/09/1846",
    bodyType: "Ice Giant",
    volume: "6.254 × 10¹³ km³",
    facts: [
      "Strongest sustained winds in the Solar System",
      "First planet found by mathematical prediction",
      "Triton orbits backward (retrograde)",
      "Radiates more heat than it receives from the Sun",
    ],
    perihelion: "4.45B km",
    aphelion: "4.55B km",
    eccentricity: "0.0095",
    inclination: "1.77°",
    axialTilt: "28.32°",
    temp: "-200°C",
    escape: "23.5 km/s",
  },
};

function setText(id, value) {
  const el = document.getElementById(id);
  if (el) el.textContent = value;
}

function renderPlanetDetails(planetId) {
  const planet = PLANETS_DATA[planetId] || PLANETS_DATA.earth;

  setText("planet-detail-name", planet.name);
  setText("planet-detail-description", planet.description);
  setText("planet-distance", planet.distance);
  setText("planet-radius", planet.radius);
  setText("planet-mass", planet.mass);
  setText("planet-density", planet.density);
  setText("planet-orbital-period", planet.orbitalPeriod);
  setText("planet-rotation", planet.rotation);
  setText("planet-moons", planet.moons);
  setText("planet-gravity", planet.gravity);
  setText("planet-discoverer", planet.discoverer);
  setText("planet-discovery-date", planet.discoveryDate);
  setText("planet-body-type", planet.bodyType);
  setText("planet-volume", planet.volume);
  setText("planet-perihelion", planet.perihelion);
  setText("planet-aphelion", planet.aphelion);
  setText("planet-eccentricity", planet.eccentricity);
  setText("planet-inclination", planet.inclination);
  setText("planet-axial-tilt", planet.axialTilt);
  setText("planet-temp", planet.temp);
  setText("planet-escape", planet.escape);

  const imgEl = document.getElementById("planet-detail-image");
  if (imgEl) {
    imgEl.alt = `${planet.name} planet detailed realistic render`;
    imgEl.onerror = () => {
      imgEl.onerror = null;
      imgEl.src = "./images/earth.png";
    };
    imgEl.src = planet.image;
  }

  const factsEl = document.getElementById("planet-facts");
  if (factsEl) {
    factsEl.innerHTML = planet.facts
      .map(
        (fact) => `
          <li class="flex items-start">
            <i class="fas fa-check text-green-400 mt-1 mr-2"></i>
            <span class="text-slate-300">${fact}</span>
          </li>
        `
      )
      .join("");
  }

  document.querySelectorAll(".planet-card").forEach((card) => {
    const isActive = card.dataset.planetId === planetId;
    card.classList.toggle("ring-2", isActive);
    card.classList.toggle("ring-blue-500", isActive);
  });
}

function initPlanetsSection() {
  const grid = document.getElementById("planets-grid");
  if (!grid || grid.dataset.bound === "true") return;
  grid.dataset.bound = "true";

  grid.addEventListener("click", (event) => {
    const card = event.target.closest(".planet-card");
    if (!card) return;
    renderPlanetDetails(card.dataset.planetId);
  });

  renderPlanetDetails("earth");
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initPlanetsSection);
} else {
  initPlanetsSection();
}