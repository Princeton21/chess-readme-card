// Copies the renderer and Action entry into the Action repo checkout.
// Usage: node scripts/build-action.js [../chess-readme-card-action]
import {cp, mkdir, readFile, rm, writeFile} from "node:fs/promises";
import {join} from "node:path";

const dest = process.argv[2] || "../chess-readme-card-action";
const SHARED = ["chesscom.js", "derive.js", "themes.js", "sprites.js", "cards.js", "options.js", "generate.js"];

await rm(join(dest, "src"), {recursive: true, force: true}); // src/ is generated: drop files no longer shipped
await mkdir(join(dest, "src"), {recursive: true});
for (const f of SHARED) await cp(join("src", f), join(dest, "src", f));
await writeFile(join(dest, "index.js"), (await readFile("action/index.js", "utf8")).replaceAll("../src/", "./src/"));
for (const f of ["action.yml", "README.md"]) await cp(join("action", f), join(dest, f));
await cp("LICENSE", join(dest, "LICENSE"));
await writeFile(join(dest, "package.json"), `${JSON.stringify({name: "chess-readme-card-action", private: true, type: "module"}, null, 2)}\n`);
console.log(`action built into ${dest}`);
