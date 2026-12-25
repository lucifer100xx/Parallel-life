import { ALL_STORY_EVENTS } from "../src/domain/events";
import { validateEventCatalog } from "../src/domain/events/schema";

const result = validateEventCatalog(ALL_STORY_EVENTS);

console.log("=== ParallelLife Event Catalog Validation ===");
console.log(`Total events validated: ${result.totalEvents}`);
console.log("Events per chapter:", result.chapterCounts);
console.log(`Errors: ${result.errors.length}, Warnings: ${result.warnings.length}`);

if (result.warnings.length > 0) {
  console.warn("\nWarnings:");
  for (const w of result.warnings.slice(0, 20)) {
    console.warn(`  [WARN] ${w.code}: ${w.message}`);
  }
}

if (result.errors.length > 0) {
  console.error("\nErrors:");
  for (const e of result.errors.slice(0, 40)) {
    console.error(`  [ERROR] ${e.code}: ${e.message}`);
  }
  process.exit(1);
}

if (result.totalEvents < 300) {
  console.error(`FAIL: Expected at least 300 events, found ${result.totalEvents}`);
  process.exit(1);
}

for (let ch = 1; ch <= 8; ch++) {
  if ((result.chapterCounts[ch] || 0) < 25) {
    console.error(`FAIL: Chapter ${ch} has too few events (${result.chapterCounts[ch] || 0})`);
    process.exit(1);
  }
}

console.log("PASS: All 300+ bilingual Bangladeshi events validated successfully.");
