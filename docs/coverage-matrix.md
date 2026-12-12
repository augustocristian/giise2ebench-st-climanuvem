# Coverage matrix

Which test class covers which requirement (the columns are RQ1.1, RQ1.2, RQ2 and RQ3.1-RQ3.4 of [`userrequirements_en.md`](userrequirements_en.md)). ● = the class checks the requirement (the number of tests of the class is in brackets). The rows are the classes of the Selenium + Java suite, `tests.api` and `tests.e2e`; the other suites cover the same scenarios. `TestProfileSystem` and `TestApiPing` check behaviour that has no requirement.

Requirements: **RQ1.1** Log in with e-mail and password, **RQ1.2** Continue as guest, **RQ2** Register, **RQ3.1** Upload a photo (camera, gallery, explainability), **RQ3.2** Cancel an analysis, **RQ3.3** Results (clouds, forecast, warnings), **RQ3.4** History of analyses.

| Case | Title | RQ1.1 | RQ1.2 | RQ2 | RQ3.1 | RQ3.2 | RQ3.3 | RQ3.4 |
|---|---|:-:|:-:|:-:|:-:|:-:|:-:|:-:|
| [TestLoginSystem](../testselenium-java/src/test/java/epigijon/climanuvem/e2e/functional/tests/e2e/TestLoginSystem.java#L17) | UI: guest, Google and e-mail login, invalid credentials (4) | ● | ● |  |  |  |  |  |
| [TestRegisterSystem](../testselenium-java/src/test/java/epigijon/climanuvem/e2e/functional/tests/e2e/TestRegisterSystem.java#L15) | UI: registration, username length cap and password policy (5) |  |  | ● |  |  |  |  |
| [TestApiAuth](../testselenium-java/src/test/java/epigijon/climanuvem/e2e/functional/tests/api/TestApiAuth.java#L23) | API: authentication required on every endpoint (7) | ● |  |  |  |  |  |  |
| [TestApiAnalysis](../testselenium-java/src/test/java/epigijon/climanuvem/e2e/functional/tests/api/TestApiAnalysis.java#L21) | API: upload of an analysis (6) |  |  |  | ● |  |  |  |
| [TestApiImageAnalysisSystem](../testselenium-java/src/test/java/epigijon/climanuvem/e2e/functional/tests/api/TestApiImageAnalysisSystem.java#L33) | API: JPG upload rules, explainability and results (8) |  |  |  | ● |  | ● |  |
| [TestApiCancel](../testselenium-java/src/test/java/epigijon/climanuvem/e2e/functional/tests/api/TestApiCancel.java#L20) | API: cancel an analysis (5) |  |  |  |  | ● |  |  |
| [TestApiHistory](../testselenium-java/src/test/java/epigijon/climanuvem/e2e/functional/tests/api/TestApiHistory.java#L25) | API: history list, detail, results and pagination (8) |  |  |  |  |  | ● | ● |
| [TestApiImage](../testselenium-java/src/test/java/epigijon/climanuvem/e2e/functional/tests/api/TestApiImage.java#L20) | API: analysed image of an analysis (5) |  |  |  |  |  | ● | ● |
| [TestApiDelete](../testselenium-java/src/test/java/epigijon/climanuvem/e2e/functional/tests/api/TestApiDelete.java#L19) | API: delete one analysis or the whole history (4) |  |  |  |  |  |  | ● |
| [TestProfileSystem](../testselenium-java/src/test/java/epigijon/climanuvem/e2e/functional/tests/e2e/TestProfileSystem.java#L17) | UI: theme, language, username rules and account deletion (no requirement) (4) |  |  |  |  |  |  |  |
| [TestApiPing](../testselenium-java/src/test/java/epigijon/climanuvem/e2e/functional/tests/api/TestApiPing.java#L20) | API: service status (no requirement) (4) |  |  |  |  |  |  |  |

Every requirement has at least one test.
