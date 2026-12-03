import { validateUpgradeCompatibility } from "./recipeUpgrades.js";

const recipeAnchors = Object.freeze({
  thin: Object.freeze({
    id: "thin",
    name: "Thin and crispy",
    portionGrams: 25,
    temperature: "350°F",
    bakeTime: "14–16 minutes"
  }),
  control: Object.freeze({
    id: "control",
    name: "Control",
    portionGrams: 1292 / 24,
    temperature: "375°F",
    bakeTime: "11–14 minutes"
  }),
  dense: Object.freeze({
    id: "dense",
    name: "Dense and chewy",
    portionGrams: 125,
    temperature: "350°F",
    bakeTime: "13–16 minutes"
  })
});

export function getRecipeAnchor(texturePosition = 0) {
  const position = Number(texturePosition);
  if (!Number.isFinite(position) || position < -1 || position > 1) {
    throw new RangeError("Texture position must be between -1 and 1.");
  }
  if (position <= -0.5) return recipeAnchors.thin;
  if (position >= 0.5) return recipeAnchors.dense;
  return recipeAnchors.control;
}

function fatMixingStep(anchor, fatType, hasCornSyrup, brownedButter) {
  const sugarAdditions = hasCornSyrup
    ? "the sugars, corn syrup, and vanilla"
    : "the sugars and vanilla";
  if (brownedButter) {
    return `Whisk the cooled, rehydrated browned butter with ${sugarAdditions} until evenly combined; browned butter cannot be creamed like softened butter.`;
  }
  if (fatType === "vegetable-oil") {
    return `Mix the vegetable oil with ${sugarAdditions} until evenly combined. Liquid oil cannot be creamed like butter.`;
  }
  if (anchor.id === "thin") {
    return `Briefly beat the softened butter with ${sugarAdditions} just until combined; avoid adding excess air.`;
  }
  if (anchor.id === "dense") {
    return `Beat the softened butter with ${sugarAdditions} until pale and fluffy, about 2 minutes with a mixer.`;
  }
  return `Beat the softened butter with ${sugarAdditions} until creamy.`;
}

export function buildRecipeInstructions({
  texturePosition = 0,
  cornSyrupPercent = 0,
  fatType = "butter",
  cookieCount = 24,
  portionGrams,
  portionDescription,
  upgrades = {}
} = {}) {
  const anchor = getRecipeAnchor(texturePosition);
  const usesOil = fatType === "vegetable-oil";
  const selected = validateUpgradeCompatibility(upgrades, fatType);
  const hasCornSyrup = Number(cornSyrupPercent) > 0;
  const count = Number(cookieCount);
  const resolvedPortionGrams = portionGrams ?? anchor.portionGrams;
  const displayPortionGrams = Math.round(resolvedPortionGrams * 2) / 2;
  const portionAmount = portionDescription ?? `about ${displayPortionGrams} g each`;
  const thin = anchor.id === "thin";
  const dense = anchor.id === "dense";
  const dryIngredients = selected.espresso
    ? "flour, baking soda, salt, and espresso powder"
    : "flour, baking soda, and salt";
  const chocolateDescription = selected.chocolateBlend
    ? selected.choppedChocolate
      ? "chopped semisweet and bittersweet chocolate"
      : "semisweet and bittersweet chocolate pieces"
    : selected.choppedChocolate
      ? "chopped chocolate"
      : "chocolate morsels";
  const inclusions = [
    chocolateDescription,
    selected.toffee ? "toffee" : "",
    selected.toastedPecans ? "toasted pecans" : ""
  ].filter(Boolean).join(", ").replace(/, ([^,]*)$/, ", and $1");
  const requiresChill = selected.overnightRest || usesOil;
  const ovenStep = `Heat the oven to ${anchor.temperature}. Line baking sheets with parchment paper.`;
  const preparationSteps = [
    ...(selected.toastedPecans
      ? ["Toast the pecans until fragrant, let them cool completely, then chop them."]
      : []),
    ...(selected.choppedChocolate
      ? [
          selected.chocolateBlend
            ? "Roughly chop the semisweet and bittersweet chocolate into varied pieces. Chopped chocolate melts more readily than morsels and may allow slightly more spread."
            : "Roughly chop the chocolate into varied pieces. Chopped chocolate melts more readily than morsels and may allow slightly more spread."
        ]
      : []),
    ...(selected.toffee
      ? ["Use premade toffee bits, or chop toffee candy into small pieces."]
      : []),
    ...(selected.brownedButter
      ? [
          "Weigh the butter, then cook it in a light-colored pan until the milk solids turn amber and smell nutty. Transfer all the browned bits and fat to a heat-safe bowl.",
          "Let the browned butter cool slightly, weigh it again, and whisk in enough water to restore it to its original butter weight. Cool until no longer hot."
        ]
      : [])
  ];
  const steps = [
    ...preparationSteps,
    ...(!requiresChill ? [ovenStep] : []),
    fatMixingStep(anchor, fatType, hasCornSyrup, selected.brownedButter),
    "Mix in the egg until evenly incorporated, scraping the bowl as needed.",
    `Whisk the ${dryIngredients} together in a separate bowl.`,
    `Add the dry ingredients and mix ${thin ? "only" : "just"} until no dry flour remains, then fold in the ${inclusions}.`,
    thin
      ? `Divide the dough into ${count} portions of ${portionAmount}. Shape into low rounds, leave at least 4 inches between them, and bake no more than 6 on a standard half-sheet pan because this formula spreads substantially.`
      : dense
        ? `Divide the dough into ${count} tall, rustic portions of ${portionAmount}. Do not flatten them; leave about 3 inches between portions.`
        : `Divide the dough into ${count} portions of ${portionAmount} and leave about 2 inches between them.`
  ];

  if (selected.overnightRest) {
    steps.push("Cover and refrigerate the portioned dough for 24 hours so it can hydrate and develop flavor.");
  } else if (usesOil) {
    steps.push("Chill the portioned dough until the portions are firm and hold their shape, checking after 30 minutes.");
  }

  if (requiresChill) {
    steps.push(ovenStep);
  }

  steps.push(
    thin
      ? `Bake for ${anchor.bakeTime}, until thin and richly golden from edge to center.`
      : dense
        ? `Bake for ${anchor.bakeTime} as test-bake guidance, until the edges are set and lightly browned but the centers are still soft.`
        : `Bake for ${anchor.bakeTime}, until the edges are golden and the centers are set.`
  );

  if (selected.flakySalt) {
    steps.push("While the cookies are still warm, lightly sprinkle them with flaky sea salt.");
  }

  steps.push(
    thin
      ? "Cool on the baking sheet for 5 minutes, then transfer carefully to a rack and cool completely before judging crispness."
      : dense
        ? "Cool on the baking sheet for at least 10 minutes so the soft centers can finish setting."
        : "Cool on the baking sheet for 2 minutes, then transfer to a rack to cool completely."
  );

  return {
    ...anchor,
    displayPortionGrams,
    cookieCount: count,
    totalDoughGrams: resolvedPortionGrams * count,
    steps,
    note:
      "This researched Half Baked method combines published recipe patterns and still requires direct test-bake verification."
  };
}
