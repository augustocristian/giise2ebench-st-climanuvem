# Coverage matrix

Which test class covers which requirement (the columns are RQ1.1, RQ1.2, RQ2 and RQ3.1-RQ3.4 of [`userrequirements_en.md`](userrequirements_en.md)). ● = the class checks the requirement (the number of tests of the class is in brackets). The rows are the classes of the Selenium + Java suite, `tests.api` and `tests.e2e`; the other suites cover the same scenarios. `TestProfileSystem` and `TestApiPing` check behaviour that has no requirement.

Requirements: **RQ1.1** Log in with e-mail and password, **RQ1.2** Continue as guest, **RQ2** Register, **RQ3.1** Upload a photo (camera, gallery, explainability), **RQ3.2** Cancel an analysis, **RQ3.3** Results (clouds, forecast, warnings), **RQ3.4** History of analyses.

| Case | Title | RQ1.1 | RQ1.2 | RQ2 | RQ3.1 | RQ3.2 | RQ3.3 | RQ3.4 |
|---|---|:-:|:-:|:-:|:-:|:-:|:-:|:-:|
| TestLoginSystem | UI: guest, Google and e-mail login, invalid credentials (4) | ● | ● |  |  |  |  |  |
| TestRegisterSystem | UI: registration, username length cap and password policy (5) |  |  | ● |  |  |  |  |
| TestApiAuth | API: authentication required on every endpoint (7) | ● |  |  |  |  |  |  |
| TestApiAnalysis | API: upload of an analysis (6) |  |  |  | ● |  |  |  |
| TestApiImageAnalysisSystem | API: JPG upload rules, explainability and results (8) |  |  |  | ● |  | ● |  |
| TestApiCancel | API: cancel an analysis (5) |  |  |  |  | ● |  |  |
| TestApiHistory | API: history list, detail, results and pagination (8) |  |  |  |  |  | ● | ● |
| TestApiImage | API: analysed image of an analysis (5) |  |  |  |  |  | ● | ● |
| TestApiDelete | API: delete one analysis or the whole history (4) |  |  |  |  |  |  | ● |
| TestProfileSystem | UI: theme, language, username rules and account deletion (no requirement) (4) |  |  |  |  |  |  |  |
| TestApiPing | API: service status (no requirement) (4) |  |  |  |  |  |  |  |

Every requirement has at least one test.
