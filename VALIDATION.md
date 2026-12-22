# Technical evaluation of v0.5.0

The engine/acceptance total is **750 executable checks**, not 750 independent scientific studies:

| Group | Checks | What passing means |
| --- | ---: | --- |
| Theme/presentation/activity membership | 540 | Identifiers equal a separate predicate scan of the same coded records. |
| Positive method membership | 100 | Identifiers match positive archived codes. |
| Source-identifier integrity | 32 | Referenced IDs exist; supporting passages are not independently validated. |
| Other prior engine behaviors | 38 | Denominators, missing values, montage checks, exports and related behavior conform to the assertions. |
| Revision regressions | 10 | Neutral ordering, synthetic frequency perturbations, catalogue references, coverage and export metadata conform. |
| Three developer-defined scenarios | 30 | Ten criteria each retain counts 85/18/0 and their stated conditions. |

The scenarios were specified for this revision using previously known count anchors. They were not preregistered or independently elicited. A shared source-coding error can be present in both the implementation and the reference scan. See `scenarios.json` and `scenario_results.json`.

Fifteen existing and twelve revision browser workflows passed in Chrome 159.0.8154.113. Page-level overflow was checked at 320, 390, 768, 1024 and 1440 pixels; the new catalogue dialog also fitted 390 pixels. Tested offline paths had no script errors or external network requests. Eight language checks passed, with 46 interface states inspected. This is not a complete accessibility or cross-browser audit.

Delivered HTML SHA-256: `2d510179c03a91dbec4f35d7dd7b04ba00221348b6758a4ee580220a16062271`. The publication check separately records whether the public site matches this build. Dataset SHA-256: `6e9884d6a0f56075ada11758f9093ea5f0eb5bb984084e5d570a590c7cec2373`.

Independent source-content validation, rule-grounding assessment, explanation comprehension, user utility and actual device-file interoperability remain unmeasured. Nominal technical specifications and user-indicated raw access are planning inputs, not hardware-performance findings.
