import "./styles.css";
import {
  evaluateExperiment,
  buildTextureRatios,
  butterRatioFromSliderPosition,
  compareExperimentToControl,
  validateCookieCount
} from "./model/predictionRules.js";
import { buildRecipeInstructions } from "./model/recipeInstructions.js";
import { formatIngredientAmount } from "./model/recipeMeasurements.js";
import { estimateRecipeCalories } from "./model/recipeNutrition.js";
import {
  buildUpgradeCalloutGroups,
  buildUpgradeVisualClasses,
  selectedUpgradeCount
} from "./model/recipeUpgrades.js";

const app = document.querySelector("#app");
let experiment = {
  texturePosition: 0,
  butterRatio: 0.7687,
  butterCustomized: false,
  cornSyrupPercent: 0,
  fatType: "butter",
  cookieCount: 24,
  upgrades: {}
};
let measurementUnit = "weight";

app.innerHTML = `
  <header class="hero">
    <div class="brand-lockup">
      <h1>Half Baked</h1>
      <p class="eyebrow">Experiment before you bake</p>
    </div>
    <p class="intro">
      A working notebook for testing how small ingredient changes may reshape a familiar chocolate-chip cookie.
    </p>
  </header>

  <section class="cookie-preview" aria-labelledby="preview-title">
    <div class="preview-heading">
      <div>
        <p class="section-label">Visual prediction</p>
        <h2 id="preview-title">Your cookie experiment</h2>
      </div>
      <p>Illustrative directions, not an exact simulation.</p>
    </div>
    <details class="upgrade-disclosure">
      <summary>
        <span>Upgrade my recipe</span>
        <strong id="upgrade-count">No upgrades selected</strong>
      </summary>
      <section class="upgrade-picker" aria-labelledby="upgrade-title">
        <h3 id="upgrade-title">Choose recipe upgrades</h3>
        <p class="upgrade-intro">Ingredient amounts, visual explanations, and baking instructions update automatically.</p>
        <div class="upgrade-grid">
          <label class="upgrade-option">
            <input type="checkbox" name="recipe-upgrade" value="brownedButter">
            <span><strong>Browned butter</strong><small>Adds deep, nutty flavor and richer caramel notes.</small></span>
          </label>
          <label class="upgrade-option">
            <input type="checkbox" name="recipe-upgrade" value="overnightRest">
            <span><strong>24-hour rest</strong><small>Deepens flavor, improves hydration, and encourages even browning.</small></span>
          </label>
          <label class="upgrade-option">
            <input type="checkbox" name="recipe-upgrade" value="espresso">
            <span><strong>Espresso powder</strong><small>Intensifies the chocolate without making the cookie strongly coffee-flavored.</small></span>
          </label>
          <label class="upgrade-option">
            <input type="checkbox" name="recipe-upgrade" value="toffee">
            <span><strong>Toffee pieces</strong><small>Adds buttery caramel flavor with crisp and chewy pieces.</small></span>
          </label>
          <label class="upgrade-option">
            <input type="checkbox" name="recipe-upgrade" value="choppedChocolate">
            <span><strong>Chopped chocolate</strong><small>Creates softer melted pockets and may allow slightly more spread than morsels.</small></span>
          </label>
          <label class="upgrade-option">
            <input type="checkbox" name="recipe-upgrade" value="chocolateBlend">
            <span><strong>Chocolate blend</strong><small>Adds a more complex balance of sweet and deep chocolate flavors.</small></span>
          </label>
          <label class="upgrade-option">
            <input type="checkbox" name="recipe-upgrade" value="flakySalt">
            <span><strong>Flaky salt</strong><small>Balances sweetness and adds a delicate salty crunch.</small></span>
          </label>
          <label class="upgrade-option">
            <input type="checkbox" name="recipe-upgrade" value="toastedPecans">
            <span><strong>Toasted pecans</strong><small>Adds roasted, nutty flavor and crunch. Contains tree nuts.</small></span>
          </label>
        </div>
        <p class="upgrade-note" id="brown-butter-compatibility">Browned butter and the vegetable-oil recipe cannot be selected together.</p>
        <p class="allergen-note" id="pecan-allergen" role="status" hidden><strong>Allergen note:</strong> This experiment contains tree nuts.</p>
      </section>
    </details>
    <div class="cookie-stage">
      <div class="callout-layer" id="prediction-callouts"></div>
      <div class="cookie-wrap" aria-hidden="true">
        <div class="cookie" id="cookie-visual">
          <span class="chip chip-1"></span><span class="chip chip-2"></span>
          <span class="chip chip-3"></span><span class="chip chip-4"></span>
          <span class="chip chip-5"></span><span class="chip chip-6"></span>
          <span class="chip chip-7"></span><span class="chip chip-8"></span>
          <span class="toffee-piece toffee-1"></span><span class="toffee-piece toffee-2"></span>
          <span class="toffee-piece toffee-3"></span><span class="toffee-piece toffee-4"></span>
          <span class="pecan-piece pecan-1"></span><span class="pecan-piece pecan-2"></span>
          <span class="pecan-piece pecan-3"></span>
          <span class="salt-flake salt-1"></span><span class="salt-flake salt-2"></span>
          <span class="salt-flake salt-3"></span><span class="salt-flake salt-4"></span>
          <span class="salt-flake salt-5"></span>
          <span class="cookie-sheen"></span>
        </div>
      </div>
    </div>
    <p class="preview-disclaimer">
      These predictions are based on information collected from recipes and food-science sources. Actual results will vary.
    </p>
    <div id="warnings"></div>
  </section>

  <section class="recipe-card controls-card" aria-labelledby="experiment-title">
    <div class="recipe-heading">
      <div>
        <p class="section-label">Recipe experiment</p>
        <h2 id="experiment-title">Change the formula</h2>
        <p>Flour is the 1.0 reference. Adjust another ingredient's ratio to change the formula.</p>
      </div>
      <button type="button" id="reset-recipe">Reset recipe</button>
    </div>

    <div class="controls" aria-describedby="supported-range-note">
        <div class="control-group texture-control-group">
          <div class="control-heading">
            <label for="texture-control">Texture direction</label>
            <span id="texture-status">Control formula</span>
          </div>
          <input
            id="texture-control"
            type="range"
            min="-1"
            max="1"
            step="0.1"
            value="0"
            aria-describedby="texture-help texture-status"
          />
          <div class="texture-labels" aria-hidden="true">
            <span>Dense and chewy</span>
            <span>Control</span>
            <span>Thin and crispy</span>
          </div>
          <p id="texture-help">Moves linked butter, sugar, egg, and baking-soda ratios together.</p>
        </div>

        <div class="control-group">
          <div class="control-heading">
            <label for="butter-ratio-control">Butter ratio</label>
            <output id="butter-ratio-output" for="butter-ratio-control">0.7687</output>
          </div>
          <input
            id="butter-ratio-control"
            type="range"
            min="-1"
            max="1"
            step="0.1"
            value="0"
            aria-describedby="butter-ratio-help"
          />
          <div class="range-labels" aria-hidden="true">
            <span>0.6250</span>
            <span>Control 0.7687</span>
            <span>0.9609</span>
          </div>
          <p id="butter-ratio-help">Used by the butter recipe; relative to flour's 1.0.</p>
        </div>

        <div class="control-group">
          <div class="control-heading">
            <label for="corn-syrup-control">Corn syrup</label>
            <output id="corn-syrup-output" for="corn-syrup-control">0%</output>
          </div>
          <input
            id="corn-syrup-control"
            type="range"
            min="0"
            max="10"
            step="1"
            value="0"
            aria-describedby="corn-syrup-help"
          />
          <div class="range-labels" aria-hidden="true">
            <span>0%</span>
            <span>10%</span>
          </div>
          <p id="corn-syrup-help">Replaces 0–10% of total sugar from granulated sugar.</p>
        </div>

        <div class="control-group">
          <div class="control-heading"><span>Recipe fat</span></div>
          <fieldset class="measurement-toggle fat-toggle" aria-describedby="oil-help oil-technique-note oil-compatibility-error">
            <legend>Choose recipe fat</legend>
            <div class="toggle-options">
              <label><input type="radio" name="fat-type" value="butter" checked> Butter</label>
              <label><input type="radio" name="fat-type" value="vegetable-oil"> Vegetable oil</label>
            </div>
          </fieldset>
          <p id="oil-help">Oil uses a complete butter-free formula at a 0.50 ratio to flour.</p>
          <p class="technique-note" id="oil-technique-note" hidden>
            Test-bake condition: chill the portions until firm; begin checking after 30 minutes.
          </p>
          <p class="field-error" id="oil-compatibility-error" role="status" hidden></p>
        </div>

        <div class="control-group">
          <div class="control-heading">
            <label for="yield-control">Desired cookie count</label>
            <span>Scales the recipe at the same portion size</span>
          </div>
          <input
            id="yield-control"
            type="number"
            inputmode="numeric"
            min="1"
            step="1"
            value="24"
            aria-describedby="yield-help yield-error"
          />
          <p id="yield-help">Enter a positive whole number.</p>
          <p class="field-error" id="yield-error" aria-live="polite"></p>
        </div>
    </div>

    <p class="range-note" id="supported-range-note">
      Values outside the supported ratio ranges remain visible, but Half Baked will withhold that prediction.
    </p>

  </section>

  <section class="recipe-card comparison-card" aria-labelledby="recipe-result-title">
    <p class="section-label">Recipe result</p>
    <h2 id="recipe-result-title">Use your experiment</h2>
    <div class="recipe-tabs" role="tablist" aria-label="Recipe result views">
      <button id="output-tab" class="recipe-tab" type="button" role="tab" aria-selected="true" aria-controls="output-panel">Recipe output</button>
      <button id="instructions-tab" class="recipe-tab" type="button" role="tab" aria-selected="false" aria-controls="instructions-panel" tabindex="-1">Baking instructions</button>
    </div>
    <div id="output-panel" role="tabpanel" aria-labelledby="output-tab">
      <div class="output-heading">
        <h3 class="panel-title">Compare recipes</h3>
        <fieldset class="measurement-toggle">
          <legend>Ingredient units</legend>
          <div class="toggle-options">
            <label><input type="radio" name="output-measurement-unit" data-measurement-unit value="weight" checked> Weight</label>
            <label><input type="radio" name="output-measurement-unit" data-measurement-unit value="volume"> Volume</label>
          </div>
        </fieldset>
      </div>
      <div id="calorie-comparison"></div>
      <div class="comparison-wrapper" id="recipe-comparison"></div>
    </div>
    <div id="instructions-panel" role="tabpanel" aria-labelledby="instructions-tab" hidden>
      <div class="output-heading instruction-heading">
        <h3 class="panel-title">Method and portioning</h3>
        <fieldset class="measurement-toggle">
          <legend>Instruction units</legend>
          <div class="toggle-options">
            <label><input type="radio" name="instruction-measurement-unit" data-measurement-unit value="weight" checked> Weight</label>
            <label><input type="radio" name="instruction-measurement-unit" data-measurement-unit value="volume"> Volume</label>
          </div>
        </fieldset>
      </div>
      <div id="recipe-instructions"></div>
    </div>
  </section>

  <dialog class="prediction-dialog" id="prediction-dialog" aria-label="Prediction details">
    <div class="dialog-heading">
      <p class="section-label">Prediction details</p>
      <button class="dialog-close" id="dialog-close" type="button" aria-label="Close prediction details">×</button>
    </div>
    <div id="prediction-dialog-content"></div>
  </dialog>

  <p class="sr-only" id="recipe-status" role="status" aria-live="polite"></p>
`;

const butterRatioControl = app.querySelector("#butter-ratio-control");
const butterRatioOutput = app.querySelector("#butter-ratio-output");
const textureControl = app.querySelector("#texture-control");
const textureStatus = app.querySelector("#texture-status");
const cornSyrupControl = app.querySelector("#corn-syrup-control");
const cornSyrupOutput = app.querySelector("#corn-syrup-output");
const fatTypeControls = [...app.querySelectorAll("[name='fat-type']")];
const oilTechniqueNote = app.querySelector("#oil-technique-note");
const oilCompatibilityError = app.querySelector("#oil-compatibility-error");
const upgradeControls = [...app.querySelectorAll("[name='recipe-upgrade']")];
const brownedButterControl = upgradeControls.find(({ value }) => value === "brownedButter");
const brownButterCompatibility = app.querySelector("#brown-butter-compatibility");
const pecanAllergen = app.querySelector("#pecan-allergen");
const upgradeCount = app.querySelector("#upgrade-count");
const yieldControl = app.querySelector("#yield-control");
const yieldError = app.querySelector("#yield-error");
const comparisonContainer = app.querySelector("#recipe-comparison");
const calorieContainer = app.querySelector("#calorie-comparison");
const instructionsContainer = app.querySelector("#recipe-instructions");
const recipeTabs = [...app.querySelectorAll("[role='tab']")];
const warningsContainer = app.querySelector("#warnings");
const status = app.querySelector("#recipe-status");
const cookieVisual = app.querySelector("#cookie-visual");
const predictionCallouts = app.querySelector("#prediction-callouts");
const predictionDialog = app.querySelector("#prediction-dialog");
const predictionDialogContent = app.querySelector("#prediction-dialog-content");
let currentPredictionGroups = [];

function formatGrams(grams) {
  return Number.isInteger(grams) ? grams : grams.toFixed(1);
}

function formatRatio(ratio) {
  return ratio.toFixed(1);
}

function formatDifference(grams) {
  if (grams === 0) return "0 g";
  return `${grams > 0 ? "+" : ""}${formatGrams(grams)} g`;
}

function renderComparison(rows) {
  comparisonContainer.innerHTML = `
    <table class="comparison-table">
      <caption>Same requested cookie count; each recipe uses its recommended method size</caption>
      <thead>
        <tr>
          <th scope="col">Ingredient</th>
          <th scope="col">Control</th>
          <th scope="col">Experiment</th>
          <th scope="col">Change</th>
        </tr>
      </thead>
      <tbody>
        ${rows
          .map(
            ({ id, name, control, experiment: current, differenceGrams, changed }) => `
              <tr class="${changed ? "is-changed" : ""}">
                <th scope="row">${name}</th>
                <td data-label="Control">
                  <strong>${formatIngredientAmount(id, control.grams, measurementUnit)}</strong>
                  <small>Ratio ${formatRatio(control.ratio)}</small>
                </td>
                <td data-label="Experiment">
                  <strong>${formatIngredientAmount(id, current.grams, measurementUnit)}</strong>
                  <small>Ratio ${formatRatio(current.ratio)}</small>
                </td>
                <td data-label="Change">
                  <strong>${changed ? "Changed" : "Same ratio"}</strong>
                  <small>${formatDifference(differenceGrams)}</small>
                </td>
              </tr>
            `
          )
          .join("")}
      </tbody>
    </table>
  `;
}

function renderCalories(result) {
  const control = evaluateExperiment({ cookieCount: result.portion.cookieCount });
  const controlCalories = estimateRecipeCalories(control.recipe, result.portion.cookieCount);
  const experimentCalories = estimateRecipeCalories(result.recipe, result.portion.cookieCount);
  calorieContainer.innerHTML = `
    <div class="calorie-summary" aria-label="Estimated calories">
      <div>
        <span>Control estimate</span>
        <strong>${controlCalories.perCookie} calories per cookie</strong>
      </div>
      <div>
        <span>Experiment estimate</span>
        <strong>${experimentCalories.perCookie} calories per cookie</strong>
      </div>
    </div>
    <p class="calorie-note">Estimates use ingredient weights; brands and finished cookies may vary.</p>
  `;
}

function renderInstructions(method) {
  const portionSummary = measurementUnit === "volume"
    ? "Portion with about 2 tablespoons of dough per cookie, or use a level #24 cookie scoop. Dough density and scoop capacities vary."
    : `Recommended portion: about ${method.displayPortionGrams} g each. The ingredient amounts in Recipe output are scaled for this method.`;
  instructionsContainer.innerHTML = `
    <p class="section-label">${method.name} method</p>
    <h3 class="panel-title">Bake ${method.cookieCount} cookies</h3>
    <p class="instruction-summary">${portionSummary}</p>
    <ol class="instruction-list">
      ${method.steps.map((step) => `<li>${step}</li>`).join("")}
    </ol>
    <p class="method-note">${method.note}</p>
  `;
}

function selectRecipeTab(tab) {
  for (const candidate of recipeTabs) {
    const selected = candidate === tab;
    candidate.setAttribute("aria-selected", String(selected));
    candidate.tabIndex = selected ? 0 : -1;
    app.querySelector(`#${candidate.getAttribute("aria-controls")}`).hidden = !selected;
  }
}

function renderWarnings(warnings) {
  warningsContainer.innerHTML = warnings
    .map(
      ({ message }) => `
        <div class="warning" role="alert">
          <strong>Outside supported range</strong>
          <p>${message}</p>
        </div>
      `
    )
    .join("");
}

function renderPredictionDetail({ type = "prediction", quality, direction, conflict, contributors }) {
  predictionDialogContent.innerHTML = `
    <h2 id="prediction-dialog-title">${quality}</h2>
    <h3>${direction}</h3>
    ${conflict ? `<p class="conflict-summary">${conflict}</p>` : ""}
    <ul class="contributor-list">
      ${contributors
        .map(
          ({ rule, variable, direction: contributorDirection, evidence, explanation }) => `
            <li class="contributor" data-rule="${rule}">
              <div class="contributor-heading">
                <strong>${variable}</strong>
                ${evidence ? `<span class="evidence">${evidence}</span>` : ""}
              </div>
              ${conflict ? `<p class="contributor-direction">${contributorDirection}</p>` : ""}
              <p>${explanation}</p>
            </li>
          `
        )
        .join("")}
    </ul>
  `;
}

function renderCookiePreview(predictionGroups, calloutGroups = predictionGroups, upgrades = {}) {
  const directions = new Map(
    predictionGroups.map(({ quality, direction }) => [quality, direction])
  );
  const spread = directions.get("Spread and thickness") ?? "";
  const texture = directions.get("Crisp to chewy") ?? "";
  const moisture = directions.get("Moisture") ?? "";

  cookieVisual.className = "cookie";
  if (spread.startsWith("More spread")) cookieVisual.classList.add("is-wide");
  if (spread.startsWith("Less spread")) cookieVisual.classList.add("is-thick");
  if (texture.includes("Crispier")) cookieVisual.classList.add("is-crisp");
  if (texture.includes("Chewier")) cookieVisual.classList.add("is-chewy");
  if (moisture.startsWith("More moisture")) cookieVisual.classList.add("is-moist");
  if (moisture.startsWith("Less moisture")) cookieVisual.classList.add("is-dry");
  if ([...directions.values()].some((direction) => direction === "Competing effects")) {
    cookieVisual.classList.add("has-competing-effects");
  }
  cookieVisual.classList.add(...buildUpgradeVisualClasses(upgrades));

  const callouts = calloutGroups.length
    ? calloutGroups
        .map(
          ({ type = "prediction", quality, direction }, index) => `
            <button class="prediction-callout ${type === "upgrade" ? "is-upgrade" : ""}" type="button" data-prediction-index="${index}" aria-haspopup="dialog">
              <span>${quality}</span>
              <strong>${direction}</strong>
              <small>${type === "upgrade" ? "Read upgrade details" : "Read prediction"}</small>
            </button>
          `
        )
        .join("")
    : `
        <div class="prediction-callout is-control">
          <span>Starting point</span>
          <strong>Control recipe</strong>
        </div>
      `;

  predictionCallouts.innerHTML = callouts;
}

function updateExperiment(announcement) {
  const result = evaluateExperiment(experiment);
  renderComparison(compareExperimentToControl(experiment));
  renderCalories(result);
  renderInstructions(buildRecipeInstructions({
    ...experiment,
    portionGrams: result.portion.gramsPerCookie,
    portionDescription: measurementUnit === "volume" ? "about 2 tablespoons each" : undefined
  }));
  renderWarnings(result.warnings);
  const upgradeGroups = buildUpgradeCalloutGroups(experiment.upgrades);
  currentPredictionGroups = [...result.predictionGroups, ...upgradeGroups];
  renderCookiePreview(result.predictionGroups, currentPredictionGroups, experiment.upgrades);
  const customized =
    experiment.butterCustomized ||
    experiment.cornSyrupPercent !== 0 ||
    experiment.fatType === "vegetable-oil" ||
    Object.values(experiment.upgrades).some(Boolean);
  const positionName =
    experiment.texturePosition < 0
      ? "Thin and crispy direction"
      : experiment.texturePosition > 0
        ? "Dense and chewy direction"
        : "Control formula";
  textureStatus.textContent = customized ? `${positionName} — Customized` : positionName;
  textureControl.setAttribute("aria-valuetext", textureStatus.textContent);
  butterRatioOutput.textContent = experiment.butterRatio.toFixed(4);
  butterRatioControl.setAttribute(
    "aria-valuetext",
    `Butter ratio ${experiment.butterRatio.toFixed(4)}`
  );
  cornSyrupOutput.textContent = `${experiment.cornSyrupPercent}%`;
  const usesOil = experiment.fatType === "vegetable-oil";
  const brownedButterSelected = Boolean(experiment.upgrades.brownedButter);
  brownedButterControl.disabled = usesOil;
  butterRatioControl.disabled = usesOil;
  if (brownedButterSelected) {
    for (const control of fatTypeControls) {
      if (control.value === "vegetable-oil") control.disabled = true;
    }
  } else {
    for (const control of fatTypeControls) control.disabled = false;
    oilCompatibilityError.hidden = true;
    oilCompatibilityError.textContent = "";
  }
  brownButterCompatibility.textContent = brownedButterSelected
    ? "The vegetable-oil recipe is unavailable while browned butter is selected."
    : usesOil
      ? "Browned butter is unavailable with the vegetable-oil recipe."
      : "Browned butter and the vegetable-oil recipe cannot be selected together.";
  pecanAllergen.hidden = !experiment.upgrades.toastedPecans;
  const upgradeTotal = selectedUpgradeCount(experiment.upgrades);
  upgradeCount.textContent = upgradeTotal === 0
    ? "No upgrades selected"
    : `${upgradeTotal} ${upgradeTotal === 1 ? "upgrade" : "upgrades"} selected`;
  status.textContent = announcement;
}

for (const unitControl of app.querySelectorAll("[data-measurement-unit]")) {
  unitControl.addEventListener("change", () => {
    measurementUnit = unitControl.value;
    for (const synchronizedControl of app.querySelectorAll("[data-measurement-unit]")) {
      synchronizedControl.checked = synchronizedControl.value === measurementUnit;
    }
    const result = evaluateExperiment(experiment);
    renderComparison(compareExperimentToControl(experiment));
    renderInstructions(buildRecipeInstructions({
      ...experiment,
      portionGrams: result.portion.gramsPerCookie,
      portionDescription: measurementUnit === "volume" ? "about 2 tablespoons each" : undefined
    }));
    status.textContent = `Ingredient amounts shown by ${measurementUnit}.`;
  });
}

for (const tab of recipeTabs) {
  tab.addEventListener("click", () => selectRecipeTab(tab));
  tab.addEventListener("keydown", (event) => {
    if (!["ArrowLeft", "ArrowRight"].includes(event.key)) return;
    event.preventDefault();
    const direction = event.key === "ArrowRight" ? 1 : -1;
    const nextIndex = (recipeTabs.indexOf(tab) + direction + recipeTabs.length) % recipeTabs.length;
    selectRecipeTab(recipeTabs[nextIndex]);
    recipeTabs[nextIndex].focus();
  });
}

predictionCallouts.addEventListener("click", (event) => {
  const callout = event.target.closest("[data-prediction-index]");
  if (!callout) return;
  const prediction = currentPredictionGroups[Number(callout.dataset.predictionIndex)];
  if (!prediction) return;
  renderPredictionDetail(prediction);
  predictionDialog.showModal();
});

app.querySelector("#dialog-close").addEventListener("click", () => predictionDialog.close());

predictionDialog.addEventListener("click", (event) => {
  const bounds = predictionDialog.getBoundingClientRect();
  const outside =
    event.clientX < bounds.left ||
    event.clientX > bounds.right ||
    event.clientY < bounds.top ||
    event.clientY > bounds.bottom;
  if (outside) predictionDialog.close();
});

textureControl.addEventListener("input", () => {
  const texturePosition = -Number(textureControl.value);
  const mappedRatios = buildTextureRatios(texturePosition);
  experiment = {
    ...experiment,
    texturePosition,
    butterRatio: mappedRatios.butter,
    butterCustomized: false
  };
  butterRatioControl.value = String(-texturePosition);
  updateExperiment(`Texture direction updated. ${textureStatus.textContent}. Predictions updated.`);
});

butterRatioControl.addEventListener("input", () => {
  experiment = {
    ...experiment,
    butterRatio: butterRatioFromSliderPosition(butterRatioControl.value),
    butterCustomized: true
  };
  updateExperiment(`Butter ratio updated to ${experiment.butterRatio}. Predictions updated.`);
});

yieldControl.addEventListener("input", () => {
  const validation = validateCookieCount(yieldControl.value);
  if (!validation.valid) {
    yieldControl.setAttribute("aria-invalid", "true");
    yieldError.textContent = validation.message;
    status.textContent = validation.message;
    return;
  }

  const cookieCount = validation.value;
  yieldControl.removeAttribute("aria-invalid");
  yieldError.textContent = "";
  experiment = { ...experiment, cookieCount };
  updateExperiment(`Yield updated to ${cookieCount} cookies. Recipe and instructions updated.`);
});

cornSyrupControl.addEventListener("input", () => {
  experiment = {
    ...experiment,
    cornSyrupPercent: Number(cornSyrupControl.value)
  };
  updateExperiment(
    `Corn syrup updated to ${experiment.cornSyrupPercent}% of total sugar. Predictions updated.`
  );
});

for (const fatTypeControl of fatTypeControls) {
  fatTypeControl.addEventListener("change", () => {
    experiment = { ...experiment, fatType: fatTypeControl.value };
    oilTechniqueNote.hidden = experiment.fatType === "butter";
    updateExperiment(
      experiment.fatType === "vegetable-oil"
        ? "Vegetable-oil recipe selected. Recipe, portion weight, and predictions updated."
        : "Butter recipe selected. Recipe, portion weight, and predictions updated."
    );
  });
}

for (const upgradeControl of upgradeControls) {
  upgradeControl.addEventListener("change", () => {
    experiment = {
      ...experiment,
      upgrades: {
        ...experiment.upgrades,
        [upgradeControl.value]: upgradeControl.checked
      }
    };
    const name = upgradeControl.closest("label").querySelector("strong").textContent;
    updateExperiment(
      `${name} ${upgradeControl.checked ? "selected" : "removed"}. Recipe and instructions updated.`
    );
  });
}

app.querySelector("#reset-recipe").addEventListener("click", (event) => {
  experiment = {
    texturePosition: 0,
    butterRatio: 0.7687,
    butterCustomized: false,
    cornSyrupPercent: 0,
    fatType: "butter",
    cookieCount: 24,
    upgrades: {}
  };
  textureControl.value = "0";
  butterRatioControl.value = "0";
  cornSyrupControl.value = "0";
  for (const fatTypeControl of fatTypeControls) {
    fatTypeControl.checked = fatTypeControl.value === "butter";
    fatTypeControl.disabled = false;
  }
  butterRatioControl.disabled = false;
  oilTechniqueNote.hidden = true;
  oilCompatibilityError.hidden = true;
  oilCompatibilityError.textContent = "";
  yieldControl.value = "24";
  yieldControl.removeAttribute("aria-invalid");
  yieldError.textContent = "";
  for (const upgradeControl of upgradeControls) {
    upgradeControl.checked = false;
    upgradeControl.disabled = false;
  }
  updateExperiment("Recipe reset to the control amounts. Predictions cleared.");
  event.currentTarget.focus();
});

updateExperiment("Control recipe loaded.");
