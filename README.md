# EEG Method Planner v0.10.0

Method planning for architectural EEG research. Open index.html offline or visit https://bahadircertel.github.io/EEG-method-planner/ . English is the default; Turkish is available. No installation or account is required for the delivered HTML.

The tool separates descriptive frequencies, nominal channel checks and unresolved research decisions. It does not analyze EEG, identify an optimal device or calculate required sample size.

## V10 changes and evidence boundaries

Active data v0.3.3 reconcile all 4,291 evidence records and audit rows under one final state/type schema. Two ARCH09127 PRS witnesses now carry different-scale-expansion; all 72 added supporting witnesses carry supported_named_mention. These 74 metadata updates preserve every report object, method list and scientific decision state from v0.3.2. evidence_schema.json defines allowed types; unresolved legacy qualifications remain explicit.

The earlier corpus-note audit screened 4,219 witnesses, inspected 670 sensitive witnesses in context and recorded 178 report-label changes across 127 reports. It added 72 witnesses and one primary-source sample correction, yielding 4,291 evidence records, 232 definitions and 3,519 retained notes. This is AI-assisted source-note curation, not independent second coding or a fresh PDF review of every report. The immutable v0.3.0 archive is unchanged.

The actual V47 workbook and frozen map agree on 370 author/year labels and 4,810 values across thirteen common fields. The active R02398 sample correction to 74 is separately declared. The 494-record catalogue differs from the 496 source objects. The 21 device profiles are illustrative nominal configurations; current licensing, montage, formats and performance need verification.

## Behavior and checks

Four scenarios retain 85 / 18 / 0 / 17 reports. Sensitivity pairs remain 85→4, 18→3, 250→3 and 148→3. Missing coding does not establish method non-use. Selected-model checking is independent of family filtering; within each nominal check group models are alphabetical, not frequency-ranked.

841 engine/acceptance checks and 124 annotation-layer checks passed. The annotation total is 112 dictionary/archive checks plus twelve fresh production-path/schema contracts. Seventeen tests of an unused helper were removed, together with that helper. The twelve replacements execute the actual production entry point in a fresh temporary tree and inspect real outputs: negative/positive cases, all state/type contracts, the two PRS cases, 72 added witnesses, audit/evidence agreement, 74 logged updates, unchanged scientific decisions and byte reproduction.

69 Chrome browser checks comprise 41 workflow, 16 edition/guide and 12 audit-interface checks. Eight language checks cover 46 states. Nine specified engine faults were detected in the separate mutation exercise. These are developer technical checks, not independent scientific accuracy, user-benefit or hardware validation.

## Reproduction

With Python 3 run `python annotation_audit.py`, `python test_annotation_audit.py`, `python test_metadata_pipeline.py`, then `python rebuild.py`. The audit automatically derives its historical v0.3.1 input if missing. `npm test` runs engine checks; `npm run test:browser` uses Playwright and Chrome (EEG_CHROME_PATH can specify the executable). For an anonymous build: `python rebuild.py --anonymous --output review/index.html`.

The public and anonymous editions use identical selection data; the anonymous export omits the public entry point. S1–S7 provide rules, scenarios, technical evaluation, historical extraction, the unified 37-sheet Excel, earlier source traces and current audit/schema checks. Historical extraction is documented in extraction/README.md.

## Citation and reuse

Yavuz Bahadır Certel (0000-0001-6800-4719), Hacer Mutlu Danacı (0000-0002-7325-6168). See CITATION.cff. Original code MIT; author-owned original annotations/documentation CC BY 4.0; third-party content excluded. No Zenodo DOI has been registered.
