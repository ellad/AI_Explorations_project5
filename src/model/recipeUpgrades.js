const DEFAULT_UPGRADES = Object.freeze({
  brownedButter: false,
  overnightRest: false,
  espresso: false,
  toffee: false,
  choppedChocolate: false,
  chocolateBlend: false,
  flakySalt: false,
  toastedPecans: false
});

const CONTROL_FLOUR_GRAMS = 294;
const CONTROL_CHOCOLATE_GRAMS = 340;
const CONTROL_TOFFEE_GRAMS = 90;
const CONTROL_PECAN_GRAMS = 60;
const CONTROL_ESPRESSO_GRAMS = 2;

export function normalizeUpgrades(upgrades = {}) {
  return Object.fromEntries(
    Object.entries(DEFAULT_UPGRADES).map(([id, defaultValue]) => [
      id,
      typeof upgrades[id] === "boolean" ? upgrades[id] : defaultValue
    ])
  );
}

export function validateUpgradeCompatibility(upgrades = {}, oilReplacementPercent = 0) {
  const selected = normalizeUpgrades(upgrades);
  if (selected.brownedButter && Number(oilReplacementPercent) > 0) {
    throw new RangeError("Browned butter cannot be combined with vegetable-oil replacement.");
  }
  return selected;
}

export function applyRecipeUpgrades(recipe, upgrades = {}) {
  const selected = normalizeUpgrades(upgrades);
  const flour = recipe.ingredients.find(({ id }) => id === "flour");
  const chocolate = recipe.ingredients.find(({ id }) => id === "chocolate");
  if (!flour || !chocolate) return recipe;

  const scale = flour.grams / CONTROL_FLOUR_GRAMS;
  const inclusionScale = chocolate.grams / CONTROL_CHOCOLATE_GRAMS;
  const toffeeGrams = selected.toffee ? CONTROL_TOFFEE_GRAMS * inclusionScale : 0;
  const pecanGrams = selected.toastedPecans ? CONTROL_PECAN_GRAMS * inclusionScale : 0;
  const chocolateGrams = chocolate.grams - toffeeGrams - pecanGrams;
  const semisweetGrams = selected.chocolateBlend
    ? Number((chocolateGrams / 2).toFixed(1))
    : Number(chocolateGrams.toFixed(1));
  const bittersweetGrams = selected.chocolateBlend
    ? Number((chocolateGrams - semisweetGrams).toFixed(1))
    : 0;
  const ingredients = recipe.ingredients.map((ingredient) => {
    if (ingredient.id === "butter" && selected.brownedButter) {
      return { ...ingredient, name: "Butter, for browning" };
    }
    if (ingredient.id === "chocolate") {
      return {
        ...ingredient,
        name: selected.choppedChocolate
          ? "Chopped semisweet chocolate"
          : "Semi-sweet chocolate morsels",
        grams: semisweetGrams
      };
    }
    return ingredient;
  });

  const chocolateIndex = ingredients.findIndex(({ id }) => id === "chocolate");
  const additions = [];
  if (selected.chocolateBlend) {
    additions.push({
      id: "bittersweet-chocolate",
      name: selected.choppedChocolate
        ? "Chopped bittersweet chocolate"
        : "Bittersweet chocolate pieces",
      grams: bittersweetGrams
    });
  }
  if (selected.toffee) {
    additions.push({ id: "toffee", name: "Chopped toffee", grams: Number(toffeeGrams.toFixed(1)) });
  }
  if (selected.toastedPecans) {
    additions.push({
      id: "pecans",
      name: "Pecans, toasted and chopped",
      grams: Number(pecanGrams.toFixed(1))
    });
  }
  ingredients.splice(chocolateIndex + 1, 0, ...additions);

  if (selected.espresso) {
    const saltIndex = ingredients.findIndex(({ id }) => id === "salt");
    ingredients.splice(saltIndex, 0, {
      id: "espresso-powder",
      name: "Espresso powder",
      grams: Number((CONTROL_ESPRESSO_GRAMS * scale).toFixed(1))
    });
  }

  return { ...recipe, ingredients };
}

export function selectedUpgradeCount(upgrades = {}) {
  return Object.values(normalizeUpgrades(upgrades)).filter(Boolean).length;
}

const upgradeEffects = Object.freeze({
  brownedButter: Object.freeze({
    name: "Browned butter",
    flavor: "Browning the milk solids adds deep, nutty flavor and richer caramel notes.",
    technique: "Replacing the evaporated water by weight preserves the recipe's intended hydration."
  }),
  overnightRest: Object.freeze({
    name: "24-hour rest",
    technique: "A refrigerated rest improves hydration, develops flavor, and encourages more even browning."
  }),
  espresso: Object.freeze({
    name: "Espresso powder",
    flavor: "A small amount intensifies the chocolate without making the cookie strongly coffee-flavored."
  }),
  toffee: Object.freeze({
    name: "Toffee pieces",
    mixins: "Toffee adds buttery caramel flavor with crisp and chewy pieces."
  }),
  choppedChocolate: Object.freeze({
    name: "Chopped chocolate",
    mixins: "Irregular shards create varied chocolate distribution and softer melted pockets."
  }),
  chocolateBlend: Object.freeze({
    name: "Chocolate blend",
    flavor: "Semisweet and bittersweet chocolate create a more complex balance of sweet and deep flavors."
  }),
  flakySalt: Object.freeze({
    name: "Flaky salt",
    flavor: "A light finish balances sweetness and adds a delicate salty crunch."
  }),
  toastedPecans: Object.freeze({
    name: "Toasted pecans",
    mixins: "Toasted pecans add roasted, nutty flavor and crunch."
  })
});

export function buildUpgradeCalloutGroups(upgrades = {}) {
  const selected = normalizeUpgrades(upgrades);
  const definitions = [
    { id: "flavor", quality: "Flavor upgrades", direction: "Deeper, more layered flavor" },
    { id: "mixins", quality: "Mix-in upgrades", direction: "More varied flavor and texture" },
    { id: "technique", quality: "Technique upgrades", direction: "Improved flavor and dough handling" }
  ];

  return definitions.flatMap(({ id, quality, direction }) => {
    const contributors = Object.entries(selected).flatMap(([upgradeId, enabled]) => {
      const effect = upgradeEffects[upgradeId]?.[id];
      return enabled && effect
        ? [{ rule: upgradeId, variable: upgradeEffects[upgradeId].name, explanation: effect }]
        : [];
    });
    return contributors.length
      ? [{ type: "upgrade", quality, direction, conflict: "", contributors }]
      : [];
  });
}

export function buildUpgradeVisualClasses(upgrades = {}) {
  const selected = normalizeUpgrades(upgrades);
  return [
    selected.toffee ? "has-toffee" : "",
    selected.toastedPecans ? "has-pecans" : "",
    selected.choppedChocolate ? "has-chopped-chocolate" : "",
    selected.chocolateBlend ? "has-chocolate-blend" : "",
    selected.flakySalt ? "has-flaky-salt" : ""
  ].filter(Boolean);
}
