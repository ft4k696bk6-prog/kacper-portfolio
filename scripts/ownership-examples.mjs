// Rebuild the two script-free examples from the same generator as the live planner.
// Run from the repository root with node scripts/ownership-examples.mjs.
import { writeFile } from "node:fs/promises";
import { runnerImport } from "vite";

const {module:{ownershipWorkbook}}=await runnerImport("./src/lib/ownership-book.ts");
const {module:{exampleOffers}}=await runnerImport("./src/lib/ownership.ts");
for (const en of [false,true]) {
  const language=en?"en":"pl";
  const bytes=ownershipWorkbook(exampleOffers,12,36,"PLN",en);
  await writeFile("public/briefs/software-comparison-"+language+".xlsx",bytes);
}
