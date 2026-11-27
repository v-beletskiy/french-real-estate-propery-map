import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Paths
const ORIGINAL_TILES_PATH = path.join(__dirname, "original_tiles.json");
const OUTPUT_PATH = path.join(
  __dirname,
  "../../",
  "calculated_data",
  "composed_for_client",
  "tiles.json",
);

// Load original tiles
const originalTiles = JSON.parse(fs.readFileSync(ORIGINAL_TILES_PATH, "utf8"));

console.log("Applying transformations...");

// Apply transformations to create muted dark tiles
const mutedDarkTiles = { ...originalTiles };
const mutedDarkTileLayers = originalTiles.layers.reduce(
  (tileLayers, currTileLayer) => {
    const updTileLayer = { ...currTileLayer };
    if (["fill", "line", "symbol"].includes(updTileLayer.type)) {
      updTileLayer.paint = updTileLayer.paint || {};
      if (updTileLayer.type === "fill") {
        updTileLayer.paint["fill-opacity"] = 0.9; // Makes land, parks, and water less visible
      } else if (updTileLayer.type === "line") {
        updTileLayer.paint["line-opacity"] = 0.25; // Makes roads less prominent
      } else if (updTileLayer.type === "symbol") {
        updTileLayer.paint = updTileLayer.paint || {};
        if ("icon-opacity" in updTileLayer.paint) {
          updTileLayer.paint["icon-opacity"] = 0.5; // Reduce icon visibility
        } else {
          updTileLayer.paint["icon-opacity"] = 0.5; // Apply opacity if not set
        }
        updTileLayer.paint["text-opacity"] = 0.4; // Fades out labels
      }
    }
    tileLayers.push(updTileLayer);
    return tileLayers;
  },
  [],
);
mutedDarkTiles.layers = mutedDarkTileLayers;

// Ensure output directory exists
const outputDir = path.dirname(OUTPUT_PATH);
if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true });
  console.log(`Created directory: ${outputDir}`);
}

// Save transformed tiles
fs.writeFileSync(OUTPUT_PATH, JSON.stringify(mutedDarkTiles, null, 2));
