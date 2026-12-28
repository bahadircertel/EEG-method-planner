# Veri kaynağı / Data provenance

## Units and layers

The query unit is an empirical report with a stable archive identifier. The common-method dataset contains 370 reports. Multiple reports may arise from one study or dataset; report counts must not be interpreted as independent experiments.

The current common fields originate from the V47 companion-review workbook: topic codes, presentation setting, activity/EEG phase, named system and device family, initial and analysed sample sizes, channel count, sampling rate and outputs. All 370 identifiers were matched when building this release. A single researcher checked these common fields in the review; this does not establish independent dual coding.

Additional archived notes support 230 method definitions and 4,218 evidence records linked to 3,519 notes. These provisional detailed annotations concern devices, software, preprocessing, features, models, statistics, self-report and output roles. Positive mentions contribute to report frequencies; negative, contextual and uncertain mentions remain visible in source details.

The bibliographic catalogue contains 494 records: 370 mapped reports, 82 other analytical sources and 42 supporting sources. The application also includes 21 nominal model/configuration profiles. Catalogue size and device-profile count do not change the 370-report query denominator.

## Calculation rules

Supported explicit filters are combined by intersection. Unanswered fields do not create filters. Goal, model preference and practical preferences are not converted into unobserved report labels. Repeated mentions within one report count once. Multi-label category totals can exceed the number of reports. Missing fields remain missing, not zero and not evidence of non-use.

The source workbook, JSON bundle, code and functional tests are included in the prepared software archive. Article PDFs are excluded. The companion review and technical paper are manuscripts, not published sources with fabricated journal or DOI metadata. Citation details must be updated to their real publication status when available.

## English interface

Version 0.4.0 adds a local English display catalogue with 394 entries and an optional Turkish view. The original report-data bundle is byte-for-byte unchanged. Translation does not independently validate provisional annotations. Original source excerpts remain separate from the translated interface.

## Version 0.5.0

The 370-report bundle is byte-for-byte unchanged. New documents describe 45 rule families/targets/policies and three developer-defined acceptance scenarios. They do not independently validate provisional source annotations. Positive-code coverage in the full corpus: software 253/370; EEG feature 294/370; output role 169/370; self-report 86/370. These are archive-code coverage values, not original-publication reporting-completeness scores. Source locators in the rule catalogue are article/document-level unless stated otherwise; exact passages were not re-audited in this revision.

## Version 0.6.0

The canonical bundle is unchanged (data version 0.3.0). Its sources object includes the 494 bibliographic catalogue entries plus EEGLAB-DOC and MNE-DOC. The historical not_publicly_deployed flag describes the old archive snapshot; schema 0.4 omits it from exported sourceVersion and separately states the static/offline distribution mode without inferring current host status.

Replaying four archived input CSV files with the historical dictionary/script produced the exact v0.2 JSON SHA-256: 7c1e9cebf22b911abce8adcb174579c167ef428ef242468b7db35ad25af86fd1. Codebook, evidence and note objects match the current bundle. This is transformation reproducibility, not a new human annotation check. See extraction/ and its verified result.

Eleven AI-assisted source-passage checks cover selected critical clauses in twenty catalogue entries. Locations, access mode and limits are inspectable; there was no independent expert or participant evaluation. Other entries and unchecked clauses retain their declared status. Source PDFs are not redistributed.

## Version 0.8.0 and active data 0.3.1

The frozen archive is retained byte-for-byte. coding_corrections.json specifies four report-label changes, and apply_corrections.py deterministically produces active_bundle.json. evidence_traces.json gives primary PDF locations, note IDs, observation, action and limits. Common fields remain unchanged. snapshot_provenance.json distinguishes two byte-level V47 source copies and records agreement of 370 labels plus 3,700 tested values; no identity is asserted for untested content. common_codebook.json defines 31 shared codes/data/value states.
