# EEG Method Planner / EEG Yöntem Planlayıcı

**[Open the application / Uygulamayı aç](https://bahadircertel.github.io/EEG-method-planner/)**

Version **0.4.0** is a browser-based research planning prototype for architectural EEG studies. English is the default interface language; Turkish is available from the language selector. Original archive excerpts and bibliographic text retain their source language. It links partially specified research preferences to literature examples and explicit technical conditions. It does not process raw EEG signals or estimate emotions from EEG.

## Quick start

Open the application and follow six revisitable steps: **Aim → Experiment → Data access → Device → Analysis → Plan**. Undecided fields can remain open. The final plan can be downloaded as JSON; selected reports can be exported as CSV or printed to PDF. No installation or application account is required. Bibliography search supports uppercase English queries and accent-insensitive names. A downloaded `index.html` also works offline; external publication links need internet access.

## Language and exports

Use the selector at the top to switch between English and Turkish while retaining your answers and current step. English JSON exports identify the interface language and include readable answer labels alongside canonical values; CSV headings follow the chosen language. The original report-data bundle is unchanged.

## Evidence and interpretation

- **370 empirical reports** form the common methodological mapping dataset.
- **21 nominal device profiles** describe model specifications; family-level usage counts do not establish model-level performance.
- **494 bibliographic records** support traceability; 494 is not the report-query denominator.
- **230 provisional method definitions**, derived from **3,519 archived notes** and **4,218 evidence records**, form a separate annotation layer.
- Common fields were checked by one researcher in the companion review. The additional fine-grained annotations have not received independent expert validation.

Frequencies describe the selected reports. They are not probabilities of suitability or effect estimates. Sample-size summaries describe the archive and do not replace power analysis. An empty intersection remains empty; filters are not silently relaxed. Source details should be inspected when interpreting method mentions.

## Documentation

- [Usage / Kullanım](USAGE.md)
- [Data provenance / Veri kaynağı](DATA_PROVENANCE.md)
- [Technical checks / Teknik kontroller](VALIDATION.md)
- [Release history / Sürüm geçmişi](CHANGELOG.md)

## Technical status

The released single-file application passed **710 engine checks** and browser interactions at five viewport widths. These are functional checks, not scientific annotation validation, hardware performance testing or a user study. Public deployment was checked on 22 December 2026 and matched the delivered file byte for byte. Localization was inspected across 46 interface states, including source-text preservation and language switching. Details are in `VALIDATION.md`.

## Citation, archive and reuse

Software creators: **Yavuz Bahadır Certel** (ORCID: [0000-0001-6800-4719](https://orcid.org/0000-0001-6800-4719)) and **Hacer Mutlu Danacı** (ORCID: [0000-0002-7325-6168](https://orcid.org/0000-0002-7325-6168)). The [CITATION.cff](CITATION.cff) file records this order. Original program code is licensed under [MIT](LICENSE). The authors' original structured data, annotations and documentation are licensed under [CC BY 4.0](LICENSE-DATA.md). [LICENSING.md](LICENSING.md) defines the component boundaries and third-party exclusions. A DOI-bearing archive is being prepared. **No DOI has been issued yet.** The GitHub Pages address identifies the working application; an archived release will identify the exact version used in the companion technical paper. Third-party publications retain their own rights; article PDFs are not distributed here.

Selections are stored in this browser's localStorage. Use **New plan / Yeni plan** to reset them. The tested application workflows do not upload selections to an application server and contain no application analytics. GitHub Pages is the hosting provider and has its own service privacy practices.

## Feedback

Use the repository's [Issues](https://github.com/bahadircertel/EEG-method-planner/issues) to report a reproducible software problem, indicating the selected fields and version. Please describe the expected and observed behaviour.
