# Teknik kontroller / Technical checks

## Scope

These checks establish behaviour of the released software against its bundled data. They do not establish independent annotation accuracy, device performance, clinical validity or usefulness in researchers' decisions. No expert agreement study or user experiment has been completed for this tool.

## Engine

All **710 checks passed**. The checks cover corpus identifiers, filter intersections, denominators, multi-label matrix memberships, missing values, positive mention lists, channel-pair contrasts, access constraints, source references and exports.

| Scenario | Matched reports |
|---|---:|
| No filters | 370 |
| Geometry | 80 |
| Illumination-related theme | 85 |
| Wayfinding + walking during EEG | 18 |
| Positive EEGLAB mention | 97 |
| Wayfinding + auditory presentation + EEGLAB | 0 |

Selecting an illumination theme, an asymmetry goal and raw data access still returns 85 reports: the goal controls requirements and does not silently add a report-level method label. The all-topic presentation matrix contains 958 topic memberships, not 958 independent reports.

## Browser

Fifteen named interaction checks passed in Chrome 159.0.8154.113. Viewports of 320, 390, 768, 1,024 and 1,440 pixels were inspected; tested views had no page-level horizontal overflow. Checks covered the six steps, device comparisons, source windows, zero results, matrix intersections, browser state, reset and JSON/CSV downloads. No script errors or external network requests occurred in the offline test paths. This is not a complete accessibility or cross-browser certification.

## Localization

English is the default. Eight language-related checks passed, including retained canonical answers/step, restored language, English JSON/CSV outputs, verbatim original excerpts and uppercase English bibliography search. A 46-state UI audit found no remaining Turkish strings outside the deliberately retained source-language content and the language selector. This is a bounded coverage check, not independent linguistic or scientific validation.

## Public deployment

On 22 December 2026 the GitHub Pages application returned HTTP 200 and matched the delivered HTML byte for byte. The English default, initial 370 reports, an illumination-related 85-report plan, language switching and version 0.4.0 were checked. No script error was observed in that workflow.

HTML SHA-256:

`212a111ae182a6a4102c31f314ce6fdd65f15ac8aae3761d5abc72d2a026f28c`

## Reproduction

The prepared software archive includes `src`, `data`, `rebuild.py`, `test_engine.cjs`, `test_browser.cjs` and `package.json`. Python 3 can rebuild the same single HTML from the bundled source/data. Node.js runs the engine tests; Playwright is needed for browser tests. End users only open the application and need none of these developer tools. Detailed JSON results are retained under `validation/` in the archive.
