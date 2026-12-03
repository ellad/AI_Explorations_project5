import test from "node:test";
import assert from "node:assert/strict";
import { buildRecipeInstructions, getRecipeAnchor } from "../src/model/recipeInstructions.js";
import { evaluateExperiment } from "../src/model/predictionRules.js";

test("nearest recipe anchors change at the approved boundaries", () => {
  assert.equal(getRecipeAnchor(-0.5).id, "thin");
  assert.equal(getRecipeAnchor(-0.4).id, "control");
  assert.equal(getRecipeAnchor(0.4).id, "control");
  assert.equal(getRecipeAnchor(0.5).id, "dense");
});

test("recipe anchors remain descriptive while formula weight determines portion size", () => {
  const thin = evaluateExperiment({ texturePosition: -0.5, cookieCount: 10 });
  const control = evaluateExperiment({ texturePosition: 0, cookieCount: 10 });
  const dense = evaluateExperiment({ texturePosition: 0.5, cookieCount: 10 });

  assert.equal(thin.portion.recipeAnchor, "thin");
  assert.equal(Math.round(thin.portion.gramsPerCookie), 57);
  assert.equal(control.portion.recipeAnchor, "control");
  assert.equal(Math.round(control.portion.gramsPerCookie), 54);
  assert.equal(dense.portion.recipeAnchor, "dense");
  assert.equal(Math.round(dense.portion.gramsPerCookie), 51);
});

test("texture endpoint methods match their recalculated portion sizes", () => {
  const thinResult = evaluateExperiment({ texturePosition: -1 });
  const thin = buildRecipeInstructions({
    texturePosition: -1,
    portionGrams: thinResult.portion.gramsPerCookie
  });
  const denseResult = evaluateExperiment({ texturePosition: 1 });
  const dense = buildRecipeInstructions({
    texturePosition: 1,
    portionGrams: denseResult.portion.gramsPerCookie
  });

  assert.equal(thin.temperature, "350°F");
  assert.match(thin.steps.join(" "), /at least 4 inches/);
  assert.match(thin.steps.join(" "), /no more than 6/);
  assert.equal(dense.temperature, "350°F");
  assert.equal(dense.bakeTime, "13–16 minutes");
  assert.match(dense.steps.join(" "), /13–16 minutes as test-bake guidance/);
  assert.doesNotMatch(dense.steps.join(" "), /large cookies/);
});

test("oil and corn syrup revise the applicable instruction steps", () => {
  const input = {
    texturePosition: -1,
    cornSyrupPercent: 10,
    fatType: "vegetable-oil",
    cookieCount: 12
  };
  const result = evaluateExperiment(input);
  const method = buildRecipeInstructions({
    ...input,
    portionGrams: result.portion.gramsPerCookie
  });
  const text = method.steps.join(" ");

  assert.match(text, /vegetable oil.*corn syrup/i);
  assert.match(text, /cannot be creamed/i);
  assert.match(text, /Chill the portioned dough until the portions are firm/i);
  assert.doesNotMatch(text, /Bake without chilling/i);
  assert.match(text, /12 portions of about 52 g/i);
});

test("all recipe variants use a coherent mixing, chilling, and baking order", () => {
  const variants = [
    {},
    { texturePosition: -1 },
    { texturePosition: 1 },
    { cornSyrupPercent: 10 },
    { fatType: "vegetable-oil" },
    { upgrades: { brownedButter: true } },
    { upgrades: { overnightRest: true } },
    {
      upgrades: {
        overnightRest: true,
        espresso: true,
        toffee: true,
        choppedChocolate: true,
        chocolateBlend: true,
        flakySalt: true,
        toastedPecans: true
      }
    }
  ];

  for (const input of variants) {
    const result = evaluateExperiment(input);
    const method = buildRecipeInstructions({
      ...input,
      portionGrams: result.portion.gramsPerCookie
    });
    const indexOf = (pattern) => method.steps.findIndex((step) => pattern.test(step));
    const fatIndex = indexOf(/Beat the softened butter|Briefly beat the softened butter|Whisk the cooled.*browned butter|Mix the vegetable oil/);
    const eggIndex = indexOf(/Mix in the egg/);
    const dryIndex = indexOf(/in a separate bowl/);
    const combineIndex = indexOf(/Add the dry ingredients/);
    const portionIndex = indexOf(/Divide the dough/);
    const chillIndex = indexOf(/refrigerate|Chill the portioned dough/);
    const ovenIndex = indexOf(/Heat the oven/);
    const bakeIndex = indexOf(/Bake for/);

    assert.ok(fatIndex < eggIndex, "fat mixture should precede the egg");
    assert.ok(eggIndex < dryIndex, "the wet bowl should exist before the separate dry bowl");
    assert.ok(dryIndex < combineIndex, "dry ingredients should be whisked before combining");
    assert.ok(combineIndex < portionIndex, "the dough should be mixed before portioning");
    if (chillIndex >= 0) {
      assert.ok(portionIndex < chillIndex, "portions should be formed before chilling");
      assert.ok(chillIndex < ovenIndex, "chilled recipes should heat the oven after chilling");
    } else {
      assert.ok(ovenIndex < fatIndex, "unchilled recipes should preheat before mixing");
    }
    assert.ok(ovenIndex < bakeIndex, "the oven should be heated before baking");
  }
});

test("vegetable-oil instructions contain no butter mixing step", () => {
  const text = buildRecipeInstructions({ fatType: "vegetable-oil" }).steps.join(" ");
  assert.match(text, /Mix the vegetable oil with the sugars and vanilla/i);
  assert.doesNotMatch(text, /softened butter/i);
});

test("chopped chocolate instructions disclose its possible spread effect", () => {
  const text = buildRecipeInstructions({ upgrades: { choppedChocolate: true } }).steps.join(" ");
  assert.match(text, /may allow slightly more spread/i);
});

test("instructions accept the portion weight recalculated from the formula", () => {
  const oil = evaluateExperiment({ fatType: "vegetable-oil", cookieCount: 24 });
  const method = buildRecipeInstructions({
    fatType: "vegetable-oil",
    cookieCount: 24,
    portionGrams: oil.portion.gramsPerCookie
  });
  assert.equal(method.displayPortionGrams, Math.round(oil.portion.gramsPerCookie * 2) / 2);
  assert.match(method.steps.join(" "), new RegExp(`${method.displayPortionGrams} g each`));
});

test("instructions accept practical volume portion guidance", () => {
  const method = buildRecipeInstructions({ portionDescription: "about 2 tablespoons each" });
  const text = method.steps.join(" ");
  assert.match(text, /24 portions of about 2 tablespoons each/);
  assert.doesNotMatch(text, /24 portions of about 54 g each/);
});

test("reset-equivalent instructions restore the control method", () => {
  const method = buildRecipeInstructions();
  assert.equal(method.id, "control");
  assert.equal(method.cookieCount, 24);
  assert.equal(Math.round(method.portionGrams), 54);
  assert.equal(method.displayPortionGrams, 54);
  assert.match(method.steps.join(" "), /54 g each/);
  assert.match(method.steps.join(" "), /until creamy/i);
});
