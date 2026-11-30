import test from "node:test";
import assert from "node:assert/strict";
import { compareExperimentToControl, evaluateExperiment } from "../src/model/predictionRules.js";
import { buildRecipeInstructions } from "../src/model/recipeInstructions.js";
import { estimateRecipeCalories } from "../src/model/recipeNutrition.js";
import {
  buildUpgradeCalloutGroups,
  buildUpgradeVisualClasses,
  selectedUpgradeCount
} from "../src/model/recipeUpgrades.js";

function ingredientsFor(upgrades, extra = {}) {
  return new Map(
    evaluateExperiment({ upgrades, ...extra }).recipe.ingredients.map((ingredient) => [
      ingredient.id,
      ingredient
    ])
  );
}

test("toffee and pecans replace chocolate while preserving the inclusion total", () => {
  const ingredients = ingredientsFor({ toffee: true, toastedPecans: true });

  assert.equal(ingredients.get("chocolate").grams, 190);
  assert.equal(ingredients.get("toffee").grams, 90);
  assert.equal(ingredients.get("pecans").grams, 60);
  assert.equal(
    ingredients.get("chocolate").grams +
      ingredients.get("toffee").grams +
      ingredients.get("pecans").grams,
    340
  );
});

test("upgrade ingredients scale with yield and appear in comparison order", () => {
  const ingredients = ingredientsFor(
    { toffee: true, toastedPecans: true, espresso: true },
    { cookieCount: 12 }
  );
  assert.equal(ingredients.get("chocolate").grams, 95);
  assert.equal(ingredients.get("toffee").grams, 45);
  assert.equal(ingredients.get("pecans").grams, 30);
  assert.equal(ingredients.get("espresso-powder").grams, 1);

  const ids = compareExperimentToControl({
    upgrades: { toffee: true, toastedPecans: true, espresso: true }
  }).map(({ id }) => id);
  assert.ok(ids.indexOf("chocolate") < ids.indexOf("toffee"));
  assert.ok(ids.indexOf("toffee") < ids.indexOf("pecans"));
  assert.ok(ids.includes("espresso-powder"));
});

test("chopped and browned butter upgrades change labels without changing ingredient weight", () => {
  const ingredients = ingredientsFor({ brownedButter: true, choppedChocolate: true });
  assert.equal(ingredients.get("butter").grams, 226);
  assert.equal(ingredients.get("butter").name, "Butter, for browning");
  assert.equal(ingredients.get("chocolate").grams, 340);
  assert.match(ingredients.get("chocolate").name, /Chopped/);
});

test("chocolate blend evenly splits the remaining chocolate in every inclusion combination", () => {
  const blend = ingredientsFor({ chocolateBlend: true });
  assert.equal(blend.get("chocolate").grams, 170);
  assert.equal(blend.get("bittersweet-chocolate").grams, 170);

  const combined = ingredientsFor({
    chocolateBlend: true,
    choppedChocolate: true,
    toffee: true,
    toastedPecans: true
  });
  assert.equal(combined.get("chocolate").grams, 95);
  assert.equal(combined.get("bittersweet-chocolate").grams, 95);
  assert.equal(combined.get("toffee").grams, 90);
  assert.equal(combined.get("pecans").grams, 60);
  assert.match(combined.get("chocolate").name, /Chopped semisweet/);
  assert.match(combined.get("bittersweet-chocolate").name, /Chopped bittersweet/);
});

test("browned butter and vegetable oil fail as an incompatible combination", () => {
  assert.throws(
    () => evaluateExperiment({ oilReplacementPercent: 5, upgrades: { brownedButter: true } }),
    /cannot be combined/
  );
  assert.throws(
    () => buildRecipeInstructions({ oilReplacementPercent: 5, upgrades: { brownedButter: true } }),
    /cannot be combined/
  );
});

test("upgrade instructions include preparation changes and overnight rest supersedes oil chill", () => {
  const method = buildRecipeInstructions({
    upgrades: {
      brownedButter: true,
      espresso: true,
      toffee: true,
      choppedChocolate: true,
      chocolateBlend: true,
      flakySalt: true,
      toastedPecans: true,
      overnightRest: true
    }
  });
  const browned = method.steps.join(" ");
  assert.match(browned, /restore it to its original butter weight/);
  assert.match(browned, /espresso powder/);
  assert.match(browned, /Roughly chop the semisweet and bittersweet chocolate into varied pieces/);
  assert.match(browned, /premade toffee bits, or chop toffee candy into small pieces/);
  assert.match(browned, /chopped semisweet and bittersweet chocolate, toffee, and toasted pecans/);
  assert.match(browned, /While the cookies are still warm, lightly sprinkle them with flaky sea salt/);
  assert.match(browned, /24 hours/);

  const indexOf = (pattern) => method.steps.findIndex((step) => pattern.test(step));
  assert.ok(indexOf(/Toast the pecans/) < indexOf(/Whisk the flour/));
  assert.ok(indexOf(/Roughly chop/) < indexOf(/fold in/));
  assert.ok(indexOf(/premade toffee/) < indexOf(/fold in/));
  assert.ok(indexOf(/24 hours/) < indexOf(/heat the oven/i));
  assert.ok(indexOf(/heat the oven/i) < indexOf(/Bake for/));
  assert.ok(indexOf(/Bake for/) < indexOf(/still warm.*flaky sea salt/));
  assert.ok(indexOf(/still warm.*flaky sea salt/) < indexOf(/Cool on/));

  const oilAndRest = buildRecipeInstructions({
    oilReplacementPercent: 25,
    upgrades: { overnightRest: true }
  }).steps.join(" ");
  assert.match(oilAndRest, /24 hours/);
  assert.doesNotMatch(oilAndRest, /30 minutes/);
});

test("unchilled methods preheat before mixing and omit unused upgrade preparation", () => {
  const method = buildRecipeInstructions();
  const text = method.steps.join(" ");
  assert.match(method.steps[0], /heat the oven/i);
  assert.doesNotMatch(text, /Roughly chop|premade toffee|flaky sea salt/);
});

test("calorie estimates include selected edible upgrades", () => {
  const control = evaluateExperiment();
  const upgraded = evaluateExperiment({ upgrades: { toastedPecans: true, espresso: true } });
  const controlCalories = estimateRecipeCalories(control.recipe, 24);
  const upgradedCalories = estimateRecipeCalories(upgraded.recipe, 24);
  assert.ok(upgradedCalories.total > controlCalories.total);
});

test("selected upgrades form flavor, mix-in, and technique callout groups", () => {
  const upgrades = {
    brownedButter: true,
    overnightRest: true,
    espresso: true,
    toffee: true,
    toastedPecans: true
  };
  const groups = buildUpgradeCalloutGroups(upgrades);
  assert.equal(selectedUpgradeCount(upgrades), 5);
  assert.deepEqual(groups.map(({ quality }) => quality), [
    "Flavor upgrades",
    "Mix-in upgrades",
    "Technique upgrades"
  ]);
  assert.deepEqual(
    groups.find(({ quality }) => quality === "Flavor upgrades").contributors.map(({ variable }) => variable),
    ["Browned butter", "Espresso powder"]
  );
  assert.deepEqual(
    groups.find(({ quality }) => quality === "Mix-in upgrades").contributors.map(({ variable }) => variable),
    ["Toffee pieces", "Toasted pecans"]
  );
  assert.deepEqual(
    groups.find(({ quality }) => quality === "Technique upgrades").contributors.map(({ variable }) => variable),
    ["Browned butter", "24-hour rest"]
  );
});

test("upgrade callout groups omit categories with no selected contributors", () => {
  assert.deepEqual(buildUpgradeCalloutGroups({}), []);
  assert.deepEqual(
    buildUpgradeCalloutGroups({ choppedChocolate: true }).map(({ quality }) => quality),
    ["Mix-in upgrades"]
  );
});

test("visible inclusion upgrades map to cookie illustration classes", () => {
  assert.deepEqual(
    buildUpgradeVisualClasses({
      toffee: true,
      toastedPecans: true,
      choppedChocolate: true,
      chocolateBlend: true,
      flakySalt: true,
      espresso: true,
      overnightRest: true
    }),
    [
      "has-toffee",
      "has-pecans",
      "has-chopped-chocolate",
      "has-chocolate-blend",
      "has-flaky-salt"
    ]
  );
  assert.deepEqual(buildUpgradeVisualClasses({ espresso: true, overnightRest: true }), []);
});
