# Specification

> EDITING DIRECTIVE: DEVELOPER AND AGENT EDIT THIS FILE COLLABORATIVELY. THE DEVELOPER MUST REVIEW AND APPROVE ITS CONTENT.

Purpose: Keep a concise, testable description of what the project should do now and how the system is structured to do it.

## Working agreement

Developer: Approve the intended behavior and the system's structure, test directly, understand each part well enough to explain it in your own words, and update this file whenever either changes.

Agent: Read the project documents and inspect the project. Turn the Developer's decisions into acceptance checks without inventing product choices or freezing details that still need testing. Propose structures suited to the project's scope, with their trade-offs, in plain language. Keep the architecture consistent with the actual project and point out where they have drifted apart. Do not restructure the project without the Developer's approval.

When you begin this step, start a fresh chat so its transcript stays clean. For example:

`Read the project documents, inspect the project, and help me specify what the next version should do.`

## Intended experience

What Users should be able to do and experience in the current version, tied to the goals in your pitch.

### Current Phase 5 version

**Status, 2026-11-30:** Implemented and covered by 50 automated tests; final Developer review, mobile and peer review, and planned test bakes remain open.

The current version combines the supported texture and substitution model with a responsive qualitative cookie preview, accessible prediction details, a control-versus-experiment recipe comparison, weight and practical-volume displays, estimated calories, adaptive baking instructions, and eight researched recipe upgrades. All outputs derive from the same experiment state. Predictions remain cautious and evidence-labeled; upgrade explanations do not claim unsupported texture outcomes.

### Phase 2 goal

**Status:** Completed and verified by the Developer on 2026-11-09.

Prove that **Half Baked** can turn a supported recipe change into a consistent, understandable prediction without presenting that prediction as a guaranteed result.

For the first working slice, the User starts with the approved Toll House control recipe and can:

1. See the formula as ratios with flour fixed at `1.0`.
2. Adjust the butter ratio within the supported range, changing the flour-to-butter relationship.
3. Replace up to 10% of the total sugar weight with corn syrup, taken from the granulated sugar.
4. Choose a desired cookie count, with 24 cookies as the default.
5. See the modified full-batch ingredient amounts and calculated dough weight per cookie.
6. See predicted changes to spread/thickness, crisp-to-chewy texture, and moisture.
7. Read why each prediction was made and how strongly the available evidence supports it.
8. Reset the experiment to the control recipe.

The Phase 2 version is a functional proof of the prediction system, not the finished visual design or complete MVP. The grouped texture slider, butter-to-oil substitution, branding, and polished responsive interface follow only after this rule loop works.

### Phase 3 grouped-control goal

**Status:** Implemented and verified by the Developer on 2026-11-09.

Add one keyboard-accessible texture control that moves the control recipe toward **dense and chewy** or **thin and crispy** by changing a researched group of ingredient relationships together. The Toll House control recipe is the midpoint. The grouped control is a shortcut through supported recipe states, not a claim that cookie texture can be reduced to one exact score.

This checkpoint does not add the butter-to-oil substitution, comparison history, test-bake photographs, or final visual branding.

### Phase 3 butter-to-oil goal

**Status:** Implemented and verified by the Developer on 2026-11-09; oil test-bake validation remains scheduled before final delivery.

Add a keyboard-accessible control for replacing some or all of the current formula's butter with vegetable oil. The control is expressed as the percentage of butter replaced so a home baker can understand the input; the model performs an equal-volume conversion internally. The substitution remains independent from the grouped texture control because oil also changes aeration and handling.

This checkpoint does not claim that oil and butter are interchangeable in flavor, creaming behavior, or measured spread.

### Phase 3 comparison-view goal

**Status:** Implemented and verified by the Developer on 2026-11-09.

Replace the current single-recipe ingredient list with one responsive comparison table that lets the User scan the control and experiment row by row. The comparison should make formula changes understandable without duplicating the full recipe elsewhere on the page.

### Phase 3 compact-controls goal

**Status:** Implemented and verified by the Developer on 2026-11-09.

Replace the butter-ratio, corn-syrup, and vegetable-oil number fields with compact range controls. Keep desired cookie count as a number field because its useful range is open-ended. The redesign should reduce interface height without hiding current values, limits, or keyboard operation.

## Behavior and acceptance checks

For each feature or behavior you are building, describe what it should do and what counts as working, including failure cases and accessibility where they apply. Distinguish approved behavior from provisional ideas, and leave untested details open until they are needed.

### Approved control recipe

The model uses the control weights approved in `research.md`: 294 g flour, 226 g butter, 150 g granulated sugar, 165 g brown sugar, 340 g chocolate morsels, 100 g egg, 6 g baking soda, 6 g salt, and 5 g vanilla.

- Loading or resetting the experiment reproduces these values exactly.
- The control produces a neutral comparison: no predicted change from itself.
- Recipe calculations use grams. Friendly display units may be added later, but they must not become the source of truth.

### Ratio presentation and butter adjustment

The formula expresses every ingredient relative to flour, which remains fixed at ratio `1.0`. The control butter ratio is 226 ÷ 294, displayed as `0.77`. The User changes the flour-to-butter relationship by adjusting the butter ratio rather than entering a new flour weight.

- The supported butter-ratio range corresponds to ±25% of the control butter amount: approximately `0.58–0.96`.
- Increasing the butter ratio predicts more spread/a thinner cookie. This direction is **Well supported**.
- Decreasing the butter ratio predicts less spread/a thicker cookie. This direction is **Well supported**.
- The first slice does not claim a measured diameter or a precise texture change.
- Returning the butter ratio to its control value removes the ratio prediction.
- If an entered ratio falls outside the supported range, preserve it but show that the model cannot reliably predict the result. Do not generate an in-range prediction for it.
- Calculations use the unrounded control ratio; the displayed `0.77` is for readability and must still reproduce 226 g butter at the control.

### Corn-syrup substitution

The User can replace 0–10% of total sugar with corn syrup. Corn syrup replaces granulated sugar by weight; it does not add to total sugar. Using a percentage keeps the substitution consistent when yield changes.

- A supported substitution updates both ingredient ratios while the total sugar ratio remains unchanged.
- The prediction moves toward wider/flatter, chewier, and more moist or flexible cookies.
- Chewiness and moisture are labeled **Likely**. Spread is labeled **Uncertain** because the reviewed sources do not agree strongly enough to support a higher-confidence label.
- Returning the substitution to 0 restores 150 g granulated sugar and removes its predictions.
- Above 10%, preserve the entered value but show that the model cannot reliably predict the result. Do not generate an in-range prediction for it.

### Butter-to-vegetable-oil substitution — Phase 3

The User can replace 0–100% of the current formula's butter with vegetable oil. The percentage applies to the butter amount established by the grouped texture control or individual butter-ratio adjustment.

- For a replacement percentage `p`, remaining butter is `current butter × (1 − p)` and vegetable oil is `current butter × p × (198 ÷ 226)`.
- The `198 ÷ 226`, or approximately `0.88`, conversion preserves equal volume using King Arthur Baking's gram weights for one cup of vegetable oil and the control's one-cup butter weight. King Arthur's chocolate-chip-cookie test substituted fats by equal volume.
- At 0%, the oil ingredient is omitted and the formula and predictions remain unchanged.
- From 0–100%, the ingredient list shows butter and vegetable oil separately and preserves their ratios when yield changes.
- A supported substitution predicts a crisper, less-chewy cookie with **Well supported** evidence because independent King Arthur and Serious Eats tests agree on that direction.
- It predicts more spread/a thinner cookie with **Likely** evidence based on King Arthur's chocolate-chip-cookie test.
- Values below 0% or above 100% are invalid. Show a visible inline error, mark the field invalid, and retain the last valid recipe.
- When oil is nonzero, state that the shaped dough should chill for 30 minutes before baking. The strongest chocolate-chip-cookie evidence used that condition, and the oil dough needed chilling to hold its shape.
- A full oil replacement removes butter, but the interface must not call the complete recipe dairy-free unless the chocolate morsels are also verified as dairy-free.
- Changing oil marks the grouped formula as **Customized**. Moving the grouped texture control reapplies its linked ratios but preserves the independent oil percentage, so the formula remains customized while oil is nonzero.
- Reset returns oil to 0%, restores the full control butter amount, clears oil warnings and errors, and removes oil predictions.
- Oil effects join the existing prediction card for each quality. Contributor-level evidence remains visible, and opposing supported directions use the approved **Competing effects** presentation.

### Combined changes

- Butter-ratio and corn-syrup rules are evaluated independently and their explanations remain visible separately.
- If both changes predict the same direction, the interface may say they reinforce each other, but it must not calculate a stronger numeric effect.
- If rules point in different directions, identify them as **competing effects**, state that the available evidence cannot predict which will dominate, and retain both individual explanations instead of cancelling them into a single score.
- The same ingredient state must always produce the same predictions and labels.

### Grouped texture control — Phase 3 draft

The control has three named reference positions: **thin and crispy**, **control**, and **dense and chewy**. Its primary relationship is flour to butter:

In the interface, **dense and chewy** is the left endpoint, **control** is the midpoint, and **thin and crispy** is the right endpoint. This direction matches the butter-ratio control, which also increases toward the right. The model retains its existing signed texture positions internally.

- Thin and crispy: approximately `1.0 : 1` flour to butter. With flour fixed as the formula's `1.0` reference and the existing supported butter limit preserved, the implemented endpoint is `1 : 0.9609`, or approximately `1.04 : 1`.
- Control midpoint: approximately `1.3 : 1`, reproducing the approved control recipe.
- Dense and chewy: approximately `1.6 : 1`.
- Values outside approximately `0.98–1.63 : 1` are not supported by this grouped rule.

The grouped control also changes these approved variables:

- At the thin-and-crispy endpoint, total sugar is 125% of the control and 45% is brown sugar.
- At the control midpoint, total sugar and its split reproduce the approved control amounts exactly.
- At the dense-and-chewy endpoint, total sugar is 75% of the control and 70% is brown sugar.
- Between the three reference positions, total sugar and brown-sugar share change proportionally. More granulated sugar moves toward crispness; more brown sugar moves toward moisture and chewiness.
- Egg remains at the control's 1:1 white-to-yolk composition. It is 50 g only at the crispy endpoint and 100 g at every other position, avoiding impractical partial-egg measurements. It does not increase toward the dense endpoint.
- Baking soda scales in direct proportion to brown-sugar weight rather than acting as an independent control; the control remains exactly 6 g.
- Corn syrup and the planned vegetable-oil substitution remain separate controls because each can move thickness and chewiness in different directions.

The grouped control returns the same three qualitative readouts used in Phase 2: spread and thickness, crisp to chewy, and moisture. It shows the contributing ingredient changes and keeps conflicting effects visible rather than combining them into a numeric score.

Flour remains the fixed `1.0` formula reference and the grouped control changes the butter ratio to produce the flour-to-butter reference points. As in Phase 2, displayed gram weights are normalized across the selected yield's target dough weight, so the output weights may all change while the formula relationships remain fixed.

### Yield and portion estimate

The approved control recipe establishes a default yield of 24 cookies and an internal portion target of 1292 ÷ 24, or about 53.8 g of dough per cookie. Choosing a yield scales the entire recipe to maintain that estimated portion size.

- The default yield is 24 cookies.
- The User can enter a positive whole-number cookie count.
- Target dough weight is the chosen cookie count multiplied by the control's approximately 53.8 g portion weight.
- The system normalizes the current ratios across that target dough weight, so every ingredient amount scales and the selected ratios remain unchanged.
- At the control formula and a yield of 24, the interface reports approximately 54 g of dough per cookie.
- Clearly describe the result as an estimate because ingredient loss and measurement variation can change the actual dough weight.
- Instruct the User to portion with a level #24 cookie scoop onto a parchment-lined baking sheet. Treat this as the standard preparation method, not an exact conversion between scoop volume and dough weight.
- Keep grams as the calculation source of truth; do not claim that every #24 scoop holds the estimated gram amount without direct measurement.
- Changing only the yield scales every ingredient by the same factor and does not change any texture prediction.

### Control-versus-experiment comparison — Phase 3

The table has one row per ingredient and three data columns: **Control**, **Experiment**, and **Change**.

- Control and experiment use the same selected cookie count so the weights are directly comparable.
- Each control and experiment cell shows grams first and the flour-relative ratio rounded to one decimal place second. Calculations retain full internal precision.
- The change cell shows the signed gram difference and a visible **Changed** label when the formula ratio differs; rows whose flour-relative ratio is unchanged say **Same ratio**, even if normalization slightly changes their displayed gram weights.
- A change caused only by selecting another yield does not mark every ingredient as changed because both columns scale to that yield.
- Corn syrup and vegetable oil appear when present in the experiment. Their control value is `0 g` and ratio `0.00`.
- Ingredients remain in a consistent order across control and experiment states.
- Changed rows may use a background accent, but the **Changed** text must carry the meaning without color.
- At narrow widths, each ingredient row stacks its labeled Control, Experiment, and Change values instead of requiring horizontal page scrolling.
- The table has a visible caption or heading and semantic row and column headers for assistive technology.
- Prediction cards remain separate; the control recipe has no change predictions to duplicate in the table.
- Reset makes every row show **No change** while retaining the selected default yield of 24 cookies.

### Prediction presentation

- Every result is visibly identified as a **prediction**.
- Show one of three evidence labels: **Well supported**, **Likely**, or **Uncertain**.
- Sort predictions by evidence strength: **Well supported** first, then **Likely**, then **Uncertain**.
- Include this meaning near the results: predictions are based on information collected from recipes and food-science sources; actual results will vary.
- Do not use numeric outcome scores, exact dimensions, or language that promises a result.
- A prediction includes the direction of change, its evidence label, and a short cause-and-effect explanation.
- Show one prediction card per quality rather than repeating a quality for every rule that affects it.
- Within each quality card, list every contributing variable with its own explanation and evidence label.
- When all contributors point in the same direction, summarize that shared direction once at the top of the card.
- When contributors point in different directions, title the result **Competing effects**, state that the evidence cannot determine which will dominate, and retain each contributor's direction and explanation.

### Interaction and accessibility

- Every adjustment works with a keyboard and has a visible text label.
- Current ingredient values and limits are available as text, not communicated by position or color alone.
- Prediction updates are announced to assistive technology without unexpectedly moving keyboard focus.
- Reset is a labeled button and restores the complete control state in one action.
- Invalid yields show a visible inline error, mark and visibly highlight the field as invalid, retain the last valid recipe, and clear the error when the User enters a positive whole number.

### Compact adjustment controls — Phase 3

- Butter ratio uses the same 21-position piecewise scale as the grouped texture control. It includes the exact control ratio at the center, runs from `0.6250` on the left to `0.9609` on the right, and maps every grouped-texture position to the same butter ratio. The interface range is narrower than the model's lower supported boundary so synchronization remains exact. Steps are intentionally not described as uniform percentages because each side interpolates between different researched reference points.
- Corn syrup uses a `0–10%` range with `1%` steps.
- Vegetable oil uses a `0–100%` range with `5%` steps.
- Each control shows its current numeric value in a persistent text output that updates with the range.
- Each track has concise endpoint labels; values and limits are not communicated by position or color alone.
- Arrow keys operate every range using its defined step, and each range retains a visible focus indicator.
- The established teal range styling is reused for all four sliders.
- Moving the grouped texture control updates the butter-ratio slider and its text output to the mapped ratio.
- Moving the individual butter-ratio slider marks the grouped formula as **Customized**.
- Corn syrup and oil remain independent and continue to mark the formula as **Customized** when nonzero.
- Reset restores the grouped midpoint, exact control butter ratio, 0% corn syrup, 0% oil, and 24 cookies.
- Because the three replacement controls cannot leave their supported ranges, their former typed-input validation is not shown in the interface. Model-level range checks remain in place for stability and automated testing.
- Desired cookie count retains its visible inline validation and last-valid-recipe behavior.

### Dynamic cookie preview and prediction callouts — Phase 4

The interface uses a central illustrated cookie to make the current qualitative prediction easier to scan before the User reaches the detailed evidence.

- The preview derives from the same grouped prediction result as the detailed prediction cards; it does not maintain a separate prediction model.
- Every quality that has an applicable supported prediction appears as a visible callout. The interface does not limit the display to a fixed number of callouts.
- Each applicable callout is a keyboard-accessible button that opens a modal detail panel containing the full prediction, conflict explanation when applicable, contributing adjustments, evidence labels, and explanations.
- The modal closes through its labeled close button, the Escape key, or selection outside the panel; closing returns focus to the originating callout through the native dialog behavior.
- Spread and thickness change the cookie's proportions and edge depth; crisp-to-chewy changes its edge and surface treatment; moisture changes its sheen and color treatment.
- Competing or uncertain effects remain visibly labeled and do not produce a falsely precise visual direction.
- The control state shows a neutral **Control recipe** callout.
- The preview is labeled as illustrative rather than an exact simulation. Text callouts carry the prediction meaning; appearance alone is never the only output.
- Warnings, the results-vary disclaimer, comparison table, and live announcements remain in the page. Detailed evidence labels and explanations live in the callout dialogs instead of a duplicated prediction list below the page.
- At narrow widths, callouts stack without overlapping the cookie or causing horizontal page scrolling.
- Reset restores the neutral control cookie and removes adjustment-specific callouts.

### Recipe output and baking instructions — Phase 4

The recipe result card has two keyboard-accessible tabs: **Recipe output** and **Baking instructions**. Recipe output retains the control-versus-experiment ratios and scaled ingredient weights. Baking instructions shows a complete method derived from the same experiment state. Changing a control updates both panels without changing the selected tab.

- The User's cookie count remains the yield input. Each instruction recipe supplies an internal recommended portion weight used to calculate the total dough required for that count; portion guidance appears only in Baking instructions, not in Recipe output.
- Baking instructions round the displayed recommended portion to the nearest `0.5 g`; scaling calculations retain the anchor's full internal precision.
- The nearest researched recipe anchor supplies the method: positions `-1.0` through `-0.5` use thin-and-crispy guidance and approximately 25 g portions; `-0.4` through `0.4` use the control method and the exact internal `1292 ÷ 24` portion; `0.5` through `1.0` use dense-and-chewy guidance and approximately 125 g portions.
- Recipe output compares the same requested cookie count. Because recipe styles use different recommended portions, control and experiment columns may represent different total dough weights. **Changed** and **Same ratio** continue to describe flour-relative formula ratios; signed gram differences include both formula and recipe-size effects.
- Instructions cover pan preparation, mixing, portioning, shaping, spacing, chilling, oven temperature, timing, doneness, and cooling. They are paraphrased Half Baked methods informed by the sources in `research.md`, not copies or claims to reproduce Tate's or Levain Bakery formulas.
- Corn syrup is incorporated with the sugars. For partial oil replacement, the softened butter, oil, and sugars are beaten together only until combined; full oil replaces creaming language. Any nonzero oil replacement adds a 30-minute chill after portioning.
- The interface states that these combined methods require direct test-bake verification. Do not present the timing or outcome as guaranteed.
- Tabs support click, `Tab`, Left Arrow, and Right Arrow operation with correct tab and tabpanel semantics. Both views remain usable at narrow widths without horizontal page scrolling.

### Upgrade my recipe — approved 2026-11-30

The User can independently select browned butter, a 24-hour rest, espresso powder, toffee, chopped chocolate, a semisweet/bittersweet chocolate blend, flaky salt, and toasted pecans. Upgrades update the experiment recipe, calorie estimate, and baking instructions; they do not add unsupported texture predictions.

- Toffee replaces chocolate at a control-batch split of 250 g chocolate and 90 g toffee.
- Toasted pecans replace another 60 g chocolate. Selecting both produces 190 g chocolate, 90 g toffee, and 60 g pecans, preserving 340 g total inclusions. Show a visible tree-nut warning.
- Chopped chocolate changes the remaining chocolate's name and preparation but not its weight.
- Chocolate blend divides the remaining chocolate evenly between semisweet and bittersweet without changing the total inclusion weight. It combines with chopped chocolate, toffee, and pecans.
- Espresso powder adds approximately 2 g per control batch and scales with the recipe.
- Flaky salt adds a finishing step immediately after baking, while the cookies are warm, without replacing the salt mixed into the dough.
- A selected 24-hour rest replaces the shorter 30-minute oil chill.
- Browned butter instructions brown all calculated butter, retain the browned solids, and add enough water to restore the mixture to its original butter weight. Do not assume a fixed water loss.
- Browned butter and vegetable-oil replacement are mutually exclusive. When browned butter is selected, keep the oil control focusable but mark it unavailable; reject an attempted change, restore its prior value, and show and announce a brief explanation. When oil is nonzero, disable browned butter and explain why in visible text.
- Reset clears every upgrade. Every selection remains keyboard accessible, and changes are announced without moving focus.
- Ingredient comparisons keep ratios and changes explicit. Technique-only upgrades may rename an ingredient or revise instructions without marking its formula ratio as changed.
- The upgrade chooser lives in an expandable control within the visual-prediction card. Its summary reports the number of selected upgrades.
- Selected upgrades add grouped **Flavor upgrades**, **Mix-in upgrades**, and **Technique upgrades** callouts around the cookie. Empty groups are omitted.
- Upgrade callouts open the existing accessible detail dialog and identify every selected contributor with its researched explanation. They do not use evidence-strength labels intended for texture predictions.
- Existing spread, texture, and moisture predictions remain separate from upgrade explanations. At narrow widths, all applicable callouts stack without overlap.
- The expandable upgrade header and open panel use one continuous background treatment.
- Visible inclusions reinforce selected recipe changes on the illustrated cookie: toffee pieces, pecans, chopped-chocolate shapes, semisweet/bittersweet color variation, and flaky salt. Flavor or technique changes that are not visually observable remain text-only rather than receiving invented graphics.
- Instructions prepare selected inclusions before mixing: chopped chocolate receives an explicit chopping step, toffee may use premade bits or chopped toffee candy, and pecans are toasted, cooled, and chopped.
- Instruction order remains chronological for combined upgrades. When oil or a 24-hour rest requires chilling, oven preheating follows that chill; baking is followed by flaky salt when selected and then cooling.

### Phase 2 completion checks

The core is proven when the Developer verifies that:

1. The control, higher-butter-ratio, lower-butter-ratio, and 10% corn-syrup examples produce the approved ingredient values and prediction directions.
2. Combining the two supported changes preserves both explanations.
3. Reset and manually reversing changes return exactly to the control state.
4. Out-of-range butter-ratio and corn-syrup inputs show the reliability warning and do not receive supported predictions.
5. A yield of 24 reproduces the control weights at approximately 54 g per cookie; 12 halves every ingredient and 48 doubles every ingredient while portion size and predictions remain unchanged.
6. Keyboard operation and prediction announcements work in the implemented interface.

## Architecture

How the system works and the structural decisions that keep it coherent, consistent, and easy to change. Adapt these sections to your project and tech stack.

### Overview

The main parts of the system, what each is responsible for, and how they connect. Include a simple diagram.

The project is a static HTML, CSS, and JavaScript application built with Vite. Recipe facts, transformations, predictions, measurements, nutrition, instructions, and interface rendering remain separate so the model can be tested without relying on the page layout.

```text
User controls
     |
     v
Experiment state -----> Recipe transformations -----> Derived recipe
       |                        |                           |
       v                        v                           v
Prediction rules       Instructions/nutrition      Comparison/output
       \_______________________|___________________________/
                               |
                               v
                 Preview, callouts, tabs, and status
```

- **Recipe data:** immutable control amounts, measurement facts, nutrition data, and supported boundaries.
- **Experiment state:** texture position, individual adjustments, substitutions, yield, and selected upgrades.
- **Transformations:** pure functions derive formula ratios, scaled ingredients, upgrade ingredients, comparisons, measurements, calories, instructions, predictions, and warnings.
- **Interface:** owns display state such as the selected measurement unit, result tab, or open dialog and renders every result from derived model output.

### Data and state

What information the system keeps, where each piece lives, and how it moves and changes. Name the single source of truth for each important piece of state.

- The control recipe data is the single source of truth for original ingredient amounts.
- The current experiment state is the single source of truth for texture, substitutions, yield, and upgrades.
- Supported ranges and evidence labels live with the prediction rules, not in interface text.
- Predictions, ingredients, comparisons, calories, and instructions are derived from experiment state. They are not stored or edited separately.
- Grams remain the calculation source of truth; practical volume measures are display conversions.
- Upgrade compatibility is validated in the shared model before the interface renders derived results.
- Total sugar remains explicit so substitution calculations can be checked without accumulating rounding errors.
- Reset creates a fresh copy of the control state; it does not reverse prior changes one at a time.

### Interaction loop

How User input or other events lead to changes in state and then to what the User sees, hears, or receives.

1. A User changes texture, butter ratio, corn syrup, oil replacement, desired cookie count, display unit, or a recipe upgrade.
2. Recipe-changing input creates the next experiment state; display-only input updates interface state.
3. Shared model functions validate supported ranges and compatibility, then derive the recipe, predictions, comparison, nutrition estimate, and baking method.
4. The interface renders the cookie preview, callouts, ingredient amounts, selected units, calories, instructions, warnings, labels, and explanations from those results.
5. Assistive technology receives a concise update describing what changed.

### Visual and content rules

The shared rules that establish the art style and keep the presentation consistent, such as branding, layout, color, type, motion, sound, and asset conventions.

- Preserve the established warm kitchen-and-lab branding while prioritizing legibility and comparison.
- Always pair direction with words; color and graphics may reinforce but never replace the text.
- Keep the control amount, current amount, prediction, confidence label, and explanation visually distinct.
- Use cautious language such as “is likely to” and “may,” never “will.”
- Keep research limitations and the results-vary statement visible; source details remain documented in `research.md`.
- Treat the cookie as a qualitative diagram: motion and appearance may reinforce supported directions, but callout text remains authoritative.

### Structure rules

The conventions that keep the system lean: how files and code are organized, where new features belong, and the general rules that handle cases by design instead of one-off fixes.

- Store recipe facts once and derive views from them.
- Keep prediction rules independent of DOM elements and CSS.
- Model modules return structured data and domain-specific explanations; DOM construction stays in the interface module.
- Do not add a framework, server, database, account system, or persistence for this checkpoint.
- Do not add a new ingredient or substitution until its supported range, direction, evidence label, explanation, and failure behavior are defined here or in `research.md`.
- Treat conflicting effects as separate explanations instead of hiding them behind a composite score.
- Apply upgrades in one shared transformation path so recipe output, calories, instructions, and callouts cannot silently diverge.

### Decisions and changes

Consequential structural decisions, the alternatives considered, and why you chose as you did, including later changes to the structure.

- **2026-11-06 — First vertical slice:** Flour-to-butter ratio adjustment and corn-syrup substitution are the first complete rule loop. Corn syrup precedes butter-to-oil because its tested amount and directional effects are better supported.
- **2026-11-06 — Ratio-first interaction:** Formula controls use flour as the `1.0` reference. The butter ratio changes the flour-to-butter relationship; ingredient grams are calculated output rather than the primary control.
- **2026-11-06 — Yield scales the formula:** The control recipe is treated as 24 cookies at approximately 53.8 g of dough each. A selected yield sets target dough mass, and the current ratios distribute that mass across ingredients. This keeps portion size consistent while scaling the recipe. Volume-based scoop guidance is deferred.
- **2026-11-06 — Qualitative output:** Predictions use directions and evidence labels instead of numeric outcome scores because the research does not support precise measurements.
- **2026-11-06 — Conflicts remain visible:** Rules do not cancel one another into a single result. Showing each cause preserves uncertainty and makes the model explainable.
- **2026-11-02 and 2026-11-09 — Grouped texture mapping:** The Developer approved a dense-and-chewy to thin-and-crispy axis, with the Toll House control at the midpoint; flour-to-butter reference points of approximately `1.04`, `1.3`, and `1.6`; total sugar from 125% to 75% of control; brown sugar from 45% to 70% of total sugar; one egg only at the crispy endpoint and two eggs elsewhere; and baking soda linked proportionally to brown-sugar weight. Flour stays the formula's `1.0` reference so this mapping extends the existing ratio-first structure without expanding the Phase 2 butter limit.
- **2026-11-16 — Prediction-led visual preview:** The Developer's sketch established a large central cookie with surrounding callouts. The cookie visualization and every applicable callout derive from `predictionGroups`, keeping the overview consistent with the detailed evidence and avoiding a second visual-only rule system.
- **2026-11-16 — Derived recipe outputs:** Adaptive instructions, practical measurements, and calorie estimates are derived from model output while grams remain the calculation source of truth.
- **2026-11-30 — Curated upgrades:** Eight approved upgrades use a shared transformation layer for ingredients, nutrition, instructions, callouts, and compatibility. Upgrade explanations remain separate from evidence-labeled texture predictions.
