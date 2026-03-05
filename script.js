function createUniversityKey(name) {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

const DEFAULT_UNIVERSITIES = [
  { name: "Global University", reports: 45, short: "GU", logoClass: "logo-blue" },
  { name: "City College", reports: 68, short: "CC", logoClass: "logo-navy" },
  { name: "Greenwood Institute", reports: 31, short: "GI", logoClass: "logo-green" },
  { name: "Oakwood University", reports: 15, short: "OU", logoClass: "logo-navy" },
  { name: "Sunset College", reports: 20, short: "SC", logoClass: "logo-teal" },
  { name: "Westhill University", reports: 16, short: "WU", logoClass: "logo-green" },
  { name: "Riverdale College", reports: 28, short: "RC", logoClass: "logo-blue" },
  { name: "Northbridge University", reports: 13, short: "NU", logoClass: "logo-navy" },
  { name: "Burnward University", reports: 18, short: "BU", logoClass: "logo-green" },
  { name: "Edenford College", reports: 20, short: "EC", logoClass: "logo-teal" },
  { name: "Lakeside University", reports: 24, short: "LU", logoClass: "logo-blue" },
  { name: "Pinecrest College", reports: 12, short: "PC", logoClass: "logo-green" },
  { name: "Silver Oak Institute", reports: 27, short: "SI", logoClass: "logo-navy" },
  { name: "Grandview University", reports: 33, short: "GV", logoClass: "logo-teal" },
  { name: "Hilltop College", reports: 19, short: "HC", logoClass: "logo-blue" },
  { name: "Brighton University", reports: 40, short: "BR", logoClass: "logo-green" },
  { name: "Maple Leaf College", reports: 22, short: "ML", logoClass: "logo-navy" },
  { name: "Cedarfield Institute", reports: 17, short: "CI", logoClass: "logo-teal" },
  { name: "Royal Crest University", reports: 29, short: "RU", logoClass: "logo-blue" },
  { name: "Harborview College", reports: 14, short: "HV", logoClass: "logo-green" }
];

const DATA_ENDPOINT = "/api/data";
let dataCache = null;

function normalizeData(raw) {
  const data = raw && typeof raw === "object" ? raw : {};
  return {
    universities: Array.isArray(data.universities) ? data.universities : [],
    nameOverrides: data.nameOverrides && typeof data.nameOverrides === "object" ? data.nameOverrides : {},
    reportsData: data.reportsData && typeof data.reportsData === "object" ? data.reportsData : {}
  };
}

async function loadData(force = false) {
  if (dataCache && !force) {
    return dataCache;
  }

  const response = await fetch(`${DATA_ENDPOINT}?t=${Date.now()}`, {
    cache: "no-store",
  });
  if (!response.ok) {
    throw new Error("Unable to load shared data.");
  }

  const json = await response.json();
  dataCache = normalizeData(json);
  return dataCache;
}

async function saveData(nextData) {
  dataCache = normalizeData(nextData);
  const response = await fetch(DATA_ENDPOINT, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(dataCache),
  });
  if (!response.ok) {
    throw new Error("Unable to save shared data.");
  }
}

function getDataSnapshot() {
  return dataCache || normalizeData({});
}

const searchInput = document.getElementById("searchInput");
const sortSelect = document.getElementById("sortSelect");
const cardGrid = document.getElementById("cardGrid");
const brandLogoImage = document.getElementById("brandLogoImage");
const addUniversityBtn = document.getElementById("addUniversityBtn");
const universityModal = document.getElementById("universityModal");
const universityNameInput = document.getElementById("universityNameInput");
const confirmAddUniversityBtn = document.getElementById("confirmAddUniversityBtn");
const cancelModalBtn = document.getElementById("cancelModalBtn");
const modalTitle = document.getElementById("modalTitle");
const imageExtensions = ["png", "jpg", "jpeg", "webp", "svg"];
const logoClassCycle = ["logo-blue", "logo-green", "logo-navy", "logo-teal"];
let modalMode = "add";
let editingUniversityKey = null;



function buildShortName(name) {
  const tokens = name.split(" ").filter(Boolean);
  if (!tokens.length) {
    return "UN";
  }

  if (tokens.length === 1) {
    return tokens[0].slice(0, 2).toUpperCase();
  }

  return `${tokens[0][0]}${tokens[1][0]}`.toUpperCase();
}

function prepareUniversityRecord(university, fallbackLogoClass = "logo-blue") {
  const baseName = (university.baseName || university.name || "University").trim();
  const key = (university.key || createUniversityKey(baseName)).trim();

  return {
    name: (university.name || baseName).trim(),
    baseName,
    key,
    reports: Number(university.reports || 0),
    short: (university.short || buildShortName(baseName)).toUpperCase(),
    logoClass: university.logoClass || fallbackLogoClass,
    logo: university.logo || undefined
  };
}

let universities = [];

function getUniversityNameOverrides() {
  return getDataSnapshot().nameOverrides;
}

function getUniversityReportsData() {
  return getDataSnapshot().reportsData;
}

function applyUniversityNameOverrides() {
  const overrides = getUniversityNameOverrides();
  const reportsData = getUniversityReportsData();

  universities.forEach((university) => {
    const overridden = overrides[university.key];
    university.name = overridden && overridden.trim() ? overridden.trim() : university.baseName;

    const universityReports = reportsData[university.key];
    if (Array.isArray(universityReports)) {
      university.reports = universityReports.length;
    }
  });
}

function withCacheBuster(url) {
  const separator = url.includes("?") ? "&" : "?";
  return `${url}${separator}v=${Date.now()}`;
}

function getBrandLogoCandidates() {
  const cleanCandidates = imageExtensions.map((extension) => `assets/logos/brand-logo.${extension}`);
  const legacyCandidates = imageExtensions.map((extension) => `assets/logos/uniview-logo.${extension}`);
  const importedFileCandidate = "assets/logos/uni-logo%20logo-navy%20show-fallback.png";
  return [...cleanCandidates, ...legacyCandidates, importedFileCandidate];
}

function initializeBrandLogo() {
  if (!brandLogoImage) {
    return;
  }

  const parentLogo = brandLogoImage.parentElement;
  if (!parentLogo) {
    return;
  }

  const logoCandidates = getBrandLogoCandidates();
  let currentIndex = 0;

  const loadCandidate = (index) => {
    currentIndex = index;
    brandLogoImage.src = withCacheBuster(logoCandidates[index]);
  };

  brandLogoImage.addEventListener("load", () => {
    parentLogo.classList.remove("show-fallback");
  });

  brandLogoImage.addEventListener("error", () => {
    const nextIndex = currentIndex + 1;
    if (nextIndex < logoCandidates.length) {
      loadCandidate(nextIndex);
      return;
    }

    brandLogoImage.remove();
    parentLogo.classList.add("show-fallback");
  });

  loadCandidate(0);
}

function slugifyUniversityName(name) {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function getLogoCandidates(universityName) {
  const slug = slugifyUniversityName(universityName);
  return imageExtensions.map((extension) => `assets/logos/${slug}.${extension}`);
}

function getSortedData(data, sortMode) {
  const copy = [...data];
  switch (sortMode) {
    case "name-desc":
      copy.sort((a, b) => b.name.localeCompare(a.name));
      break;
    case "reports-desc":
      copy.sort((a, b) => b.reports - a.reports);
      break;
    case "reports-asc":
      copy.sort((a, b) => a.reports - b.reports);
      break;
    default:
      copy.sort((a, b) => a.name.localeCompare(b.name));
  }
  return copy;
}

function createLogo(item) {
  const autoCandidates = getLogoCandidates(item.baseName || item.name);
  const logoCandidates = item.logo ? [item.logo, ...autoCandidates] : autoCandidates;

  return `
    <div class="uni-logo ${item.logoClass} show-fallback">
      <img src="${logoCandidates[0]}" alt="${item.name} logo" data-candidates='${JSON.stringify(logoCandidates)}' data-index="0" />
      <span class="uni-initials">${item.short}</span>
    </div>
  `;
}

function bindLogoFallbackHandlers() {
  const logoImages = cardGrid.querySelectorAll(".uni-logo img");

  logoImages.forEach((logoImage) => {
    const parentLogo = logoImage.parentElement;
    if (!parentLogo) {
      return;
    }

    logoImage.addEventListener("load", () => {
      parentLogo.classList.remove("show-fallback");
    });

    logoImage.addEventListener("error", () => {
      const candidatesJson = logoImage.dataset.candidates || "[]";
      const candidates = JSON.parse(candidatesJson);
      const currentIndex = Number(logoImage.dataset.index || 0);
      const nextIndex = currentIndex + 1;

      if (nextIndex < candidates.length) {
        logoImage.dataset.index = String(nextIndex);
        logoImage.src = withCacheBuster(candidates[nextIndex]);
        return;
      }

      logoImage.remove();
      parentLogo.classList.add("show-fallback");
    });

    if (logoImage.complete) {
      if (logoImage.naturalWidth > 0) {
        parentLogo.classList.remove("show-fallback");
      } else {
        logoImage.dispatchEvent(new Event("error"));
      }
    } else {
      const candidatesJson = logoImage.dataset.candidates || "[]";
      const candidates = JSON.parse(candidatesJson);
      const currentIndex = Number(logoImage.dataset.index || 0);
      const currentCandidate = candidates[currentIndex] || logoImage.getAttribute("src");
      if (currentCandidate) {
        logoImage.src = withCacheBuster(currentCandidate);
      }
    }
  });
}

function createCard(item) {
  const encodedName = encodeURIComponent(item.name);
  const encodedKey = encodeURIComponent(item.key || createUniversityKey(item.name));
  const reportsCount = Number(item.reports || 0);
  const reportsDisplay = reportsCount > 0 ? reportsCount : "00";

  return `
    <article class="card" data-name="${encodedName}" data-key="${encodedKey}" data-reports="${reportsCount}" tabindex="0" role="button" aria-label="View ${item.name} reports">
      <button class="remove-card-btn" type="button" data-remove-key="${item.key}" title="Delete" aria-label="Delete university">
        <svg class="card-action-icon" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M6 7h12l-1 14H7L6 7zm3-3h6l1 2h4v2H4V6h4l1-2z"/>
        </svg>
      </button>
      <button class="edit-card-btn" type="button" data-edit-key="${item.key}" title="Edit" aria-label="Edit university">
        <svg class="card-action-icon" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zm17.71-10.04a1.003 1.003 0 0 0 0-1.42l-2.5-2.5a1.003 1.003 0 0 0-1.42 0L14.13 5.95l3.75 3.75 2.83-2.49z"/>
        </svg>
      </button>
      <span class="card-menu">⋮</span>
      ${createLogo(item)}
      <div class="uni-name">${item.name}</div>
      <div class="uni-reports">${reportsDisplay} Reports</div>
      <div class="tooltip">
        <h4>${item.name} Reports Overview</h4>
        <div class="count">
          <strong>${reportsDisplay}</strong>
          <small>Total Reports</small>
        </div>
        <p>Click below to add a new report or review existing ones.</p>
        <button type="button" data-open-reports="true">Add Report</button>
      </div>
    </article>
  `;
}

function redirectToReports(cardElement) {
  const encodedName = cardElement.dataset.name;
  const encodedKey = cardElement.dataset.key;
  const reports = cardElement.dataset.reports;
  if (!encodedName || !encodedKey || !reports) {
    return;
  }

  window.location.href = `reports.html?name=${encodedName}&key=${encodedKey}&reports=${encodeURIComponent(reports)}`;
}

function bindCardNavigation() {
  cardGrid.addEventListener("click", async (event) => {
    const openReportsButton = event.target.closest("[data-open-reports]");
    if (openReportsButton) {
      event.preventDefault();
      event.stopPropagation();
      const cardElement = event.target.closest(".card");
      if (cardElement) {
        redirectToReports(cardElement);
      }
      return;
    }

    const editButton = event.target.closest("[data-edit-key]");
    if (editButton) {
      event.preventDefault();
      event.stopPropagation();
      const editKey = editButton.dataset.editKey;
      const university = universities.find((item) => item.key === editKey);
      if (!university) {
        return;
      }

      modalMode = "edit";
      editingUniversityKey = university.key;
      if (modalTitle) {
        modalTitle.textContent = "Edit University";
      }
      if (confirmAddUniversityBtn) {
        confirmAddUniversityBtn.textContent = "Update";
      }

      openUniversityModal(university.name);
      return;
    }

    const removeButton = event.target.closest("[data-remove-key]");
    if (removeButton) {
      event.preventDefault();
      event.stopPropagation();
      const removeKey = removeButton.dataset.removeKey;
      if (!removeKey) {
        return;
      }

      const confirmed = window.confirm("Remove this university card from dashboard?");
      if (!confirmed) {
        return;
      }

      universities = universities.filter((item) => item.key !== removeKey);

      const data = getDataSnapshot();
      data.universities = universities;
      if (Object.prototype.hasOwnProperty.call(data.nameOverrides, removeKey)) {
        delete data.nameOverrides[removeKey];
      }
      if (Object.prototype.hasOwnProperty.call(data.reportsData, removeKey)) {
        delete data.reportsData[removeKey];
      }
      await saveData(data);
      render();
      return;
    }

    const cardElement = event.target.closest(".card");
    if (!cardElement) {
      return;
    }

    redirectToReports(cardElement);
  });

  cardGrid.addEventListener("keydown", (event) => {
    if (event.key !== "Enter" && event.key !== " ") {
      return;
    }

    const cardElement = event.target.closest(".card");
    if (!cardElement) {
      return;
    }

    event.preventDefault();
    redirectToReports(cardElement);
  });
}

function openUniversityModal(initialName = "") {
  if (!universityModal) {
    return;
  }

  universityModal.classList.remove("hidden");
  if (universityNameInput) {
    universityNameInput.value = initialName;
    universityNameInput.focus();
  }
}

function closeUniversityModal() {
  if (!universityModal) {
    return;
  }

  universityModal.classList.add("hidden");
  modalMode = "add";
  editingUniversityKey = null;
  if (modalTitle) {
    modalTitle.textContent = "Add University";
  }
  if (confirmAddUniversityBtn) {
    confirmAddUniversityBtn.textContent = "OK";
  }
}

async function addUniversityCard() {
  if (!universityNameInput) {
    return;
  }

  const inputName = universityNameInput.value.trim();
  if (!inputName) {
    window.alert("Please enter university name.");
    return;
  }

  let key = createUniversityKey(inputName);
  let suffix = 2;
  while (universities.some((item) => item.key === key)) {
    key = `${createUniversityKey(inputName)}-${suffix}`;
    suffix += 1;
  }

  const nextLogoClass = logoClassCycle[universities.length % logoClassCycle.length];
  const newCard = prepareUniversityRecord(
    {
      name: inputName,
      baseName: inputName,
      key,
      reports: 0,
      short: buildShortName(inputName),
      logoClass: nextLogoClass
    },
    nextLogoClass
  );

  universities.push(newCard);

  const data = getDataSnapshot();
  data.universities = universities;
  if (!Array.isArray(data.reportsData[key])) {
    data.reportsData[key] = [];
  }
  await saveData(data);

  closeUniversityModal();
  render();
}

async function updateUniversityCard() {
  if (!universityNameInput || !editingUniversityKey) {
    return;
  }

  const inputName = universityNameInput.value.trim();
  if (!inputName) {
    window.alert("Please enter university name.");
    return;
  }

  const university = universities.find((item) => item.key === editingUniversityKey);
  if (!university) {
    return;
  }

  university.name = inputName;
  university.baseName = inputName;
  university.short = buildShortName(inputName);

  const data = getDataSnapshot();
  data.nameOverrides[editingUniversityKey] = inputName;
  data.universities = universities;
  await saveData(data);
  closeUniversityModal();
  render();
}

async function submitUniversityModal() {
  if (modalMode === "edit") {
    await updateUniversityCard();
    return;
  }

  await addUniversityCard();
}

function render() {
  const query = searchInput.value.trim().toLowerCase();
  const filtered = universities.filter((u) => u.name.toLowerCase().includes(query));
  const sorted = getSortedData(filtered, sortSelect.value);

  if (!sorted.length) {
    cardGrid.innerHTML = '<div class="empty">No universities found for this search.</div>';
    return;
  }

  cardGrid.innerHTML = sorted.map(createCard).join("");
  bindLogoFallbackHandlers();
}

async function refreshReportCounts() {
  try {
    const data = await loadData(true);
    universities = data.universities.length
      ? data.universities.map((item, index) => prepareUniversityRecord(item, logoClassCycle[index % logoClassCycle.length]))
      : universities;
    applyUniversityNameOverrides();
    render();
  } catch (error) {
    console.error("Unable to refresh shared data", error);
  }
}

async function initDashboard() {
  try {
    const data = await loadData();
    if (!data.universities.length) {
      universities = DEFAULT_UNIVERSITIES.map((item, index) => prepareUniversityRecord(item, logoClassCycle[index % logoClassCycle.length]));
      const next = getDataSnapshot();
      next.universities = universities;
      await saveData(next);
    } else {
      universities = data.universities.map((item, index) => prepareUniversityRecord(item, logoClassCycle[index % logoClassCycle.length]));
    }
  } catch (error) {
    console.error("Unable to load shared data", error);
    universities = DEFAULT_UNIVERSITIES.map((item, index) => prepareUniversityRecord(item, logoClassCycle[index % logoClassCycle.length]));
  }

  initializeBrandLogo();
  bindCardNavigation();
  applyUniversityNameOverrides();
  render();
}

searchInput.addEventListener("input", render);
sortSelect.addEventListener("change", render);

initDashboard();

window.addEventListener("focus", refreshReportCounts);
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) {
    refreshReportCounts();
  }
});

if (addUniversityBtn) {
  addUniversityBtn.addEventListener("click", () => {
    modalMode = "add";
    editingUniversityKey = null;
    if (modalTitle) {
      modalTitle.textContent = "Add University";
    }
    if (confirmAddUniversityBtn) {
      confirmAddUniversityBtn.textContent = "OK";
    }
    if (universityNameInput) {
      universityNameInput.value = "";
    }
    openUniversityModal();
  });
}

if (cancelModalBtn) {
  cancelModalBtn.addEventListener("click", closeUniversityModal);
}

if (confirmAddUniversityBtn) {
  confirmAddUniversityBtn.addEventListener("click", () => {
    submitUniversityModal();
  });
}

if (universityModal) {
  universityModal.addEventListener("click", (event) => {
    if (event.target === universityModal) {
      closeUniversityModal();
    }
  });
}

if (universityNameInput) {
  universityNameInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      submitUniversityModal();
    }
  });
}