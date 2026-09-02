const fs = require('fs');
const path = require('path');

// Configuration: Grid resolution in degrees (0.5 degree cells)
const GRID_SIZE = 0.5; 
const inputFile = path.join(process.cwd(), 'static', 'ontario_csd_2025.geojson');
const outputDir = path.join(process.cwd(), 'static', 'grid');

if (!fs.existsSync(outputDir)) fs.mkdirSync(outputDir, { recursive: true });

const geojson = JSON.parse(fs.readFileSync(inputFile, 'utf8'));
const gridIndex = {};

console.log("Processing features into grid cells...");

geojson.features.forEach((feature) => {
  // Simple bounding box calculation per district feature
  let minLng = Infinity, maxLng = -Infinity, minLat = Infinity, maxLat = -Infinity;
  
  // Flatten coordinates to find boundary limits
  const coords = feature.geometry.type === 'Polygon' 
    ? feature.geometry.coordinates 
    : feature.geometry.coordinates.flat(1);

  coords.forEach(ring => {
    ring.forEach(([lng, lat]) => {
      if (lng < minLng) minLng = lng;
      if (lng > maxLng) maxLng = lng;
      if (lat < minLat) minLat = lat;
      if (lat > maxLat) maxLat = lat;
    });
  });

  // Find all grid cells this feature overlaps with
  const startX = Math.floor(minLng / GRID_SIZE);
  const endX = Math.floor(maxLng / GRID_SIZE);
  const startY = Math.floor(minLat / GRID_SIZE);
  const endY = Math.floor(maxLat / GRID_SIZE);

  for (let x = startX; x <= endX; x++) {
    for (let y = startY; y <= endY; y++) {
      const cellKey = `${x}_${y}`;
      if (!gridIndex[cellKey]) gridIndex[cellKey] = [];
      gridIndex[cellKey].push(feature);
    }
  }
});

// Write each localized grid cell as its own small file
Object.entries(gridIndex).forEach(([cellKey, features]) => {
  const cellFile = path.join(outputDir, `${cellKey}.json`);
  fs.writeFileSync(cellFile, JSON.stringify({ type: "FeatureCollection", features }));
});

console.log(`Successfully split into ${Object.keys(gridIndex).length} grid cells!`);
