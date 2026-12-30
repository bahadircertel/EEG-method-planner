# EEG Method Planner v0.9.0

Browser-based method planning for architectural EEG research. Open index.html offline or visit https://bahadircertel.github.io/EEG-method-planner/ . English is the default; Turkish is available. No account or installation is required for the delivered HTML.

The tool separates descriptive report frequencies, nominal channel checks and unresolved design decisions. It does not analyze EEG, identify an optimal device or determine a required sample size.

## Evidence and audit boundaries

The immutable v0.3.0 archive preserves 370 mapped reports. Versioned v0.3.1 corrections are followed by the active v0.3.2 audit. All 4,219 previous evidence records were screened; 670 existing flagged/sensitive witnesses were reviewed in their full archive-note context. There are 178 report-label changes across 127 reports (112 removals/qualifications and 66 additions), 72 new supporting witnesses and one primary-source correction of R02398 analyzed n to 74. The active layer contains 4,291 evidence records, 232 definitions and 3,519 retained notes. Detailed codes remain provisional: this AI-assisted archive-note audit is neither independent second coding nor a fresh primary-PDF review of every report.

Theme, presentation and activity were compared alongside ten other common fields: 370 labels and 4,810 values agree between the actual V47 source workbook and the frozen archive. The active sample correction is separately declared. Historical and current hashes are retained. The 494-record bibliographic catalogue differs from the 496 source objects, which include two software documents. The 21 nominal device profiles are illustrative; verify current montage, access, formats and pilot behavior.

## Current behavior

- Four scenarios return 85 / 18 / 0 / 17 reports.
- Four provisional-code sensitivity examples return 85→4, 18→3, 250→3 and 148→3. Missing coding does not establish method non-use.
- A selected device remains checked and exported even outside the chosen literature family. Pair-status groups use alphabetical ordering within each group; family frequency does not rank devices.
- The evidence/data guide displays all 178 changes and preserved source notes.
- Public and anonymous editions have the same query semantics. Anonymous exports omit the public entry point.

## Reproduce

With Python 3 run `python annotation_audit.py`, then `python rebuild.py`. The audit derives historical active v0.3.1 automatically from the frozen archive and explicit inputs if needed. Run `python test_annotation_audit.py` for 129 audit-layer checks. Node checks are listed in package.json. Playwright browser checks require Chrome; EEG_CHROME_PATH can specify it. For an anonymous build: `python rebuild.py --anonymous --output review/index.html`.

The immutable historical extraction is documented in extraction/README.md. Its evidence counts precede active corrections. S1–S7 in the manuscript package include rules, scenarios, technical evaluation, historical replay, a unified 37-sheet workbook, earlier source traces and the current annotation/field audit.

841 engine/acceptance checks, 129 audit-layer checks, 41 existing browser workflows, 16 edition/guide regressions, 12 current-audit browser checks and eight language checks passed. Nine deliberately introduced defects were detected. These developer checks do not establish independent annotation accuracy, user benefit or device performance. Eleven AI-assisted catalogue passage checks cover selected clauses in twenty catalogue entries.

## Citation and licenses

Developers: Yavuz Bahadır Certel (0000-0001-6800-4719), Hacer Mutlu Danacı (0000-0002-7325-6168). See CITATION.cff. Original code is MIT; author-owned original data/annotations/documentation are CC BY 4.0. Third-party content is excluded. No Zenodo DOI has been registered.
