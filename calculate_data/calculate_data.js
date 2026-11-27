import fs from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";
import sqlite3 from "sqlite3";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const DB_PATH = join(
  __dirname,
  "..",
  "parseApartmentsData",
  "data",
  "meloParsedData",
  "melo_apartments_by_zip_code_map.sqlite",
);
const OUTPUT_DEPARTMENTS_DIR = join(
  __dirname,
  "..",
  "raw_data",
  "departments",
);
const OUTPUT_REGIONS_FILE = join(
  __dirname,
  "..",
  "calculated_data",
  "composed_for_client",
  "regions.json",
);

// Lambert93 to WGS84 conversion functions
function convertLambert93ToWgs84([x, y]) {
  const n = 0.725607765053267;
  const c = 11754255.426096;
  const xs = 700000;
  const ys = 12655612.049876;
  const e = 0.0818191910428158;
  const lon0 = (3 * Math.PI) / 180;

  const r = Math.sqrt((x - xs) ** 2 + (y - ys) ** 2);
  const gamma = Math.atan2(x - xs, ys - y);
  const lon = lon0 + gamma / n;
  const latIso = -(1 / n) * Math.log(Math.abs(r / c));

  let lat = 2 * Math.atan(Math.exp(latIso)) - Math.PI / 2;

  for (let i = 0; i < 6; i += 1) {
    lat =
      2 *
        Math.atan(
          Math.exp(latIso) *
            ((1 + e * Math.sin(lat)) / (1 - e * Math.sin(lat))) ** (e / 2),
        ) -
      Math.PI / 2;
  }

  return [
    Number(((lon * 180) / Math.PI).toFixed(7)),
    Number(((lat * 180) / Math.PI).toFixed(7)),
  ];
}

function isCoordinatePair(value) {
  return (
    Array.isArray(value) &&
    value.length >= 2 &&
    typeof value[0] === "number" &&
    typeof value[1] === "number"
  );
}

function isWgs84([x, y]) {
  return x >= -180 && x <= 180 && y >= -90 && y <= 90;
}

function convertCoordinates(value, stats) {
  if (isCoordinatePair(value)) {
    stats.total += 1;

    if (isWgs84(value)) return value;

    stats.converted += 1;
    return convertLambert93ToWgs84(value);
  }

  return value.map((item) => convertCoordinates(item, stats));
}

function convertGeometries(value, stats) {
  if (Array.isArray(value)) {
    return value.map((item) => convertGeometries(item, stats));
  }

  if (value && typeof value === "object") {
    if (value.type && Array.isArray(value.coordinates)) {
      return {
        ...value,
        coordinates: convertCoordinates(value.coordinates, stats),
      };
    }

    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [
        key,
        convertGeometries(item, stats),
      ]),
    );
  }

  return value;
}

// Load mapping and geometry files
const deptToRegion = JSON.parse(
  fs.readFileSync(
    join(__dirname, "..", "raw_data", "department_to_region.json"),
    "utf-8",
  ),
);
const departmentsGeoJson = JSON.parse(
  fs.readFileSync(
    join(__dirname, "..", "raw_data", "departments.geojson"),
    "utf-8",
  ),
);
const regionsGeoJson = JSON.parse(
  fs.readFileSync(
    join(__dirname, "..", "raw_data", "regions.geojson"),
    "utf-8",
  ),
);
const zipCodesGeoJson = JSON.parse(
  fs.readFileSync(
    join(__dirname, "..", "raw_data", "boundaries_by_zip_code.geojson"),
    "utf-8",
  ),
);

// Region names mapping
const regionNames = {
  "01": "Guadeloupe",
  "02": "Martinique",
  "03": "Guyane",
  "04": "La Réunion",
  "06": "Mayotte",
  11: "Île-de-France",
  24: "Centre-Val de Loire",
  27: "Bourgogne-Franche-Comté",
  28: "Normandie",
  32: "Hauts-de-France",
  44: "Grand Est",
  52: "Pays de la Loire",
  53: "Bretagne",
  75: "Nouvelle-Aquitaine",
  76: "Occitanie",
  84: "Auvergne-Rhône-Alpes",
  93: "Provence-Alpes-Côte d'Azur",
  94: "Corse",
};

// Department names mapping (subset - you may need to complete this)
const departmentNames = {
  "01": "Ain",
  "02": "Aisne",
  "03": "Allier",
  "04": "Alpes-de-Haute-Provence",
  "05": "Hautes-Alpes",
  "06": "Alpes-Maritimes",
  "07": "Ardèche",
  "08": "Ardennes",
  "09": "Ariège",
  10: "Aube",
  11: "Aude",
  12: "Aveyron",
  13: "Bouches-du-Rhône",
  14: "Calvados",
  15: "Cantal",
  16: "Charente",
  17: "Charente-Maritime",
  18: "Cher",
  19: "Corrèze",
  21: "Côte-d'Or",
  22: "Côtes-d'Armor",
  23: "Creuse",
  24: "Dordogne",
  25: "Doubs",
  26: "Drôme",
  27: "Eure",
  28: "Eure-et-Loir",
  29: "Finistère",
  "2A": "Corse-du-Sud",
  "2B": "Haute-Corse",
  30: "Gard",
  31: "Haute-Garonne",
  32: "Gers",
  33: "Gironde",
  34: "Hérault",
  35: "Ille-et-Vilaine",
  36: "Indre",
  37: "Indre-et-Loire",
  38: "Isère",
  39: "Jura",
  40: "Landes",
  41: "Loir-et-Cher",
  42: "Loire",
  43: "Haute-Loire",
  44: "Loire-Atlantique",
  45: "Loiret",
  46: "Lot",
  47: "Lot-et-Garonne",
  48: "Lozère",
  49: "Maine-et-Loire",
  50: "Manche",
  51: "Marne",
  52: "Haute-Marne",
  53: "Mayenne",
  54: "Meurthe-et-Moselle",
  55: "Meuse",
  56: "Morbihan",
  57: "Moselle",
  58: "Nièvre",
  59: "Nord",
  60: "Oise",
  61: "Orne",
  62: "Pas-de-Calais",
  63: "Puy-de-Dôme",
  64: "Pyrénées-Atlantiques",
  65: "Hautes-Pyrénées",
  66: "Pyrénées-Orientales",
  67: "Bas-Rhin",
  68: "Haut-Rhin",
  69: "Rhône",
  70: "Haute-Saône",
  71: "Saône-et-Loire",
  72: "Sarthe",
  73: "Savoie",
  74: "Haute-Savoie",
  75: "Paris",
  76: "Seine-Maritime",
  77: "Seine-et-Marne",
  78: "Yvelines",
  79: "Deux-Sèvres",
  80: "Somme",
  81: "Tarn",
  82: "Tarn-et-Garonne",
  83: "Var",
  84: "Vaucluse",
  85: "Vendée",
  86: "Vienne",
  87: "Haute-Vienne",
  88: "Vosges",
  89: "Yonne",
  90: "Territoire de Belfort",
  91: "Essonne",
  92: "Hauts-de-Seine",
  93: "Seine-Saint-Denis",
  94: "Val-de-Marne",
  95: "Val-d'Oise",
  971: "Guadeloupe",
  972: "Martinique",
  973: "Guyane",
  974: "La Réunion",
  976: "Mayotte",
};

let db;

function initDB() {
  return new Promise((resolve, reject) => {
    db = new sqlite3.Database(DB_PATH, (err) => {
      if (err) {
        console.error("DB connection error:", err.message);
        reject(err);
      } else {
        console.log("Connected to SQLite DB");
        resolve();
      }
    });
  });
}

function queryDB(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) {
        console.error("Query error:", err.message);
        reject(err);
      } else {
        resolve(rows);
      }
    });
  });
}

function calculateStats(prices, pricesPerSqm) {
  if (!prices || prices.length === 0) {
    return null;
  }

  const sortedPrices = [...prices].sort((a, b) => a - b);
  const sortedPricesPerSqm = [...pricesPerSqm].sort((a, b) => a - b);

  const median = (arr) => {
    const mid = Math.floor(arr.length / 2);
    return arr.length % 2 === 0 ? (arr[mid - 1] + arr[mid]) / 2 : arr[mid];
  };

  const percentile = (arr, p) => {
    const index = Math.ceil((p / 100) * arr.length) - 1;
    return arr[Math.max(0, index)];
  };

  return {
    median_price: Math.round(median(sortedPrices)),
    median_price_sqm: Math.round(median(sortedPricesPerSqm)),
    percentile_25_price: Math.round(percentile(sortedPrices, 25)),
    percentile_75_price: Math.round(percentile(sortedPrices, 75)),
    properties_count: prices.length,
  };
}

async function getApartmentsByZipCode(zipCode) {
  // Try the original zip code first
  let sql = `
    SELECT a.price, a.price_per_meter, a.room
    FROM apartments a
    JOIN zip_codes z ON a.zip_code_id = z.id
    WHERE z.code = ? AND a.price IS NOT NULL AND a.price_per_meter IS NOT NULL
  `;
  let result = await queryDB(sql, [zipCode]);

  // If no results and zip code has leading zeros, try without leading zeros
  if (result.length === 0 && zipCode.startsWith('0')) {
    const zipCodeWithoutLeadingZero = parseInt(zipCode, 10).toString();
    result = await queryDB(sql, [zipCodeWithoutLeadingZero]);
  }

  // If still no results and zip code is 4 digits, try with leading zero
  if (result.length === 0 && zipCode.length === 4) {
    const zipCodeWithLeadingZero = zipCode.padStart(5, '0');
    result = await queryDB(sql, [zipCodeWithLeadingZero]);
  }

  console.log(`      Found ${result.length} apartments`);
  return result;
}

async function aggregateByRooms(apartments) {
  const roomGroups = {
    all: { prices: [], pricesPerSqm: [] },
  };

  for (const apt of apartments) {
    roomGroups.all.prices.push(apt.price);
    roomGroups.all.pricesPerSqm.push(apt.price_per_meter);

    const roomKey = apt.room ? (apt.room >= 5 ? "5+" : String(apt.room)) : null;
    if (roomKey) {
      if (!roomGroups[roomKey]) {
        roomGroups[roomKey] = { prices: [], pricesPerSqm: [] };
      }
      roomGroups[roomKey].prices.push(apt.price);
      roomGroups[roomKey].pricesPerSqm.push(apt.price_per_meter);
    }
  }

  const stats = {
    all: calculateStats(roomGroups.all.prices, roomGroups.all.pricesPerSqm),
    rooms: {},
  };

  for (const [room, data] of Object.entries(roomGroups)) {
    if (room !== "all" && data.prices.length > 0) {
      stats.rooms[room] = calculateStats(data.prices, data.pricesPerSqm);
    }
  }

  return stats;
}

async function generateDepartmentFiles() {
  console.log("Starting department data generation...");

  // Create output directory
  if (!fs.existsSync(OUTPUT_DEPARTMENTS_DIR)) {
    fs.mkdirSync(OUTPUT_DEPARTMENTS_DIR, { recursive: true });
  }

  // Group departments by region
  const regionDepartments = {};
  for (const [deptCode, regionCode] of Object.entries(deptToRegion)) {
    if (!regionDepartments[regionCode]) {
      regionDepartments[regionCode] = [];
    }
    regionDepartments[regionCode].push(deptCode);
  }

  // Process each region
  for (const [regionCode, deptCodes] of Object.entries(regionDepartments)) {
    console.log(
      `\nProcessing region ${regionCode} (${regionNames[regionCode]})...`,
    );

    const departments = [];

    for (const deptCode of deptCodes) {
      console.log(
        `  Processing department ${deptCode} (${departmentNames[deptCode]})...`,
      );

      // Get department geometry and convert to WGS84 if needed
      const deptGeometryRaw = departmentsGeoJson.features.find(
        (f) => f.properties.code === deptCode,
      )?.geometry;

      if (!deptGeometryRaw) {
        console.warn(
          `    Warning: No geometry found for department ${deptCode}`,
        );
        continue;
      }

      // Convert department geometry to WGS84
      const deptConversionStats = { total: 0, converted: 0 };
      const deptGeometry = convertGeometries(deptGeometryRaw, deptConversionStats);
      if (deptConversionStats.converted > 0) {
        console.log(`    Converted ${deptConversionStats.converted} coordinates for department geometry`);
      }

      // Get all zip codes for this department
      const zipCodesInDept = zipCodesGeoJson.features.filter(
        (f) => f.properties.DEP === deptCode,
      );

      console.log(`    Found ${zipCodesInDept.length} zip codes`);

      const zipcodes = [];
      let deptAllApartments = [];

      for (const zipFeature of zipCodesInDept) {
        const zipCode = zipFeature.properties.ID;
        const zipName = zipFeature.properties.LIB;

        // Get apartments for this zip code
        const apartments = await getApartmentsByZipCode(zipCode);

        if (apartments.length > 0) {
          deptAllApartments = deptAllApartments.concat(apartments);
        }

        // Calculate stats for this zip code (use empty structure if no apartments)
        const stats = apartments.length > 0 ? await aggregateByRooms(apartments) : { all: null, rooms: {} };

        // Convert zip code geometry to WGS84
        const zipConversionStats = { total: 0, converted: 0 };
        const zipGeometry = convertGeometries(zipFeature.geometry, zipConversionStats);

        zipcodes.push({
          code: zipCode,
          name: zipName,
          stats: stats,
          geometry: zipGeometry,
        });
      }

      // Calculate department-level stats
      const deptStats = await aggregateByRooms(deptAllApartments);

      if (deptStats.all) {
        departments.push({
          code: deptCode,
          name: departmentNames[deptCode] || deptCode,
          stats: deptStats,
          geometry: deptGeometry,
          zipcodes: zipcodes,
        });

        console.log(
          `    Department ${deptCode}: ${deptStats.all.properties_count} properties`,
        );
      }
    }

    // Write region file
    if (departments.length > 0) {
      const regionData = {
        region_code: regionCode,
        region_name: regionNames[regionCode] || regionCode,
        departments: departments,
      };

      const outputPath = join(OUTPUT_DEPARTMENTS_DIR, `${regionCode}.json`);
      fs.writeFileSync(outputPath, JSON.stringify(regionData, null, 2));
      console.log(
        `✓ Written ${outputPath} (${departments.length} departments)`,
      );
    }
  }

  console.log("\n✓ Department data generation complete!");
}

async function generateRegionFile() {
  console.log("\nStarting region data generation...");

  // Group departments by region
  const regionDepartments = {};
  for (const [deptCode, regionCode] of Object.entries(deptToRegion)) {
    if (!regionDepartments[regionCode]) {
      regionDepartments[regionCode] = [];
    }
    regionDepartments[regionCode].push(deptCode);
  }

  const regions = [];

  for (const [regionCode, deptCodes] of Object.entries(regionDepartments)) {
    console.log(
      `\nProcessing region ${regionCode} (${regionNames[regionCode]})...`,
    );

    // Get region geometry
    const regionGeometry = regionsGeoJson.features.find(
      (f) => f.properties.code === regionCode,
    )?.geometry;

    if (!regionGeometry) {
      console.warn(`  Warning: No geometry found for region ${regionCode}`);
      continue;
    }

    // Get all zip codes in this region's departments
    const zipCodesInRegion = zipCodesGeoJson.features.filter((f) =>
      deptCodes.includes(f.properties.DEP),
    );

    console.log(`  Found ${zipCodesInRegion.length} zip codes`);

    let regionAllApartments = [];

    for (const zipFeature of zipCodesInRegion) {
      const zipCode = zipFeature.properties.ID;

      // Try the original zip code first
      let sql = `
        SELECT a.price, a.price_per_meter, a.room
        FROM apartments a
        JOIN zip_codes z ON a.zip_code_id = z.id
        WHERE z.code = ? AND a.price IS NOT NULL AND a.price_per_meter IS NOT NULL
      `;
      let apartments = await queryDB(sql, [zipCode]);

      // If no results and zip code has leading zeros, try without leading zeros
      if (apartments.length === 0 && zipCode.startsWith('0')) {
        const zipCodeWithoutLeadingZero = parseInt(zipCode, 10).toString();
        apartments = await queryDB(sql, [zipCodeWithoutLeadingZero]);
      }

      // If still no results and zip code is 4 digits, try with leading zero
      if (apartments.length === 0 && zipCode.length === 4) {
        const zipCodeWithLeadingZero = zipCode.padStart(5, '0');
        apartments = await queryDB(sql, [zipCodeWithLeadingZero]);
      }

      regionAllApartments = regionAllApartments.concat(apartments);
    }

    // Calculate region-level stats
    const regionStats = await aggregateByRooms(regionAllApartments);

    if (regionStats.all) {
      regions.push({
        code: regionCode,
        name: regionNames[regionCode] || regionCode,
        stats: regionStats,
        geometry: regionGeometry,
      });

      console.log(
        `  Region ${regionCode}: ${regionStats.all.properties_count} properties`,
      );
    }
  }

  // Write regions file
  const outputDir = dirname(OUTPUT_REGIONS_FILE);
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  const regionsData = { regions };
  fs.writeFileSync(OUTPUT_REGIONS_FILE, JSON.stringify(regionsData, null, 2));
  console.log(`\n✓ Written ${OUTPUT_REGIONS_FILE} (${regions.length} regions)`);
}

async function createIndexes() {
  console.log("Creating database indexes (this may take a few minutes)...");
  await queryDB(
    "CREATE INDEX IF NOT EXISTS idx_zip_codes_code ON zip_codes(code)",
  );
  await queryDB(
    "CREATE INDEX IF NOT EXISTS idx_apartments_zip_code_id ON apartments(zip_code_id)",
  );
  console.log("✓ Indexes created");
}

function cleanOutputDirectories() {
  console.log("Cleaning previously generated data...");

  // Clean departments directory
  if (fs.existsSync(OUTPUT_DEPARTMENTS_DIR)) {
    const files = fs.readdirSync(OUTPUT_DEPARTMENTS_DIR);
    let deletedCount = 0;
    for (const file of files) {
      const filePath = join(OUTPUT_DEPARTMENTS_DIR, file);
      if (fs.statSync(filePath).isFile()) {
        fs.unlinkSync(filePath);
        deletedCount++;
      }
    }
    console.log(`  Deleted ${deletedCount} files from ${OUTPUT_DEPARTMENTS_DIR}`);
  } else {
    fs.mkdirSync(OUTPUT_DEPARTMENTS_DIR, { recursive: true });
    console.log(`  Created directory ${OUTPUT_DEPARTMENTS_DIR}`);
  }

  // Clean regions file
  if (fs.existsSync(OUTPUT_REGIONS_FILE)) {
    fs.unlinkSync(OUTPUT_REGIONS_FILE);
    console.log(`  Deleted ${OUTPUT_REGIONS_FILE}`);
  }

  console.log("✓ Output directories cleaned");
}

async function main() {
  try {
    cleanOutputDirectories();
    await initDB();
    await createIndexes();
    await generateDepartmentFiles();
    await generateRegionFile();
    db.close();
    console.log("\n✓ All data generation complete!");
  } catch (error) {
    console.error("Error:", error);
    if (db) db.close();
    process.exit(1);
  }
}

main();
