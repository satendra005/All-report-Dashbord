const fs = require("fs");
const path = require("path");
const express = require("express");
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

app.use(express.static(__dirname));

const dataPath = path.join(__dirname, "data.json");

const defaultData = {
  universities: [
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
  ],
  nameOverrides: {},
  reportsData: {}
};

const normalizeData = (raw) => {
  const data = raw && typeof raw === "object" ? raw : {};
  return {
    universities: Array.isArray(data.universities) ? data.universities : [],
    nameOverrides: data.nameOverrides && typeof data.nameOverrides === "object" ? data.nameOverrides : {},
    reportsData: data.reportsData && typeof data.reportsData === "object" ? data.reportsData : {}
  };
};

const loadData = () => {
  if (!fs.existsSync(dataPath)) {
    fs.writeFileSync(dataPath, JSON.stringify(defaultData, null, 2));
    return { ...defaultData };
  }

  try {
    const raw = fs.readFileSync(dataPath, "utf8");
    return normalizeData(JSON.parse(raw));
  } catch {
    return { ...defaultData };
  }
};

const saveData = (data) => {
  fs.writeFileSync(dataPath, JSON.stringify(data, null, 2));
};

let sharedData = loadData();

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

app.get("/login.html", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

app.get("/api/data", (req, res) => {
  res.set("Cache-Control", "no-store");
  res.json(sharedData);
});

app.put("/api/data", (req, res) => {
  const next = normalizeData(req.body);
  sharedData = next;
  saveData(sharedData);
  res.json({ ok: true });
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
