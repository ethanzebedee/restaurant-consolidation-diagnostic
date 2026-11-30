# Design notes

How the built diagnostic tool differs from `Practicum_Draft.md` Section 4 and `toolprompt.md`, and the edits the draft needs so the report matches the tool. Decisions were agreed in the build session on 8 November 2026.

## 1. Changes the draft needs

### Section 4.1 (Overview and design rationale)

- **Question count.** Current: "a web-based questionnaire of two to four questions per dimension across seven dimensions". Proposed: "a web-based questionnaire of two to four questions per dimension across seven dimensions, plus one question on how the operator's systems are set up today".
- **Outcomes.** Current: "The three options are retaining separate cloud services, consolidating partially around an integrated core while keeping specialist tools, or moving fully onto an integrated cloud platform." Proposed: "The three options are retaining separate cloud services, consolidating partially around an integrated core while keeping specialist tools, or moving fully onto an integrated cloud platform. For an operator that has already consolidated, the tool can also recommend keeping its current setup."

### Section 4.3 (From readiness profile to recommendation)

- **"Strong" becomes "not weak".** The logic gives full consolidation when none of platform fit, management capacity and staff readiness is Low, so Medium is enough. Current: "Strong platform fit, management capacity and staff readiness support full consolidation, while weakness in any of them points towards partial consolidation introduced in stages". Proposed: "Where none of platform fit, management capacity and staff readiness is weak, the tool supports full consolidation; weakness in any of them points towards partial consolidation".
- **Staging applies to every partial result.** There is one "Partial consolidation, introduced in stages" outcome, whether it comes from moderate integration need or from high need with a weak dimension. Proposed addition after the sentence above: "Every partial recommendation is introduced in stages, mirroring the practice of migrating less critical services first (Opara-Martins et al., 2016, p. 14)." The existing citation then moves to this sentence.
- **New current-setup step.** Proposed new sentences before "Each recommendation lists the dimensions...": "Finally, the tool compares this result with the operator's current setup. An operator that already runs an integrated core is advised to extend it only where the result supports full consolidation; otherwise, and for an operator already on one platform, the tool recommends keeping the current setup, since undoing consolidation brings its own switching costs (Opara-Martins et al., 2016, pp. 11, 16)."
- **Thresholds (optional).** The draft does not state the thresholds. If you want them in the report: "Each dimension's level is the mean of its 1 to 5 items: Low below 2.5, Medium from 2.5 to 3.5 and High above 3.5."

Approximate effect: about +90 words in Section 4.

### Section 4.4 (Governance and neutrality of the tool)

- Optional, about +20 words: "The prototype is a static web page that makes no network requests, which its content security policy enforces, and stores nothing in the browser."

### Section 3.3 (Evaluation)

- **How the inputs were fixed.** The project has no version control, so the brief's "commit the inputs first" step is replaced. Proposed addition: "We translated each profile into a complete set of answers using a fixed rule for details the profile did not state, and recorded these answers, with a checksum and timestamp, before running any profile."
- **Answering rule.** Worth one sentence: answers stated in the profile description were used directly, operator traits named in the cited sources were used with citations, and anything else got a neutral answer (the middle option, or "Not sure").

Approximate effect: about +60 words.

### Section 4.5 (Evaluation) and Table 2

- Profile C's tool output will appear as "Keep your current setup" (or "Extend to full consolidation"), so the Tool output column should use the tool's own labels.
- The match criteria used are written in `evaluation/profile_inputs.md`. Mention them in the results paragraph, particularly for C ("extend" counts as a match only if platform fit is not Low and both exit safeguards were answered Yes).

### Section 4.5 results (filled from `evaluation/results.md`, runs of 8 November 2026)

Table 2, Tool output and Match columns:

| Profile | Tool output | Match |
|---|---|---|
| A | Partial consolidation, introduced in stages | Yes |
| B | Partial consolidation, introduced in stages | No |
| C | Keep your current setup | Yes |
| D | Retain separate cloud services | Yes |

Replacement for the `[TO COMPLETE]` paragraph (about 110 words):

"The tool's outputs matched the expected outcome for three of the four profiles. Profiles C and D both scored low on integration need, because each runs only two systems; the tool advised C to keep its existing partial setup and D to retain separate services. Profile A received partial consolidation in stages, as expected, though because of its moderate integration need rather than its limited management capacity. Profile B did not match. Its description gives no information on integration need, so it received neutral answers, and moderate integration need capped the recommendation at partial consolidation. Size and management capacity, on which the expectation for B rested, determine only the extent of consolidation in the tool."

### Section 5.4 (Strengths and limitations)

- **Replacement for the `[TO COMPLETE]` sentence (about 55 words):** "The walkthroughs add two further limitations. No profile reached high integration need, so the full-consolidation branch and the step-back rule were tested only with synthetic inputs; and the mismatch for Profile B shows that profiles described in a single line leave much of the outcome to neutral default answers."

- **New limitation, honestly stated.** "The keep-current-setup outcome was added after the expected outcomes were recorded, though before any profile was run, and it corresponds to Profile C's expected outcome." About +35 words.
- **Neutral defaults.** Where a profile did not state a detail, the tool received a neutral answer. Any mismatch caused by that (Profile B is the likely case) is a limitation of how thinly the profiles are described, as well as a finding.

### Section 6 (Conclusion)

- **Replacement for the `[TO COMPLETE]` sentence:** "Three of the four evaluation profiles produced the outcome the literature predicted; the exception, a small chain, showed that the tool needs evidence of integration need, not size alone, before it recommends full consolidation."

- Current: "a recommendation to retain separate services, consolidate partially in stages, or consolidate fully". Proposed: "a recommendation to retain separate services, consolidate partially in stages, consolidate fully, or, for an operator that has already consolidated, keep its current setup".

### Drafting notes (bottom of the draft)

- Note 9: mark "The seven dimensions and the decision logic" as resolved, pointing to this file. Mark "The expected outcomes in Table 2" as approved on 8 November.
- Note 10: the exact thresholds are now in the tool (`js/logic.js`) as well as `toolprompt.md`.

## 2. Implementation choices not covered by Section 4

These follow the brief or fill small gaps. They probably need no report text, but they are listed so nothing is hidden.

| Choice | Why |
|---|---|
| Five outcome labels: Retain separate cloud services; Partial consolidation, introduced in stages; Full consolidation; Extend to full consolidation; Keep your current setup | "Extend" is Full for an operator that already has an integrated core |
| Governance safeguards (GE2, GE3) are shown for every outcome, including Retain | Data-processing agreements and payment-provider checks apply to every supplier whether or not the operator consolidates. Lock-in safeguards still attach only to consolidating outcomes, as in the brief |
| For a kept or extended setup, "Not sure" on LI1 or LI2 reads "check your current contract" rather than "verify before signing" | The operator already has a contract |
| GE1 and LI3 set the levels shown for governance and lock-in but never change the recommendation | As specified in toolprompt.md Section 6 |
| The examples in IN1, IN2, MC4, EP1, EP2 and LI1 appear as hint text under the question | Readability; the wording is otherwise as drafted |
| The results screen states the thresholds and that they are design judgements, not tested values | Transparency, and it matches the limitation in Section 5.4 |
| A references list sits at the end of the results, and notes that Rogers (1995) is cited through Oliveira and Martins (2011) | Results must show sources; full references make the PDF self-contained |
| A content security policy blocks all network requests | Enforces the no-data-retention constraint rather than relying on the code alone |

## 3. Still open

- **GitHub Pages.** The repository is at https://github.com/ethanzebedee/restaurant-consolidation-diagnostic. Pages still needs to be switched on to serve `dist/index.html`. The tool also works when opened directly from disk, so the walkthrough PDFs do not depend on it.
- **Profile inputs.** Approved and frozen on 8 November 2026 (SHA-256 and time in `evaluation/results.md`), then run. Emailing `profile_inputs.md` to yourself or Grace still adds an independent timestamp.
- **Draft word count.** The edits above add roughly 400 words in total (Sections 3.3, 4.1, 4.3, 4.5, 5.4 and 6). The draft was at about 5,247 of 6,000 when these were written; v0.18 is at about 5,970 including the title and contents pages, so trim before submission, starting with the optional ones (thresholds in 4.3, the CSP line in 4.4).

## 4. Testing

`node --test tests/*.test.js` (Node 20 or later, no dependencies) runs 27 unit tests on synthetic inputs. They cover IN Low, Medium and High; each of PF, MC and SR Low with IN High; the step-back rule from Full and from Partial; Retain staying Retain; the "Not sure" flags; EP, GE1 and LI3 having no effect; and every current-setup branch. Line coverage is 98.9% on `logic.js`; the uncovered lines are the browser-only loader.

## 5. Interface rebuild with IBM Carbon (22 November 2026)

The first interface was plain HTML, CSS and JavaScript. It was replaced because its look was too close to generic AI-generated pages. The decision logic, the questions, the thresholds and the evaluation inputs did not change; `js/questions.js` and `js/logic.js` are the same files, and the unit tests run against them as before.

**What changed for the user**

- **Stepped questionnaire.** Eight steps (current setup, then one step per dimension) instead of one long page. On wide screens a step list on the left shows progress and lets the user go back to any step they have reached. Each step must be complete before moving on, and unanswered questions are flagged with an error message and focus moves to the first one.
- **Level scale.** Each dimension shows its position on the 1 to 5 scale against the Low, Medium and High bands, instead of a filled bar.
- **Typography.** IBM Plex Sans for text and IBM Plex Serif for headings, bundled into the page.
- **Light and dark.** Follows the system setting using Carbon's White and Gray 100 themes. Printing always uses the light theme.
- **Credit.** The footer says the interface is built with the Carbon Design System by IBM under the Apache License 2.0, and that the tool is not affiliated with or endorsed by IBM. This is a credit for the interface library, not a software provider in the sense of the no-vendor-names rule, and it does not appear in any question or result.

**How it is built**

| Item | Detail |
|---|---|
| Stack | React 18, `@carbon/react`, Vite, Sass |
| Output | `npm run build` produces one self-contained file, `dist/index.html` (about 890 KB), with the script, styles and fonts inlined by `vite-plugin-singlefile`. It opens straight from disk and can be published to GitHub Pages as it is |
| No network calls | `scripts/add_csp.mjs` adds a Content-Security-Policy after the build that allows only the page's own inlined script and styles (by SHA-256 hash) and fonts from `data:` URLs, and blocks every request (`connect-src 'none'`). Checked in the browser: zero resource requests, nothing in local storage, session storage or cookies |
| Styles | Only the Carbon component styles the page uses are included, which halved the file size |
| Install-time telemetry | Carbon packages include an IBM telemetry script that runs at install time. npm's script allowlist blocked it, so it never ran; nothing of it is in the built page |
| Old interface | Kept in `legacy/` for reference. It still works by opening `legacy/index.html` |
| Source | `src/` (`App.jsx`, `Questionnaire.jsx`, `Results.jsx`, `domain.js`, `styles.scss`) |

**Effect on the evaluation.** The four profiles were rerun from the same frozen inputs on the new interface and gave identical outcomes, levels and rule text (`evaluation/results.md`, Section 7). The first run's PDFs and screenshots are kept in `evaluation/v1-vanilla/`.

**Draft change (applied in v0.18).** Section 4.1 now says: "The interface was built with IBM's open-source Carbon Design System (IBM, n.d.), chosen for its tested accessibility, and runs as a single static web page." IBM (n.d.) was added to the references. This file supersedes Section 3's GitHub Pages note: publish `dist/index.html` rather than the project root.
