# Evaluation results

## 1. Inputs frozen before any run

| | |
|---|---|
| File | `evaluation/profile_inputs.md` |
| Approved by the student | 8 November 2026 |
| Last modified | 2026-11-08 19:49:04 GMT |
| Frozen at | 2026-11-08 20:07:01 GMT |
| SHA-256 | `cc4f315ba3e7eedfeac6a110969e274e94a597da944636eb5d703c94e89d85a8` |

To check the inputs were not changed afterwards, run `shasum -a 256 evaluation/profile_inputs.md` and compare it with the value above.

No profile had been run through the tool when this checksum was taken.

## 2. Runs

| | |
|---|---|
| Run at | 2026-11-08 20:07 GMT |
| How | `node scripts/run_profiles.js`. It reads the answers directly from `profile_inputs.md`, so nothing is retyped. It fills the real page (`index.html`) in headless Chrome, light mode, 900 px wide, and saves the results screen as PDF (A4, print layout) and full-page PNG. It also checks that the page's recommendation equals the logic module's |
| Saved | Now in `evaluation/v1-vanilla/`: `profile_A.pdf` … `profile_D.pdf`, `profile_A.png` … `profile_D.png`, `run_output.json` (answers, levels, rules and safeguards for each profile). Moved there on 22 November 2026 when the interface was rebuilt; see Section 7 |
| Checksum after the runs | `cc4f315ba3e7eedfeac6a110969e274e94a597da944636eb5d703c94e89d85a8` (unchanged) |

The runner adds one caption line naming the profile above the recommendation, so each saved result can be identified. Nothing else on the page is changed.

**Run history, in full.** The first run rendered all four profiles and then crashed while deleting Chrome's temporary profile folder, before writing `run_output.json`. The fix was in the runner's clean-up only: it now waits for Chrome to exit. The inputs, the logic and the thresholds were not touched, and the second run is the one recorded here.

## 3. Outputs

| Profile | IN | PF | MC | SR | EP | GE | LI (LI3; LI1 / LI2) | Tool output | Expected (Table 2) | Match |
|---|---|---|---|---|---|---|---|---|---|---|
| A | Medium (3.0) | Medium (3.0) | Low (1.75) | Medium (2.67) | Medium (3.0) | Medium (3) | Medium (3); Not sure / Not sure | Partial consolidation, introduced in stages | Partial consolidation in stages, with strong lock-in safeguards | **Yes** |
| B | Medium (3.0) | Medium (3.0) | High (3.75) | Medium (3.0) | Medium (3.0) | Medium (3) | Medium (3); Not sure / Not sure | Partial consolidation, introduced in stages | Full consolidation with safeguards | **No** |
| C | Low (2.33) | Medium (3.0) | Medium (3.0) | Medium (3.0) | Medium (3.0) | Low (2) | Medium (3); Not sure / Not sure | Keep your current setup | Keep partial consolidation; extend only if platform fit is strong and exit terms are secured | **Yes** |
| D | Low (2.33) | Medium (3.0) | Low (1.75) | Medium (2.67) | Medium (3.0) | Low (2) | Medium (3); Not sure / Not sure | Retain separate cloud services | Retain separate cloud services | **Yes** |

Rules that fired:

- **A:** integration need Medium → partial at most; separate systems today → the result stands. EP shown as context.
- **B:** integration need Medium → partial at most; separate systems today → the result stands. EP shown as context.
- **C:** integration need Low → the starting point is retain; integrated core today and no support for going further → keep current setup. EP shown as context.
- **D:** integration need Low → retain; separate systems today → the result stands. EP shown as context.

No step-back fired: every profile answered "Not sure" on LI1 and LI2, never "No". Every consolidating result (A, B, C) therefore carries both lock-in safeguards flagged "verify before signing" (A, B) or "check your current contract" (C). Every profile has both governance safeguards flagged as actions, because GE2 and GE3 were "Not sure".

## 4. Findings

Matches 3 of 4. A mismatch is a finding, not a failure (toolprompt.md Section 7).

1. **Profile B did not match.** The tool gave partial consolidation where the literature expected full consolidation. The cause is integration need. B's description says nothing about how many systems it runs or how much re-entry they cause, so it received neutral answers, which give Medium, and Medium caps the result at partial whatever the other dimensions say. B's expected outcome rests on size and management capacity (Bhatti, 2017, pp. 374–375) and on reduced governance work (GDPR, 2016, Art. 28; PCI Security Standards Council, 2024, pp. 315–321). The tool treats those as factors that decide extent and add safeguards, not as reasons to consolidate. Its High management capacity therefore had no effect. The mismatch reflects a design choice, integration need as the main driver (report Section 4.3), together with a profile that does not describe integration need, rather than a fault in the code. It suggests either that the profile is too thinly described to test the full-consolidation branch, or that the expectation for chains assumes an integration need that neither the profile nor its sources state.
2. **Profile A matched, but not for the reason the expectation gives.** The expected outcome cites A's limited resources and expertise (Alt, 2021, p. 70; Weerasinghe & Nirere, 2022, p. 26). In the tool, A's Low management capacity made no difference: Medium integration need had already capped the result at partial. The staging advice comes with every partial result, so A gets "in stages" regardless. The lock-in safeguards are attached and both flagged "verify before signing", which fits the "strong lock-in safeguards" in the expectation.
3. **Profile C matched through low integration need, not through platform fit or exit terms.** With only two systems, C's integration need was Low, so the tool never reached the question of whether fit is strong enough to extend. Its "keep current setup" result comes from the new current-setup step, which was added after the expected outcomes were recorded, though before any run (DESIGN_NOTES.md). C's exit terms were "Not sure", so even with High integration need it would not have met the "extend" match criterion.
4. **Profile D matched as expected.** Two systems gave Low integration need and a retain result. Its Low management capacity had no effect.
5. **Untested branches.** None of the four profiles reached High integration need, so the full-consolidation branch, the weak-dimension branch and the step-back rule were exercised only by the unit tests (synthetic inputs), not by the profile walkthroughs. This is worth stating as a limitation alongside the circularity point in report Section 5.4.

## 5. What would have changed the B result (not part of the evaluation)

This is reasoning about the fixed logic, not a rerun, and nothing was changed because of it. B would have received full consolidation if its integration need had been High (a mean above 3.5, for example 4, 4 and 3 on IN1 to IN3), since none of its PF, MC or SR levels is Low and it gave no "No" on LI1 or LI2. Any such answers would need to come from a fuller profile description, not from the expected outcome.

## 6. Bugs found

None. The code matched toolprompt.md Section 6, as agreed in the build session, in every run.

## 7. Rerun after the interface rebuild (22 November 2026)

The interface was rebuilt with React and IBM's Carbon Design System (see DESIGN_NOTES.md, Section 5). The questions, the decision logic (`js/questions.js`, `js/logic.js`), the thresholds and the profile inputs were not changed. The same frozen inputs were run again so that the saved screenshots show the interface being submitted.

| | |
|---|---|
| Run at | 2026-11-22 15:57 GMT |
| How | `npm run build && npm run evaluate`. The runner reads the answers from `profile_inputs.md`, opens the built single file (`dist/index.html`) straight from disk in headless Chrome, light mode, 1280 px wide, steps through all eight questionnaire steps, and saves the results screen as PDF (A4, print layout) and full-page PNG |
| Saved | `evaluation/profile_A.pdf` … `profile_D.pdf`, `profile_A.png` … `profile_D.png`, `run_output.json` |
| Checksum of the inputs | `cc4f315ba3e7eedfeac6a110969e274e94a597da944636eb5d703c94e89d85a8` (unchanged) |
| Result | Answers, outcomes, dimension levels, rule text and number of safeguards are identical to the first run for all four profiles, checked by comparing the two `run_output.json` files |

Run history: the first rerun saved its full-page screenshots at 900 px wide on a 1280 px page, leaving a blank strip. Only the screenshot width in the runner was fixed, and the profiles were run once more. The outcomes did not change between these runs.

The findings in Section 4 stand unchanged.
