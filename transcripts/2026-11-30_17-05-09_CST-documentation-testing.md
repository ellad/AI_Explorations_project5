# Documentation and Testing Session

**Developer:** review the project and make sure pitch, plan, research, and spec are all up to date

**Agent:** Initial review is complete. The documents need reconciliation, but `pitch.md` should remain unchanged because it says not to edit after Studio director approval.

Proposed update spec:

- Goal: align `plan.md`, `research.md`, and `spec.md` with the current November 30 implementation.
- Keep `pitch.md` as the approved historical scope.
- Update `plan.md` to:
  - mark Phase 5 as current;
  - record the 49 passing tests and successful production build;
  - reflect completed upgrades;
  - clearly list open work: Developer verification, mobile/peer review, test bakes, simplification reviews, final breakdown/debrief, and publication checks;
  - remove or relocate obsolete “next checkpoint” language.
- Update `spec.md` architecture and interaction flow to include upgrades, adaptive instructions, volume display, calorie estimates, dialogs, and derived recipe state.
- Update `research.md` only where status or remaining research is stale; preserve source records and Developer decisions.
- Do not claim Developer testing, peer review, test bakes, or final approval that has not occurred.
- Done when all four documents accurately distinguish approved history, implemented behavior, automated verification, and unfinished work.

Current evidence: `npm test` passes all 49 tests and `npm run build` succeeds.

Should I proceed with this scope and preserve the approved pitch unchanged?

**Developer:** yes

**Agent:** Updated the project documentation:

- `plan.md` now identifies Phase 5 as current, records upgrade implementation, and lists remaining verification and delivery work.
- `research.md` now reflects completed research decisions, current validation needs, stretch-goal status, and installed Vite licensing.
- `spec.md` now describes the current feature set, state model, derived outputs, and upgrade architecture.
- `pitch.md` remains unchanged as the approved historical pitch.

Verification:

- 49 automated tests pass.
- Production build succeeds.
- `git diff --check` reports no formatting errors.
- Unfinished Developer review, mobile/peer testing, test bakes, simplification review, publication checks, breakdown PDF, and debrief are explicitly marked open.

**Developer:** what else needs to be done

**Agent:** The implementation is largely finished. Remaining work is validation and final delivery:

1. Developer testing

- Test all eight recipe upgrades individually and in combinations.
- Check recipe output, calories, instructions, reset, dialogs, keyboard navigation, and warnings.
- Review the narrow/mobile layout.
- Confirm browned butter/oil incompatibility and pecan allergen messaging.

2. Test bakes

- Thin and crispy
- Control
- Dense and chewy
- Partial vegetable-oil replacement
- Full vegetable-oil replacement

Record dough handling, dimensions, texture, and chewiness, then revise any unsupported instructions or predictions.

3. Peer review

- Record what testers observed separately from your interpretation.
- Decide which feedback warrants changes.
- Retest any revisions.

4. Simplification review

Review the completed code for duplicated, obsolete, or conflicting logic across prediction rules, recipe transformations, measurements and calories, instructions, and upgrades and interface rendering.

5. Final verification

- Run `npm test` and `npm run build`.
- Test the deployed site directly on desktop and mobile.
- Check accessibility, credits, source terms, and likely secrets.
- Confirm the public URL works.

6. Final deliverables

- Complete `breakdown/breakdown.pdf`.
- Add and complete the required `debrief.md`.
- Update `commit-log.txt`.
- Save the final transcript.
- Commit and push everything.
- Download and submit the final repository snapshot.

The next best step is direct Developer testing of the upgrade feature and mobile layout.

**Developer:** let me know what I need to confirm for developer testing

**Agent:** Please test the deployed or local site and confirm each item as pass/fail. Note what happened for any failure.

## Core behavior

- Control recipe loads with 24 cookies and no active predictions or upgrades.
- Texture slider updates the cookie, recipe, predictions, and instructions.
- Butter, corn syrup, and vegetable-oil sliders update their displayed values and outputs.
- Changing cookie count scales ingredients correctly.
- Invalid cookie counts show an inline error without replacing the last valid recipe.
- Reset restores the complete default state.

## Recipe upgrades

Test browned butter, 24-hour rest, espresso powder, toffee, chopped chocolate, chocolate blend, flaky salt, and toasted pecans. Confirm each selected upgrade appears in the upgrade count, produces an appropriate callout, updates ingredients or instructions where applicable, updates calories when it adds or replaces edible ingredients, and clears correctly after reset.

## Important combinations

Confirm the 190 g chocolate/90 g toffee/60 g pecan split; chocolate-blend division; chopped-chocolate combinations; rest/oil-chill precedence; browned-butter/oil incompatibility and explanation; and the pecan allergen warning.

## Recipe output and instructions

Confirm weight and volume displays, ratios, calorie estimates, tabs, adaptive thin/control/dense methods, substitution-specific instructions, and tab persistence.

## Prediction display

Confirm callouts, detail dialogs, competing-effects language, separation of upgrades and predictions, close/Escape behavior, focus return, and supporting cookie visuals.

## Accessibility and responsive layout

Using only the keyboard, confirm every interactive element can be reached and operated, focus is visible, and dialogs do not trap users incorrectly. At narrow widths, confirm there is no horizontal scrolling or overlap and that all content remains usable.

**Developer:** can you open a browser for me to test

**Agent:** The site is open in your default browser at:

http://127.0.0.1:5174/AI_Explorations_project5/

The development server will remain running while you test.

**Developer:** when chopped chocolate is selected, chopping the chocolate is not included in the instructions. For toffee I think we can specify that they can use premade.

The order is wrong. Most recipes have salt being sprinkled immediately after the cookies are taken out of the oven. Feel free to look at some recipes to fact check me. Make sure the order when multiple items are selected makes sense.

**Agent:** You’re right that the generated order needs revision. Flaky salt timing varies by recipe: some add it before baking, while King Arthur also recommends sprinkling baked cookies while warm. Because Half Baked defines it as a finishing salt, applying it immediately after baking is the clearer choice.

Proposed change:

- Add an early preparation step for chopped chocolate, specifying both chocolates when the blend is selected.
- Add an early toffee step allowing premade bits or chopped purchased toffee.
- Keep pecan and browned-butter preparation before mixing.
- If dough must chill or rest, move oven preheating until after that rest; otherwise preheat before mixing.
- Move flaky salt immediately after baking while the cookies are warm.
- Keep cooling last.
- Add automated tests covering the full multi-upgrade order.

Should I implement this ordering and wording?

**Developer:** yes!

**Agent:** Implemented and available through the already-open development site.

Changes:

- Chopped chocolate now receives an explicit preparation step.
- Chocolate blends specify chopping both semisweet and bittersweet chocolate.
- Toffee can use premade bits or chopped toffee candy.
- Inclusion and browned-butter preparation occurs before mixing.
- For chilled/rested dough, oven preheating occurs after refrigeration.
- Flaky salt is applied immediately after baking while cookies are warm.
- Cooling remains the final step.
- Documentation was updated accordingly.

The full combined example now follows the correct chronological order. All 50 tests pass, the production build succeeds, and the open browser should refresh automatically.

**Developer:** okay the upgrade my recipe feature looks good!

**Agent:** Great—the Upgrade my recipe visual and interaction review passes.

Before I record the entire checkpoint as Developer-verified: did you also test it at mobile width and with keyboard-only navigation, or should those remain open?

**Developer:** what else needs to be tested

**Agent:** Since the Upgrade my recipe feature looks good, these checks remain:

- Keyboard-only navigation: sliders, upgrade checkboxes, tabs, callouts, dialogs, and Reset.
- Mobile/narrow layout: no overlap, clipping, horizontal scrolling, or unreadable controls.
- Prediction combinations: thin/crispy, dense/chewy, butter adjustment, corn syrup, oil, and competing effects.
- Recipe output: weight/volume switching, calorie estimates, yield scaling, and changed/same-ratio labels.
- Instructions: thin, control, dense, partial-oil, full-oil, 24-hour rest, and the corrected multi-upgrade ordering.
- Validation: invalid cookie counts, browned-butter/oil incompatibility, and pecan allergen warning.
- Reset: restores 24 cookies, control texture, zero substitutions, weight display, and no upgrades.
- Dialog behavior: correct details, Escape/close-button behavior, and sensible focus return.
- Test bakes: thin, control, dense, partial oil, and full oil.
- Deployed-site check: desktop and mobile after final publication.

The most useful next test is keyboard-only navigation, followed by mobile layout.

**Developer:** keyboard-only navigation works, prediction combinations have been tested, same with recipe output, same with instruction, same with invalid cookie count, same with reset. If a user selects browned butter and then tries to adjust the vegetable oil ratio, there should be a brief descriptive error message. Let me know what you mean by escape/close behavior. Make a note that out of this list the only things that remain to be tested are mobile layout, dialogue behavior, and test bakes.

**Agent:** Recorded. The remaining Developer tests are now mobile layout, prediction-dialog behavior, and test bakes.

“Dialog behavior” means selecting a prediction or upgrade callout, confirming the correct details open, closing it with the visible × button and Escape, confirming focus returns to the callout, and confirming focus cannot move behind the dialog while it is open.

For the vegetable-oil error, the slider is currently fully disabled when browned butter is selected. My recommendation is to keep it visually unavailable but focusable, reject any attempted change, restore it to 0%, and display and announce: “Vegetable oil can’t be adjusted while browned butter is selected. Remove browned butter first.”

Should I implement that interaction?

**Developer:** ah okay, mark dialogue behavior as good as well

**Agent:** Dialog behavior is now marked as passed.

Remaining Developer testing:

- Mobile layout
- Thin, control, dense, partial-oil, and full-oil test bakes

The browned-butter/oil attempted-action error remains an implementation task.

**Developer:** go ahead and implement the browned-butter/oil error thing

**Agent:** Implemented.

When browned butter is selected:

- The vegetable-oil slider remains keyboard-focusable.
- It is visibly and semantically marked unavailable.
- Any attempted adjustment is rejected and restored to 0%.
- The interface displays and announces: “Vegetable oil can’t be adjusted while browned butter is selected. Remove browned butter first.”

The specification and plan were updated. All 50 tests pass, the production build succeeds, and the open browser should refresh automatically.

**Developer:** I see that. Can you make this text resemble an error message so it's differentiated from the text above it Vegetable oil can’t be adjusted while browned butter is selected. Remove browned butter first.

**Agent:** Updated. The compatibility message now uses the established inline-error styling: dark red, bold text, visually distinct from the explanatory text above it.

The production build succeeds, and the browser should refresh automatically.

**Developer:** nice. what's left

**Agent:** Remaining work:

1. Mobile layout testing for overlap, clipping, scrolling, and readable controls.
2. Test bakes: thin and crispy, control, dense and chewy, partial oil, and full oil.
3. Peer review and approved revisions.
4. Final code, test, build, deployment, credit, and secret review.
5. Final deliverables: breakdown PDF, debrief, commit log, transcript, final commit/push, and repository snapshot.

All currently implemented desktop interactions have now passed your Developer testing.

**Developer:** commit and push all changes to github so I can test the mobile layout

**Agent:** Committed and pushed to GitHub.

- Branch: `main`
- Commit: `df8a020 Refine recipe upgrades and final testing notes`
- Tests: 50 passed
- Production build: succeeded
- Working tree: clean

GitHub Pages may take a minute or two to deploy before mobile testing.

**Developer:** mobile layout is good!

**Agent:** Mobile layout is now recorded as passed.

The only remaining product testing is the five planned test bakes: thin and crispy, control, dense and chewy, partial oil replacement, and full oil replacement.

The verification note in `plan.md` is currently an uncommitted documentation change.

**Developer:** can you help me come up with a user testing plan? Ideally I would want the users to help me with test bakes since I'm only one person

**Agent:** Yes. A distributed test-bake study would give you more evidence than baking every variation yourself, as long as participants follow a consistent procedure.

Before I draft the plan:

1. About how many participants can you recruit?
2. Will testing happen together in one kitchen, or remotely in participants’ homes?
3. Can participants supply ingredients themselves, and are there allergies or dietary restrictions we need to exclude or accommodate?

**Developer:** 1. 2-3, 2. remotely, 3. I think they can and as far as I'm aware there are no allergies or dietary restrictions

**Agent:** Proposed testing-plan spec:

- Goal: validate whether Half Baked’s generated recipes, instructions, and qualitative predictions match real baking results.
- Participants: 2–3 remote home bakers using their own kitchens and ingredients.
- Scope: control, thin/crispy, dense/chewy, partial-oil, and full-oil recipes.
- Method: assign each participant the control plus one or two variants, using reduced yields to limit cost and waste.
- Consistency: participants record ingredient brands, weights, oven settings, pan type, portion weight, bake time, and deviations.
- Evidence: photos, measurements, dough-handling notes, texture ratings, and instruction clarity.
- Safety: confirm allergies again before assignments; participants should not taste anything they consider underbaked or unsafe.
- Done: every variant has at least one comparison against a control, observations are documented separately from interpretation, and findings lead to confirmed predictions or revisions.

Can each participant reasonably make two or three small batches, including a control batch for comparison?

**Developer:** we already know the control, thin and crispy, and dense and chewy recipes will work because we pulled them directly from food blogs and Nestle Toll House. I think instead of testing those, the testers should move the slider a little bit and see if the prediction was correct. Testers should be able to use either volume or weight since they might not all have a kitchen scale. What are the before and after photos for? Keep in mind that our testers might not have time to test a bunch of different recipes.

**Agent:** That makes sense. The study should test Half Baked’s transformations, not re-prove the source recipes.

The photos were intended to document dough consistency and measured spread. A before photo adds little value; one optional side-by-side finished-cookie photo is enough.

A small control batch is still useful because ovens, pans, methods, and brands vary. Revised lean plan:

- Each participant performs one testing session.
- They make two small batches: control and one experiment, about 4–6 cookies each.
- They may use grams or volume.
- Both batches use the same conditions.
- Tester 1 moves slightly toward thin/crispy.
- Tester 2 moves slightly toward dense/chewy.
- Tester 3, if available, tests partial oil.
- Full oil can be optional.
- Participants answer a short questionnaire.
- Evidence is brief notes, ratings, and one optional finished-cookie photo.

I recommend partial oil for the third assignment because it is less directly supported by published evidence.

**Developer:** okay sounds good

**Agent:** Provided a lean remote user-testing plan covering purpose, participants, three assignments, consistent conditions, a short response form, optional photo guidance, evidence retention, and success criteria.

**Developer:** can you create an MD file with this plan and instructions for each tester?

**Agent:** Created `user-testing-plan.md`.

It includes:

- Study purpose and scope
- Consistency and safety requirements
- Separate instructions for all three testers
- Weight-or-volume flexibility
- Participant response form
- Optional photo guidance
- Developer results template
- Success criteria

The file is currently uncommitted, along with the latest mobile-verification note in `plan.md`.

**Developer:** okay looks good. save transcript, commit, push, and update gitlog
