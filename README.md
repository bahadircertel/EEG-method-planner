# EEG Method Planner

Version **0.5.0** — 22 December 2026

Working application: https://bahadircertel.github.io/EEG-method-planner/

A browser-based architectural EEG planning prototype with six revisitable steps, a 370-report common-method mapping, 21 nominal device profiles and a 494-record source catalogue. English is the default; Turkish is available without clearing the plan. The single HTML file runs offline. External publication links require internet access.

## What is new

- Models are grouped by target-pair check and alphabetized within each group. Family report frequency does not determine order. These checks do not score overall device suitability.
- A user-selected profile is labeled separately, including when its nominal target pair is absent.
- **Rule catalogue** opens 45 documented rule families, target specifications and software policies with triggers, effects, grounds and limits; the catalogue can be downloaded as JSON.
- **Three planning examples** loads developer-defined S1/S2/S3 plans with explicit boundaries. Loading replaces current choices.
- Positive-code coverage is shown for software, features, output roles and self-report. Missing codes do not establish non-use.
- Plan exports include catalogue version and applied rule identifiers while retaining canonical choices and matched report IDs.

## Evidence and evaluation

The original report-data bundle is unchanged. A single researcher checked the companion review’s common fields; detailed archived codes remain provisional. Source identifiers and article-level links are inspectable. Exact supporting passages have not been newly audited for every rule. General design synthesis and author-defined software policies are labeled explicitly.

All **750 engine/acceptance checks** passed: 710 existing regressions, 10 revision checks and 30 criteria across three developer-defined scenarios. In addition, 27 browser-workflow checks and eight language checks passed; 46 interface states were inspected. These are technical/developer evaluations, not expert agreement, hardware validation, participant results or improved decision quality. See `VALIDATION.md`.

## Source and reuse

Run `python rebuild.py` to rebuild the single HTML file. Node tests require no dependency for engine checks; browser checks use the pinned Playwright package. See `USAGE.md`, `DATA_PROVENANCE.md` and `LICENSING.md`.

Original code is MIT. Authors-owned original data, annotations and documentation are CC BY 4.0; third-party source content is excluded from these grants. Creators, in order: Yavuz Bahadır Certel (0000-0001-6800-4719), Hacer Mutlu Danacı (0000-0002-7325-6168). DOI registration for an archived software release remains pending.
