# Evaluation profile inputs

Written 8 November 2026, before any profile was run through the tool. Expected outcomes are from `Practicum_Draft.md` Table 2, approved on 8 November 2026. Once approved, nothing in this file changes after the runs (toolprompt.md Section 7).

## Answering rule

Every profile answers all 21 questions. Each answer comes from the first tier that applies:

1. **Stated.** The profile description says it directly (for example "single-location" gives MC3 = 1).
2. **Source trait.** A source cited in the draft describes this kind of operator, for example small restaurants. The answer uses that trait, with its citation. Traits describe the restaurant, never the expected outcome, and they are applied to every profile of that kind, not just one.
3. **Neutral.** Anything else gets the middle option: 3 on 1 to 5 items, the middle band on count items, and "Not sure" on Yes / No / Not sure items.

Two traits are used under tier 2, both as stated in the draft:

- **T1, small single-site operators have limited resources and in-house expertise.** Smaller restaurants rarely employ dedicated IT administrators (Alt, 2021, p. 70). Lack of resources and knowledge are among the main obstacles they report (Weerasinghe & Nirere, 2022, pp. 25–26). This gives 2 (disagree) on MC1, MC2, MC4 and SR3, the items about time, budget, slack and training capacity. It is applied to Profiles A and D.
- **T2, multi-site chains have greater size and management capacity.** From Bhatti (2017, pp. 374–375), as cited for Profile B in Table 2. This gives 4 (agree) on MC1, MC2 and MC4. It is applied to Profile B.

Current setup (CS1): a profile is taken as running mostly separate systems unless its description says otherwise. The profile set marks out Profile C as the one partway through consolidation, so the others are read as not consolidated.

Disclosure: the decision logic is fixed and known (toolprompt.md Section 6), so some outputs can be anticipated from these answers before running them. In particular, Profile B's description gives no information on integration need, so it gets neutral answers there. No answer was changed to steer any profile towards its expected outcome.

## Match criteria (fixed before running)

| Profile | Counts as a match | Otherwise |
|---|---|---|
| A | "Partial consolidation, introduced in stages", with lock-in safeguards shown | Mismatch |
| B | "Full consolidation" or "Extend to full consolidation" | Mismatch |
| C | "Keep your current setup". "Extend to full consolidation" also matches, but only if platform fit is not Low and both LI1 and LI2 are Yes (exit terms secured) | Mismatch |
| D | "Retain separate cloud services" | Mismatch |

## Profile A: single-location independent; no dedicated IT staff; several separate cloud services

| Item | Answer (score) | Tier | Justification |
|---|---|---|---|
| CS1 | Mostly separate systems | 1 | "Several separate cloud services" |
| IN1 | 4 systems (3) | 1, 3 | "Several" means more than two; the exact number is not stated, so the middle band |
| IN2 | Monthly (3) | 3 | Not stated |
| IN3 | 1–3 hours (3) | 3 | Not stated |
| PF1 | Neither (3) | 3 | Not stated |
| PF2 | Neither (3) | 3 | Not stated |
| MC1 | Disagree (2) | 2, T1 | No dedicated IT staff, so the owner leads any change alongside running the business |
| MC2 | Disagree (2) | 2, T1 | Limited resources |
| MC3 | 1 (1) | 1 | "Single-location" |
| MC4 | Disagree (2) | 2, T1 | Limited resources leave little slack to absorb disruption |
| SR1 | Neither (3) | 3 | Not stated; T1 concerns the business's resources, not staff confidence |
| SR2 | Neither (3) | 3 | Not stated |
| SR3 | Disagree (2) | 2, T1 | Limited resources and knowledge, no IT staff to run training |
| EP1 | Neither (3) | 3 | Not stated |
| EP2 | Neither (3) | 3 | Not stated |
| GE1 | 3 (3) | 3 | Not stated which of its systems handle personal or payment data |
| GE2 | Not sure | 3 | Not stated |
| GE3 | Not sure | 3 | Not stated |
| LI1 | Not sure | 3 | Not stated; also consistent with low awareness of lock-in (Opara-Martins et al., 2016, p. 11) |
| LI2 | Not sure | 3 | As LI1 |
| LI3 | Moderately (3) | 3 | Not stated |

## Profile B: chain of three to five locations

| Item | Answer (score) | Tier | Justification |
|---|---|---|---|
| CS1 | Mostly separate systems | Rule | Not described as partway through consolidation |
| IN1 | 4 systems (3) | 3 | Not stated |
| IN2 | Monthly (3) | 3 | Not stated |
| IN3 | 1–3 hours (3) | 3 | Not stated |
| PF1 | Neither (3) | 3 | Not stated |
| PF2 | Neither (3) | 3 | Not stated |
| MC1 | Agree (4) | 2, T2 | Greater management capacity |
| MC2 | Agree (4) | 2, T2 | Greater size and resources |
| MC3 | 3–5 (3) | 1 | "Three to five locations" |
| MC4 | Agree (4) | 2, T2 | Greater size gives more slack: other sites can keep trading during a staged changeover |
| SR1 | Neither (3) | 3 | Not stated |
| SR2 | Neither (3) | 3 | Not stated |
| SR3 | Neither (3) | 3 | Not stated |
| EP1 | Neither (3) | 3 | Not stated |
| EP2 | Neither (3) | 3 | Not stated |
| GE1 | 3 (3) | 3 | Not stated |
| GE2 | Not sure | 3 | Not stated |
| GE3 | Not sure | 3 | Not stated |
| LI1 | Not sure | 3 | Not stated |
| LI2 | Not sure | 3 | Not stated |
| LI3 | Moderately (3) | 3 | Not stated |

## Profile C: partway through consolidation; integrated PoS plus separate back-office system

| Item | Answer (score) | Tier | Justification |
|---|---|---|---|
| CS1 | Integrated core plus some separate tools | 1 | "Integrated PoS plus separate back-office system" |
| IN1 | 1–2 (1) | 1 | Two systems: the integrated PoS and one back-office system |
| IN2 | Monthly (3) | 3 | Not stated |
| IN3 | 1–3 hours (3) | 3 | Not stated |
| PF1 | Neither (3) | 3 | Not stated |
| PF2 | Neither (3) | 3 | Not stated |
| MC1 | Neither (3) | 3 | Not stated; size not given, so neither T1 nor T2 applies |
| MC2 | Neither (3) | 3 | As MC1 |
| MC3 | 3–5 (3) | 3 | Number of locations not stated, so the middle band |
| MC4 | Neither (3) | 3 | As MC1 |
| SR1 | Neither (3) | 3 | Not stated |
| SR2 | Neither (3) | 3 | Not stated |
| SR3 | Neither (3) | 3 | Not stated |
| EP1 | Neither (3) | 3 | Not stated |
| EP2 | Neither (3) | 3 | Not stated |
| GE1 | 2 (2) | 1 | Only two systems exist. The PoS handles card payments; whether the back-office system holds personal data is not stated, so the higher of the two possible answers, to avoid understating exposure |
| GE2 | Not sure | 3 | Not stated |
| GE3 | Not sure | 3 | Not stated |
| LI1 | Not sure | 3 | Not stated |
| LI2 | Not sure | 3 | Not stated |
| LI3 | Moderately (3) | 3 | Not stated |

## Profile D: single-site café running only a PoS and one other cloud tool

| Item | Answer (score) | Tier | Justification |
|---|---|---|---|
| CS1 | Mostly separate systems | 1 | A PoS and one other separate cloud tool |
| IN1 | 1–2 (1) | 1 | Two systems |
| IN2 | Monthly (3) | 3 | Not stated |
| IN3 | 1–3 hours (3) | 3 | Not stated |
| PF1 | Neither (3) | 3 | Not stated |
| PF2 | Neither (3) | 3 | Not stated |
| MC1 | Disagree (2) | 2, T1 | Small single-site operator; same trait as Profile A |
| MC2 | Disagree (2) | 2, T1 | Limited resources |
| MC3 | 1 (1) | 1 | "Single-site" |
| MC4 | Disagree (2) | 2, T1 | Limited resources leave little slack |
| SR1 | Neither (3) | 3 | Not stated |
| SR2 | Neither (3) | 3 | Not stated |
| SR3 | Disagree (2) | 2, T1 | Limited resources and knowledge |
| EP1 | Neither (3) | 3 | Not stated |
| EP2 | Neither (3) | 3 | Not stated |
| GE1 | 2 (2) | 1 | As Profile C: two systems, the PoS handles card payments, the other tool's data not stated |
| GE2 | Not sure | 3 | Not stated |
| GE3 | Not sure | 3 | Not stated |
| LI1 | Not sure | 3 | Not stated |
| LI2 | Not sure | 3 | Not stated |
| LI3 | Moderately (3) | 3 | Not stated |
