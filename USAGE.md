# Using EEG Method Planner v0.5.0

Open https://bahadircertel.github.io/EEG-method-planner/. The default language is English. The top-right selector offers Turkish without clearing your answers.

1. **Aim:** Select a research theme. Optionally choose an analytical goal and frontal electrode pair.
2. **Experiment:** Specify task, comparison design, presentation, posture and the phase in which EEG will be analyzed. Leave unknown fields open.
3. **Data:** Distinguish raw signals, exported channel features and proprietary indices. Add software/environment preferences if known.
4. **Device:** Compare device families and nominal model profiles. Read channel, montage and data-access conditions.
5. **Analysis:** Explore software, feature, model, output-role and self-report mentions. Matrix cells open the relevant source intersection.
6. **Plan:** Inspect targets, channels, conditional platforms, unresolved decisions and sources. Download a JSON plan or CSV bibliography, or print to PDF.

## Try a scenario

A fresh plan shows 370 reports. The light/color/window/openness theme returns 85. Choosing frontal alpha asymmetry and F3/F4 adds channel checks without silently narrowing the report subset. Wayfinding plus walking during the main EEG task returns 18 reports.

## Interpret the results

Read percentages with their denominators. A report may have several themes or codes. Missing coding does not establish non-use. The fine-grained method annotations are provisional archive-derived codes; inspect their source context. Device-family frequency is separate from nominal model specifications and actual experimental performance. Observed sample sizes do not prescribe a new study's sample size.

Original archive excerpts and bibliographic source text retain their original language; translated controls and explanations are a separate display layer. Canonical report identifiers and filter values remain unchanged across languages. JSON exports retain these values and add readable display labels. Bibliography search accepts case/accent variations.

## Local use and storage

Open the downloaded `index.html` in a current browser for offline operation. External DOI/source links need internet access. Selections are stored in this browser; **New plan** resets them. The tested application workflows do not upload selections to an application server.

## Catalogue and examples

Use the footer buttons to inspect rule grounds or load one of three developer-defined examples. The examples return 85, 18 and zero reports. They illustrate partial choices, movement requirements and an adverse data-access conflict. Their acceptance traces are in `scenario_results.json`; they are not user-study findings. Device cards are grouped by nominal pair check and alphabetized. Family frequencies do not determine their order. The selected model is displayed separately.

## Source-passage checks and export v0.4

Open a rule to see its source-check records, where available. The checked clause and conditions delimit what was read. English/Turkish switching preserves the plan and open source check. The export lists active general policy IDs in addition to guidance IDs; sourceCounts distinguishes 494 bibliographic records and two auxiliary documents. applicationVersion and sourceVersion.version intentionally identify different layers.

Four examples and the provisional-code comparison are available from the footer. Loading an example/query replaces current choices. The JSON export includes selectedDeviceCheck independently of family-filtered deviceChecks.
