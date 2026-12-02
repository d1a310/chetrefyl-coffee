import assert from "node:assert/strict";
import { readFile, stat } from "node:fs/promises";

const root = new URL("../", import.meta.url);
const stage = await readFile(new URL("src/components/CoffeeStageCinematic.jsx", root), "utf8");
const css = await readFile(new URL("src/components/CoffeeStageCinematic.css", root), "utf8");
const mp4 = await stat(new URL("public/media/coffee-pour-cinematic.mp4", root));
const poster = await stat(new URL("public/media/coffee-pour-poster.webp", root));

assert.ok(stage.includes("coffee-pour-cinematic.mp4"));
assert.ok(stage.includes("coffee-pour-cinematic.webm"));
assert.ok(css.includes("object-fit: contain"));
assert.ok(mp4.size > 100_000);
assert.ok(poster.size > 10_000);
console.log("COFFEELAB V15 visual asset checks passed.");
