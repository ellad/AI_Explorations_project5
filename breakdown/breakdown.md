# Half Baked

**Ella Gault**<br>
AET 330T AI Explorations, Fall 2026<br>
December 7, 2026

[Try Half Baked](https://ellad.github.io/AI_Explorations_project5/) · [View the repository](https://github.com/ellad/AI_Explorations_project5)

## Overview

Half Baked is an interactive baking-science website for home bakers who want to understand and adjust a familiar chocolate-chip cookie recipe. Users can move a texture control toward dense and chewy or thin and crispy, adjust supported ingredients, choose a yield and measurement system, and receive a calculated recipe, cautious visual predictions, explanations, and adaptive baking instructions. The project treats its results as researched directions rather than an exact simulation.

## Goals

The experience goal was to make experimentation feel approachable: begin with a recognizable control recipe, reveal what a change is likely to do, and explain why. The technical goal was to keep recipe amounts, ratios, predictions, comparison data, calories, illustrations, and instructions synchronized from one experiment state.

The pitch proposed a broad recipe experimenter. Development narrowed that idea to one well-researched chocolate-chip-cookie system. This smaller scope made it possible to model interactions carefully, expose evidence limits, and test the core loop instead of pretending to support arbitrary recipes.

## Starting point and tools

The project was built from scratch with semantic HTML, CSS, and modular JavaScript. Vite supplies the development and production build without adding a larger framework. Recipe data, transformations, predictions, measurements, nutrition estimates, and instructions live in separate modules so each rule can be tested independently. Node's built-in test runner verifies the model. AI assistance supported research synthesis, implementation, documentation, and test design; Ella directed product choices and reviewed results.

## Design

The visual language sits between a kitchen notebook and a food-science tool: cream paper, ink-like brown, muted teal, tomato accents, serif headings, rules, tape details, and an illustrated cookie. The central cookie changes qualitatively with the experiment while surrounding callouts explain predicted qualities. Controls remain keyboard accessible, and ingredient comparisons become stacked labeled cards on narrow screens.

The interface grew through direct review. Early ratio controls proved the model but felt technical. Later revisions made the texture control the clearest entry point, grouped predictions around the cookie, moved detailed evidence into accessible dialogs, and added a result area that can switch between recipe output and baking instructions.

## How the system works

Every interaction updates one experiment state. Pure model functions turn that state into a derived recipe. The same recipe then feeds the comparison table, prediction groups, cookie illustration, calorie estimate, measurement formatting, and baking method. This prevents separate parts of the page from silently disagreeing.

`User controls → experiment state → recipe transformations → predictions + comparison + nutrition + instructions → interface`

The control recipe is always retained as a reference. Yield changes scale amounts without changing ratios. Unsupported values fail clearly or produce a warning instead of a fabricated answer. Evidence labels and competing-effect explanations keep uncertainty visible.

## Research and key decisions

Research began with the Toll House control recipe and sources on flour, sugar, fat, eggs, leavening, corn syrup, oil, rest time, and common upgrades. Evidence strength varied, so the project distinguishes stronger published tests from recipe comparisons and guidance that still needs a bake test.

Five decisions shaped the finished system:

1. **Dense/chewy ↔ thin/crispy replaced “cakey ↔ crispy.”** The revised axis better described the supported formulas and avoided implying an unsupported cake-like endpoint.
2. **The model stayed cookie-specific.** Bread flour, egg substitutes, baking-powder swaps, custom recipes, and multiple baked goods were cut because their interactions were not researched well enough for the schedule.
3. **Ratios and practical measurements coexist.** Ratios explain the formula; weight and volume outputs make it usable. Yield scaling never changes the underlying formula.
4. **Predictions remain qualified.** The project says “likely,” identifies evidence, shows competing effects, and warns outside supported ranges.
5. **Oil substitution was redesigned after testing failed.** An equal-volume partial/full replacement spread into one merged cookie and seemed under-floured. Comparing six purpose-built oil-cookie recipes showed lower oil-to-flour ratios. The partial slider was removed in favor of complete Butter/Vegetable oil choices, and the oil formula was revised to a 0.50 ratio. That new formula still needs a dedicated bake test.

## Testing and changes

Automated tests grew alongside the model and now cover 55 behaviors: formula mappings, interpolation, validation, substitutions, comparison logic, instructions, measurement formatting, calories, upgrades, incompatibilities, and reset behavior. The final test suite and production build pass.

Direct Developer testing covered keyboard navigation, responsive mobile layout, prediction combinations, recipe output, adaptive instructions, invalid yields, reset, dialogs, upgrades, and the browned-butter/oil conflict. One review found that generated instructions began with “When ready to bake” even when no chilling occurred and introduced a “separate bowl” before establishing the first bowl. Instruction generation was reorganized around whether chilling is actually needed, and ordering tests were added.

Tester 2 used an intermediate dense/chewy setting. The texture control was intuitive, and the finished cookies were reported as denser and chewier than the tester's usual Toll House cookies, with a soft center after cooling. Thickness and spread changes were less noticeable. The tester wanted clearer slider-magnitude labels, a short first-use sequence, a simplified baking view, preparation cues, and a side-by-side cookie comparison. These are recorded as future design options rather than presented as completed changes.

The bake result is preliminary: there was no same-session control, and the exact settings and equipment were not recorded. It supports the model's direction but does not prove causation.

## Outcome and reflection

The finished project meets its core goal: it turns supported cookie changes into a synchronized, understandable experiment without claiming certainty. Stretch work also added eight researched upgrades, calorie estimates, adaptive instructions, and responsive visuals. Saving experiments, custom recipes, another baked good, and real comparison photography remain outside this version.

The most important lesson was that a plausible conversion is not the same as a usable recipe. The oil test exposed a structural problem that interface polish could not solve. Returning to comparable recipes, revising the governing ratio, and simplifying the interaction produced a more honest system. Future work should test every endpoint beside a same-session control, record equipment and exact settings, validate the revised oil recipe, and then revisit the staged workflow suggested by Tester 2.

## Credits and sources

The control formula is based on Nestlé Toll House. Research and nutrition references include USDA FoodData Central, King Arthur Baking, Serious Eats, Milk Street, Allrecipes, and additional recipe comparisons documented with links and usage notes in `research.md`. The project uses Vite under the MIT License. The interface illustration and code were created for this project; no external photographs are reproduced in the final breakdown.

A very special thanks to our test bakers who helped shape this site.

Full source notes: [`research.md`](../research.md)<br>
Testing record: [`user-testing-plan.md`](../user-testing-plan.md)

---

# Production notes

> EDITING DIRECTIVE: THE DEVELOPER WRITES THIS FILE AND MAY ASK THE AGENT FOR HELP. THE DEVELOPER MUST REVIEW AND APPROVE ITS CONTENT.

The submitted PDF is an eight-page designed version of this content. The original 14-page InDesign template is preserved at the repository root.

## Working agreement

Developer: Write in your own voice. Choose what to show, select and caption the images, and make sure every claim matches the finished project.

Agent: Read the project documents and inspect the project. Help organize, draft diagrams, and tighten wording. Do not invent results, decisions, or evidence.

When you begin this step, start a fresh chat so its transcript stays clean. For example:

`Read the project documents, inspect the finished project, and help me develop my project breakdown.`

## Exporting the PDF

When the breakdown is complete, work with the Agent to export it as `breakdown.pdf` in this folder. Check every page of the PDF before submitting.
