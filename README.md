# EEG Method Planner v0.8.0

Browser-based, evidence-linked method planning for architectural EEG research. Open index.html offline or visit https://bahadircertel.github.io/EEG-method-planner/ . English is the default; Turkish is available. No account, API key, Python or server is needed to use the app.

The application separates descriptive report frequencies, nominal technical checks and unresolved research decisions. It does not record or analyze EEG, train a classifier, select an optimal device or calculate a required sample size.

## Evidence and version boundaries

The immutable v0.3.0 archive contains 370 mapped reports. Active annotations v0.3.1 apply four explicit report-label corrections; common fields and report membership are unchanged. Its 494-record bibliographic catalogue is distinct from two auxiliary software documents (496 source objects). The 21 archived nominal profiles are illustrative; verify current montage, license, format and pilot performance. Detailed method annotations remain provisional. Eleven AI-assisted source checks cover selected clauses in twenty of 46 catalogue entries, not independent expert validation.

## Core planning behavior

- The selected nominal model check is retained in the plan and export even outside the chosen literature family.
- Mixed experimental designs receive a reminder about within-participant dependence, between-group factors and interactions.
- Four developer-defined examples return 85 / 18 / 0 / 17 reports. The 85-report category combines light, color, window and openness.
- Four positive-code comparisons return 85→4, 18→3, 250→3 and 148→6. Base and filtered queries can be loaded separately; absent coding is not non-use.
- JSON schema eeg-method-plan/0.5 adds selectedDeviceCheck while preserving application/data versions and active rule identifiers.

## Reproduce and inspect

Source modules are in src; data and translations in data. With Python 3, run `python apply_corrections.py`, then `python rebuild.py`; both transformations are deterministic. For an anonymous HTML copy use `python rebuild.py --anonymous --output review/index.html`. The submission package supplies the anonymous copy alongside supplements. Node checks are listed in package.json. Browser checks use Playwright and a local Chrome installation; set EEG_CHROME_PATH when needed. Historical extraction replay is documented in extraction/README.md. The accompanying manuscript package supplies S1 rules, S2 scenarios, S3 checks, S4 extraction S5 a unified Excel workbook, and S6 four primary-source traces with snapshot reconciliation.

840 developer engine/acceptance checks, 41 browser workflows and eight language checks passed. Nine deliberately introduced faults were detected. These do not establish independent content accuracy, device performance, user understanding or improved decisions.

## Citation and reuse

Developers: Yavuz Bahadır Certel (0000-0001-6800-4719), Hacer Mutlu Danacı (0000-0002-7325-6168). See CITATION.cff. Original code is MIT; authors-owned original data, annotations and documentation are CC BY 4.0. Third-party content is excluded. No Zenodo DOI has been registered.

Version 0.8.0 adds primary-source/note/code/query traces, a 31-entry common-code guide and explicit source-snapshot records. Q1 now returns four FAA mentions and self-report positive coverage is 85/370. Three false positive labels were removed and one reported ratio-family label added. These targeted AI-assisted corrections do not estimate corpus-wide accuracy. The public and anonymous editions preserve selection semantics; the latter omits author attribution and the public entry point.
