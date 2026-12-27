# EEG Method Planner

Version **0.6.0**, 23 December 2026.

Application: https://bahadircertel.github.io/EEG-method-planner/

A browser-based architectural EEG method-planning prototype with six revisitable steps. The canonical common-method map contains 370 reports, 21 nominal device profiles and a 494-record bibliographic catalogue. Two auxiliary EEGLAB/MNE documents bring the source-object map to 496. Bibliographic sources, report-query denominators and technical documents are separate units. English is the default; Turkish is available. Open index.html offline or use the public page.

## New in 0.6.0

- Eleven AI-assisted source-passage checks attach selected critical clauses to twenty entries in the 45-entry catalogue. Inspect locations, checked clauses, conditions and status in the catalogue. Other clauses retain their source/synthesis limits.
- Export schema 0.4 records active conditional and general policies, separates application/data versions and omits the old archive's deployment flag. Offline execution does not infer current host status.
- Raw data is distinguished from feature summaries, with epoched time series and phase-preserving spectral coefficients explicitly described. ERP baseline/correction remains a justified decision, not a universal requirement.
- 56 additional synthetic, target/data and export checks passed. All nine deliberately introduced faults were detected. These bounded developer checks do not establish scientific content accuracy or user utility.
- The historical extraction is reproducible from four CSV inputs in extraction/. Its JSON output was byte-identical to the archived file. This does not independently validate provisional annotations.

## Evaluation and boundaries

All 806 engine/acceptance checks passed (750 inherited plus 56 new), together with 33 browser workflows and eight language checks over 46 states. See VALIDATION.md and validation/. Three developer-defined examples retain 85, 18 and zero report matches. No participants, independent expert agreement, real device interoperability or improved research decisions were measured.

Models remain grouped by nominal target-pair status and alphabetic name. Family usage counts do not affect order; an explicitly selected profile is shown separately. Positive-code coverage is visible. Frequencies are descriptive report counts, and absence of a code is not non-use. The frozen report bundle is unchanged.

## Reproduce and reuse

Run `python rebuild.py` to reproduce index.html from src/ and data/. Run `npm test` for engine checks. Browser checks need the pinned Playwright package and a browser (optionally set EEG_CHROME_PATH). Run `python extraction/replay_extract.py` for the historical transformation.

Original code is MIT; authors-owned original data, annotations and documentation are CC BY 4.0. Third-party content is excluded from these grants. See LICENSING.md. Creators, in order: Yavuz Bahadır Certel (0000-0001-6800-4719); Hacer Mutlu Danacı (0000-0002-7325-6168). DOI registration remains pending.
