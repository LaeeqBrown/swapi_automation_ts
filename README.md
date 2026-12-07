# swapi_automation_ts

## AI-assisted test automation agents

This repository includes eight VS Code Copilot custom agent profiles in `.github/agents/`:

- **Test Automation Orchestrator** coordinates the workflow and delegates specialist tasks.
- **Project Test Context** establishes project context and reads `test_preconditions.json` before test artifacts are inspected.
- **Manual Test Analyzer** evaluates manual test artifacts and writes traceable plans to `docs/automation-plans/`.
- **Manual Test Traceability** maps plan cases and steps to artifact locations, then produces a readable traceability report and ordered automation handoff.
- **POM Framework Builder** builds reusable, typed Page Object Model components from approved requirements and the existing framework example.
- **TypeScript QA Engineer** implements approved plans as Playwright tests using the Page Object Model.
- **Docker Test Environment** creates and validates a reproducible container for running the tests.
- **Test Automation Reporter** documents completed work, coverage, actual validation results, and the workflow.

In VS Code, open Copilot Chat and select an agent from the agent picker. Start with **Test Automation Orchestrator** for an end-to-end request, or select a specialist for a focused task. Provide the manual test files or their paths and specify any desired output location. The default final report location is `reports/automation-workflow.md`.

The orchestrator first establishes project context and reviews the existing POM example, then has the analyzer inspect manual artifacts. The analyzer and traceability agent accept artifacts from `manual_test_artifacts/`, `manual_tests/`, and paths explicitly supplied by the user. Traceability produces `docs/automation-plans/manual-test-traceability.md` and `docs/automation-plans/manual-test-execution-order.json`, including shared framework requirements. The POM Framework Builder implements approved shared components before the QA Engineer writes test scenarios. The `variables.base_url` value defaults to `null`; set it to the confirmed environment base URL when known. The framework must consume the configured value rather than silently using an example service URL. The orchestrator uses the specialist profiles when agent delegation is available. It must disclose any phase it could not delegate or verify; agent profiles do not themselves guarantee that tests or Docker builds have run.

Playwright tests live in `tests/specs/`, and test-specific page objects live in `tests/page_objects/`. Shared request helpers remain in the root `tools/` folder. `playwright.config.ts` discovers specs from `tests/specs/`.

The POM Framework Builder follows the separation of responsibilities in the existing `TypicodePage` → `PostsPage` → `BasePage` → `EndpointFunctions` example, while keeping target-specific URLs and operations out of generic framework components. The QA Engineer owns test scenarios; the builder owns shared framework foundations.

## Test run reports

Every `npx playwright test` run creates `reports/test-run-summary.md`, a concise Markdown report with the overall result, run time, duration, and each test's status. The Playwright HTML report in `playwright-report/` remains available for detailed diagnostics.

The GitHub Actions workflow uploads both reports as the `test-run-reports` artifact, including when tests fail. Open the workflow run in GitHub, download that artifact, and open `reports/test-run-summary.md` for the plain-language summary or `playwright-report/index.html` for the detailed report.

The execution-order report records intended order and case dependencies. Playwright currently has `fullyParallel: true`, so file or list order alone does not guarantee runtime order. Cases with real prerequisites must use supported serial/dependency behavior or a reviewed configuration change.

## API response schemas

API tests can call `validateOrGenerateSchema` from `tools/json_schema.ts` with the test title and response JSON. The first run generates a JSON Schema in `schemas/`, named from the test title; later runs load that file and validate the response with AJV. Existing schemas are not overwritten, so update a schema intentionally when the expected response contract changes.

## Run tests with Docker

From the project root, build the test image:

```powershell
docker build -t swapi-automation-tests .
```

Run the tests and keep generated schemas, test results, and the HTML report in the project folders:

```powershell
docker run --rm --ipc=host `
  -v "${PWD}/schemas:/app/schemas" `
  -v "${PWD}/test-results:/app/test-results" `
  -v "${PWD}/playwright-report:/app/playwright-report" `
  -v "${PWD}/reports:/app/reports" `
  swapi-automation-tests
```

The container needs network access to the APIs and sites used by the tests. The HTML report can be opened afterward with `npx playwright show-report`.