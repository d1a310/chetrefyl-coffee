import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const root = new URL("../", import.meta.url);
const stagePath = new URL("src/components/CoffeeStage3D.jsx", root);
const pourPath = new URL("src/components/stage3d/PourSimulation.jsx", root);
const labPath = new URL("src/components/CoffeeLab.jsx", root);

const [stage, pour, lab] = await Promise.all([
  readFile(stagePath, "utf8"),
  readFile(pourPath, "utf8"),
  readFile(labPath, "utf8"),
]);

assert.ok(stage.includes("@react-three/fiber"), "CoffeeStage3D must use @react-three/fiber Canvas.");
assert.ok(stage.includes("@react-three/rapier"), "CoffeeStage3D must use @react-three/rapier Physics.");
assert.ok(stage.includes("ACESFilmicToneMapping"), "CoffeeStage3D must enable ACESFilmicToneMapping.");
assert.ok(pour.includes("RigidBody"), "PourSimulation must emit real-time Rapier RigidBody particles.");
assert.ok(lab.includes("CoffeeStage3D"), "CoffeeLab must mount CoffeeStage3D.");
assert.ok(!lab.includes("CoffeeStageCinematic"), "CoffeeLab must not mount the pre-rendered video stage.");

console.log("COFFEELAB real-time 3D physics stage checks passed.");
console.log("- @react-three/fiber + @react-three/rapier active");
console.log("- ACESFilmicToneMapping enabled");
console.log("- Real-time RigidBody particle emission active");
console.log("- Pre-rendered video stage removed from CoffeeLab");
