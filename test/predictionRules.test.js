import test from "node:test";
import assert from "node:assert/strict";
import {
  buildTextureRatios,
  butterRatioFromSliderPosition,
  compareExperimentToControl,
  evaluateExperiment,
  supportedLimits,
  validateCookieCount,
  validateFatType
} from "../src/model/predictionRules.js";

function amount(result, id) {
  return result.recipe.ingredients.find((ingredient) => ingredient.id === id).grams;
}

test("recipe comparison marks formula changes but ignores yield-only scaling", () => {
  const control = compareExperimentToControl();
  const doubledYield = compareExperimentToControl({ cookieCount: 48 });
  const changed = compareExperimentToControl({ butterRatio: 0.9 });

  assert.equal(control.every(({ changed: rowChanged }) => !rowChanged), true);
  assert.equal(doubledYield.every(({ changed: rowChanged }) => !rowChanged), true);
  assert.equal(doubledYield.find(({ id }) => id === "flour").control.grams, 588);
  assert.equal(changed.find(({ id }) => id === "butter").changed, true);
});

test("recipe comparison adds optional substitution rows in stable positions", () => {
  const rows = compareExperimentToControl({
    cornSyrupPercent: 10,
    fatType: "vegetable-oil"
  });
  const ids = rows.map(({ id }) => id);
  const oil = rows.find(({ id }) => id === "vegetable-oil");
  const cornSyrup = rows.find(({ id }) => id === "corn-syrup");

  assert.equal(ids.indexOf("vegetable-oil"), ids.indexOf("butter") + 1);
  assert.equal(ids.indexOf("corn-syrup"), ids.indexOf("brown-sugar") + 1);
  assert.deepEqual(oil.control, { grams: 0, ratio: 0 });
  assert.deepEqual(cornSyrup.control, { grams: 0, ratio: 0 });
  assert.equal(oil.changed, true);
  assert.equal(cornSyrup.changed, true);
});

test("recipe comparison reports signed gram differences and reset-equivalent rows", () => {
  const changed = compareExperimentToControl({ texturePosition: 1 });
  const reset = compareExperimentToControl({
    texturePosition: 0,
    butterRatio: supportedLimits.butterRatio.control,
    cornSyrupPercent: 0,
    fatType: "butter",
    cookieCount: 24
  });

  assert.ok(changed.some(({ differenceGrams }) => differenceGrams > 0));
  assert.ok(changed.some(({ changed: rowChanged }) => rowChanged));
  assert.equal(reset.every(({ changed: rowChanged }) => !rowChanged), true);
});

test("grouped texture endpoints reproduce the approved formula mappings", () => {
  const crispy = buildTextureRatios(-1);
  const control = buildTextureRatios(0);
  const dense = buildTextureRatios(1);

  assert.equal(crispy.butter, supportedLimits.butterRatio.maximum);
  assert.equal(control.butter, supportedLimits.butterRatio.control);
  assert.equal(dense.butter, 1 / 1.6);
  assert.equal((crispy["granulated-sugar"] + crispy["brown-sugar"]) / (315 / 294), 1.25);
  assert.equal((dense["granulated-sugar"] + dense["brown-sugar"]) / (315 / 294), 0.75);
  assert.equal(crispy["brown-sugar"] / (crispy["granulated-sugar"] + crispy["brown-sugar"]), 0.45);
  assert.equal(dense["brown-sugar"] / (dense["granulated-sugar"] + dense["brown-sugar"]), 0.7);
  assert.equal(crispy.egg, 50 / 294);
  assert.equal(control.egg, 100 / 294);
  assert.equal(dense.egg, 100 / 294);
  assert.equal(control["baking-soda"], 6 / 294);
});

test("grouped texture positions produce three qualitative readouts", () => {
  const crispy = evaluateExperiment({ texturePosition: -1 });
  const dense = evaluateExperiment({ texturePosition: 1 });

  assert.equal(crispy.ratios.butter, supportedLimits.butterRatio.maximum);
  assert.equal(dense.ratios.butter, 1 / 1.6);
  assert.deepEqual(crispy.predictions.map(({ direction }) => direction), [
    "More spread and a thinner cookie",
    "Crispier",
    "Less moisture retained"
  ]);
  assert.deepEqual(dense.predictions.map(({ direction }) => direction), [
    "Less spread and a thicker cookie",
    "Chewier",
    "More moisture retained"
  ]);
});

test("intermediate texture positions interpolate ratios and soda follows brown sugar", () => {
  const halfwayCrispy = buildTextureRatios(-0.5);
  const halfwayDense = buildTextureRatios(0.5);

  assert.equal(
    halfwayCrispy.butter,
    (supportedLimits.butterRatio.control + supportedLimits.butterRatio.maximum) / 2
  );
  assert.equal(halfwayDense.butter, (supportedLimits.butterRatio.control + 1 / 1.6) / 2);
  assert.equal(halfwayCrispy.egg, 100 / 294);
  assert.equal(halfwayDense.egg, 100 / 294);
  assert.equal(
    halfwayDense["baking-soda"] / (6 / 294),
    halfwayDense["brown-sugar"] / (165 / 294)
  );
});

test("the shared 21-position slider scale increases from dense through control to crispy", () => {
  const positions = Array.from({ length: 21 }, (_, index) => Number((-1 + index / 10).toFixed(1)));
  const butterRatios = positions.map((position) => butterRatioFromSliderPosition(position));

  assert.equal(butterRatios[0], 1 / 1.6);
  assert.equal(butterRatios[10], supportedLimits.butterRatio.control);
  assert.equal(butterRatios[20], supportedLimits.butterRatio.maximum);
  assert.equal(new Set(butterRatios).size, 21);
});

test("a manual butter refinement remains visible alongside grouped predictions", () => {
  const result = evaluateExperiment({
    texturePosition: -1,
    butterRatio: supportedLimits.butterRatio.minimum,
    butterCustomized: true
  });

  assert.equal(result.predictions.filter(({ rule }) => rule === "butter-ratio").length, 1);
  assert.equal(result.predictions.filter(({ rule }) => rule === "texture-control").length, 3);
  assert.equal(result.conflicts.length, 1);
});

test("texture positions outside the grouped range fail explicitly", () => {
  for (const texturePosition of [-1.1, 1.1]) {
    assert.throws(() => buildTextureRatios(texturePosition), /between -1 and 1/);
  }
});

test("vegetable-oil recipe removes butter and uses a 0.50 oil-to-flour ratio", () => {
  const result = evaluateExperiment({ fatType: "vegetable-oil" });

  assert.equal(result.ratios.butter, 0);
  assert.equal(result.ratios["vegetable-oil"], 0.5);
  assert.equal(amount(result, "flour"), 294);
  assert.equal(amount(result, "vegetable-oil"), 147);
  assert.deepEqual(
    result.predictions.filter(({ rule }) => rule === "oil-replacement").map(({ quality, evidence }) => [quality, evidence]),
    [
      ["Crisp to chewy", "Well supported"],
      ["Spread and thickness", "Likely"]
    ]
  );
});

test("fat validation accepts only the two complete recipe choices", () => {
  assert.deepEqual(validateFatType("vegetable-oil"), {
    valid: true,
    value: "vegetable-oil",
    message: ""
  });
  for (const fatType of ["partial", "", 50]) {
    assert.equal(validateFatType(fatType).valid, false);
    assert.throws(() => evaluateExperiment({ fatType }), /butter or vegetable oil/);
  }
});

test("vegetable-oil recipe stays at 0.50 and scales from the fixed flour anchor", () => {
  const twelve = evaluateExperiment({
    texturePosition: 1,
    fatType: "vegetable-oil",
    cookieCount: 12
  });
  const twentyFour = evaluateExperiment({
    texturePosition: 1,
    fatType: "vegetable-oil",
    cookieCount: 24
  });

  assert.equal(twentyFour.ratios.butter, 0);
  assert.equal(twentyFour.ratios["vegetable-oil"], 0.5);
  assert.equal(amount(twelve, "flour"), 147);
  assert.equal(amount(twentyFour, "flour"), 294);
  assert.equal(amount(twelve, "vegetable-oil"), 73.5);
  assert.equal(amount(twentyFour, "vegetable-oil"), 147);
  const chewyGroup = twentyFour.predictionGroups.find(
    ({ quality }) => quality === "Crisp to chewy"
  );
  assert.equal(
    chewyGroup.contributors.some(({ variable }) => variable === "Vegetable oil substitution"),
    true
  );
});

test("oil and texture combinations do not describe butter that is absent", () => {
  for (const texturePosition of [-1, 1]) {
    const result = evaluateExperiment({
      fatType: "vegetable-oil",
      texturePosition
    });
    const textureText = result.predictions
      .filter(({ rule }) => rule === "texture-control")
      .map(({ explanation }) => explanation)
      .join(" ");

    assert.doesNotMatch(textureText, /more butter|less butter/i);
    assert.match(textureText, /oil ratio stays fixed/i);
    assert.match(textureText, /requires a test bake/i);
  }
});

test("control ratios reproduce the approved 24-cookie recipe", () => {
  const result = evaluateExperiment();

  assert.equal(result.predictions.length, 0);
  assert.equal(result.warnings.length, 0);
  assert.equal(amount(result, "flour"), 294);
  assert.equal(amount(result, "butter"), 226);
  assert.equal(result.ratios.flour, 1);
  assert.equal(result.portion.cookieCount, 24);
  assert.equal(result.portion.totalDoughGrams, 1292);
  assert.equal(Math.round(result.portion.gramsPerCookie), 54);
});

test("yield scales every ingredient while preserving ratios and portion size", () => {
  const twelve = evaluateExperiment({ cookieCount: 12 });
  const twentyFour = evaluateExperiment({ cookieCount: 24 });
  const fortyEight = evaluateExperiment({ cookieCount: 48 });

  for (const ingredient of twentyFour.recipe.ingredients) {
    assert.equal(amount(twelve, ingredient.id), ingredient.grams / 2);
    assert.equal(amount(fortyEight, ingredient.id), ingredient.grams * 2);
  }
  assert.deepEqual(twelve.ratios, twentyFour.ratios);
  assert.deepEqual(fortyEight.predictions, twentyFour.predictions);
  assert.equal(Math.round(twelve.portion.gramsPerCookie), 54);
  assert.equal(Math.round(fortyEight.portion.gramsPerCookie), 54);
});

test("supported butter ratios rebalance the formula and produce approved directions", () => {
  const low = evaluateExperiment({ butterRatio: supportedLimits.butterRatio.minimum });
  const high = evaluateExperiment({ butterRatio: supportedLimits.butterRatio.maximum });

  assert.equal(low.ratios.butter, supportedLimits.butterRatio.minimum);
  assert.equal(high.ratios.butter, supportedLimits.butterRatio.maximum);
  assert.equal(low.predictions[0].direction, "Less spread and a thicker cookie");
  assert.equal(high.predictions[0].direction, "More spread and a thinner cookie");
  assert.ok(low.portion.gramsPerCookie < supportedLimits.controlPortionGrams);
  assert.ok(high.portion.gramsPerCookie > supportedLimits.controlPortionGrams);
});

test("butter ratios outside either boundary receive only a warning", () => {
  for (const butterRatio of [0.5764, 0.961]) {
    const result = evaluateExperiment({ butterRatio });
    assert.equal(result.predictions.length, 0);
    assert.equal(result.warnings[0].rule, "butter-ratio");
  }
});

test("ten-percent corn syrup replacement preserves total sugar ratio", () => {
  const result = evaluateExperiment({ cornSyrupPercent: 10 });
  const totalSugarRatio =
    result.ratios["granulated-sugar"] +
    result.ratios["brown-sugar"] +
    result.ratios["corn-syrup"];

  assert.equal(totalSugarRatio, 315 / 294);
  assert.deepEqual(
    result.predictions.map(({ quality, evidence }) => [quality, evidence]),
    [
      ["Crisp to chewy", "Likely"],
      ["Moisture", "Likely"],
      ["Spread and thickness", "Uncertain"]
    ]
  );
});

test("corn syrup outside the supported percentage receives only a warning", () => {
  for (const cornSyrupPercent of [-0.1, 10.1]) {
    const result = evaluateExperiment({ cornSyrupPercent });
    assert.equal(result.predictions.length, 0);
    assert.equal(result.warnings[0].rule, "corn-syrup");
  }
});

test("combined predictions remain separate and sort by evidence strength", () => {
  const result = evaluateExperiment({ butterRatio: 0.9609, cornSyrupPercent: 10 });

  assert.equal(result.predictions.length, 4);
  assert.equal(result.conflicts.length, 0);
  assert.deepEqual(
    result.predictions.map(({ evidence }) => evidence),
    ["Well supported", "Likely", "Likely", "Uncertain"]
  );
});

test("opposing spread predictions produce a competing-effects explanation", () => {
  const result = evaluateExperiment({ butterRatio: 0.5765, cornSyrupPercent: 10 });

  assert.equal(result.predictions.length, 4);
  assert.deepEqual(result.conflicts, [
    {
      quality: "Spread and thickness",
      heading: "Competing effects on spread",
      explanation:
        "Butter ratio may reduce spread, while Corn syrup may increase it. The available evidence does not support predicting which effect will dominate."
    }
  ]);
  const spreadGroup = result.predictionGroups.find(
    ({ quality }) => quality === "Spread and thickness"
  );
  assert.equal(spreadGroup.direction, "Competing effects");
  assert.deepEqual(
    spreadGroup.contributors.map(({ variable, evidence }) => [variable, evidence]),
    [
      ["Butter ratio", "Well supported"],
      ["Corn syrup", "Uncertain"]
    ]
  );
});

test("predictions with the same quality and direction share one grouped result", () => {
  const result = evaluateExperiment({ texturePosition: 1, cornSyrupPercent: 10 });
  const chewyGroup = result.predictionGroups.find(({ quality }) => quality === "Crisp to chewy");
  const moistureGroup = result.predictionGroups.find(({ quality }) => quality === "Moisture");

  assert.equal(chewyGroup.direction, "Chewier");
  assert.equal(chewyGroup.contributors.length, 2);
  assert.equal(moistureGroup.direction, "More moisture retained");
  assert.equal(moistureGroup.contributors.length, 2);
});

test("the evaluator is deterministic and reset-equivalent inputs restore the control", () => {
  const experiment = { butterRatio: 0.8, cornSyrupPercent: 7, cookieCount: 18 };
  assert.deepEqual(evaluateExperiment(experiment), evaluateExperiment(experiment));
  assert.deepEqual(
    evaluateExperiment({ butterRatio: 0.7687, cornSyrupPercent: 0, cookieCount: 24 }),
    evaluateExperiment()
  );
});

test("invalid experiment values fail explicitly", () => {
  assert.throws(() => evaluateExperiment({ butterRatio: "not a number" }), /finite numbers/);
  assert.throws(() => evaluateExperiment({ cookieCount: 2.5 }), /positive whole number/);
  assert.throws(() => evaluateExperiment({ cookieCount: 0 }), /positive whole number/);
});

test("cookie-count validation accepts positive whole numbers and explains invalid values", () => {
  assert.deepEqual(validateCookieCount("12"), { valid: true, value: 12, message: "" });

  for (const cookieCount of ["0", "2.5", ""]) {
    assert.deepEqual(validateCookieCount(cookieCount), {
      valid: false,
      message: "Cookie count must be a positive whole number."
    });
  }
});
