import fs from "node:fs";
import { getDownloadAssetPath, loadDownloadItems } from "./portal-test-fixtures.mjs";

const items = loadDownloadItems();

if (items.length !== 8) {
  throw new Error(`Expected 8 public download items, found ${items.length}.`);
}

for (const item of items) {
  const assetPath = getDownloadAssetPath(item.filename);

  if (!fs.existsSync(assetPath)) {
    throw new Error(`Missing public download asset: ${item.filename}`);
  }

  const stats = fs.statSync(assetPath);
  if (stats.size <= 0) {
    throw new Error(`Public download asset is empty: ${item.filename}`);
  }
}

console.log(`Verified ${items.length} public download assets in public/downloads.`);
