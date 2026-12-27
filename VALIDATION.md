# Technical evaluation of v0.6.0

| Group | Check cases | Scope |
|---|---:|---|
| Inherited engine regressions | 710 | 540 topic/presentation/activity memberships, 100 positive-method memberships, 32 source-ID existence checks, 38 other behaviors. |
| Earlier revision checks | 10 | Neutral order, synthetic frequency changes, catalogue IDs, coverage and metadata. |
| Three developer-defined scenarios | 30 | Ten criteria each, retaining 85/18/0 report counts and their stated conditions. |
| New synthetic-fixture checks | 22 | Six authored records, literal expected sets, denominators, matrix and missing samples. |
| New target/data cases | 28 | Seven target families × four data layers. |
| New export-trace checks | 6 | Active policies, immutable provenance, source counts and version separation. |
| Total engine/acceptance cases | 806 | All passed; assertions are not independent experiments. |

Nine manually specified in-memory mutants were tested separately; all nine were detected by expected-result assertion failures. Runtime/load errors were not counted as detections. These faults are a bounded demonstration, not an exhaustive mutation score.

Thirty-three workflows passed in Chrome 159.0.8154.113 (15 inherited, 12 earlier revision, six new audit/export checks). Five viewport widths, offline paths and the 390px catalogue were inspected. Eight language checks passed across 46 states. This is not a comprehensive accessibility or cross-browser audit.

Historical extraction replay produced exactly the archived data-file checksum; codebook, notes and evidence equal the frozen bundle. Many inherited membership expectations use the same coded archive and can share its errors. Synthetic fixtures test separately specified software behavior, not original scientific labels.

Eleven AI-assisted source checks cover selected clauses in twenty catalogue entries, with locations and conditions in source_audits.json. This is not independent expert validation or a complete audit of every clause. Nominal profiles and user-indicated access do not establish actual hardware/data-file performance. User benefit, explanation comprehension and decision quality remain unmeasured.
