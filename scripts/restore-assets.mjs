// Decodes every *.webp.b64 file in this repository back to its .webp path.
// The snapshot upload path only carries UTF-8 text, so binary images are
// stored base64-encoded; run `node scripts/restore-assets.mjs` after cloning.
import { readdirSync, readFileSync, writeFileSync, statSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
let restored = 0;

function walk(dir) {
  for (const name of readdirSync(dir)) {
    if (name === "node_modules" || name === ".git") continue;
    const path = join(dir, name);
    if (statSync(path).isDirectory()) {
      walk(path);
    } else if (name.endsWith(".webp.b64")) {
      const target = path.slice(0, -".b64".length);
      writeFileSync(target, Buffer.from(readFileSync(path, "utf8"), "base64"));
      restored++;
      console.log("restored", target.slice(root.length + 1));
    }
  }
}

walk(root);
console.log(`Done: ${restored} image(s) restored.`);
