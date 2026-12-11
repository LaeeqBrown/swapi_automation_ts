# Slide 2 — Your AI Workflow

## Slide content

### Human-directed, AI-assisted test automation

- **Tools:** GitHub Copilot and its project agent workflow; ChatGPT for agent-pipeline design, prompt drafting, and manual-test automation assistance.
- **Inputs:** Manual test steps and artifacts, a mini implementation showing the desired TypeScript style, and project context including the configured SWAPI base URL.
- **Workflow:** Context → analyze and trace requirements → build page objects and tests → review → execute in Docker/CI → report results.
- **Technology:** TypeScript, Playwright, API page objects, AJV/JSON Schema, Docker, and GitHub Actions.
- **Human contribution:** Defined agent roles and framework standards; reviewed generated tests against manual artifacts and earlier tests; enforced the folder structure and specified configuration.
- **Evidence:** A checked-in report records 7/7 passing tests. This is a past result, not a claim that the suite was rerun for this presentation.

## Supporting architecture and workflow

### Project architecture

The project tests public APIs and includes browser examples. Its manual SWAPI cases cover planet pagination/count, person 1 being Luke Skywalker, and Dorin's diameter and resident count.

- Playwright discovers test specs under [`tests/specs/`](../tests/specs/), using Chromium and parallel execution configured in [`playwright.config.ts`](../playwright.config.ts).
- Manual scenarios are under [`manual_tests/`](../manual_tests/) and their supporting evidence is under [`manual_test_artifacts/`](../manual_test_artifacts/).
- API page objects are under [`page_objects/`](../page_objects/). `SwapiPage` exposes people and planets operations; the JSONPlaceholder example uses `TypicodePage` and `PostsPage`.
- Shared API request helpers and schema/report utilities are under [`tools/`](../tools/). API models and parsers are under [`data_classes/`](../data_classes/), with sample payloads under [`data/`](../data/).
- [`test_preconditions.json`](../test_preconditions.json) provides the SWAPI base URL. [`tools/json_schema.ts`](../tools/json_schema.ts) validates responses with AJV and creates a test-named schema under [`schemas/`](../schemas/) if one is not already present.
- Playwright's HTML report and a custom Markdown summary provide run output. The custom reporter is [`tools/human_readable_reporter.ts`](../tools/human_readable_reporter.ts).
- The repository includes a [`Dockerfile`](../Dockerfile) and two CI workflows: [`playwright.yml`](../.github/workflows/playwright.yml) and [`ubuntu-runner-test.yml`](../.github/workflows/ubuntu-runner-test.yml).

### AI workflow and contribution

Eight custom agent profiles in [`.github/agents/`](../.github/agents/) define context, analysis, traceability, POM construction, QA implementation, Docker, reporting, and orchestration roles. Their files document the intended workflow; the profiles alone do not prove which agent ran or who authored specific code.

As reported by the developer:

1. Postman was used for manual API calls; Chrome was used for research; TypeScript and Playwright were chosen for automation.
2. ChatGPT recommended an orchestrator after the developer described the desired agent count and responsibilities. ChatGPT also helped draft a prompt for Copilot and assisted with converting manual tests and artifacts.
3. GitHub Copilot was used to develop the project. The developer supplied a mini implementation to establish the desired framework and scripting style.
4. The developer specified agent roles, project configuration such as the base URL, and the desired folder structure.
5. Generated tests and code were reviewed against the manual steps, artifacts, and tests already automated before adding those artifacts. The developer added a folder-structure rule across the agents.
6. ChatGPT helped configure Docker and the GitHub runner. The developer reports that pushes trigger build and test runs, but local test execution has not yet been worked out.
7. The developer describes most of the code as AI-authored, without assigning a precise percentage. They report reviewing all code changes and configuration where necessary.
8. The developer does not recall a specific AI-generated defect or unnecessary complexity. An attempt to set up Ollama was unsuccessful.

### Architecture diagram

```mermaid
flowchart TD
    QE["Developer / QE<br/>Requirements, agent roles,<br/>mini implementation, configuration"]
    Manual["Manual test steps<br/>manual_tests/"]
    Artifacts["Supporting evidence<br/>manual_test_artifacts/"]
    Context["Project context<br/>test_preconditions.json"]
    Research["Chrome research<br/>Postman manual API calls"]
    ChatGPT["ChatGPT<br/>Pipeline advice and prompt;<br/>manual-test automation assistance"]
    Copilot["GitHub Copilot<br/>Project development"]
    Agents["Repository-defined agent workflow<br/>Context → analysis → traceability →<br/>POM building → QA implementation"]
    Code["TypeScript / Playwright<br/>Page objects, data classes, specs,<br/>schema validation"]
    Review["Human review and refinement<br/>Compare with manual tests and earlier tests;<br/>enforce folder structure; review configuration"]
    Runtime["Docker / GitHub runner<br/>Build and execute tests"]
    Reports["Run results<br/>Playwright HTML + Markdown summary"]
    Final["Automated testing suite"]

    QE --> Manual
    QE --> Artifacts
    QE --> Context
    QE --> Research
    QE --> ChatGPT
    QE --> Copilot
    ChatGPT --> Copilot
    Manual --> Agents
    Artifacts --> Agents
    Context --> Agents
    Copilot --> Agents
    Agents --> Code
    Code --> Review
    Review -->|Corrections and added rules| Agents
    Review --> Runtime
    Runtime --> Reports
    Reports --> Review
    Runtime --> Final
```

## Speaker notes

I used AI as a development assistant, while setting the direction and standards for the framework. I chose the number and responsibilities of the agents. ChatGPT recommended adding an orchestrator and helped draft a prompt for Copilot. I also used ChatGPT to help with converting the manual tests and artifacts into automation.

Rather than only describe the coding style I wanted, I supplied a mini implementation for the framework to follow. I provided manual test steps and supporting artifacts, and specified project context such as the SWAPI base URL in `test_preconditions.json`.

The resulting project uses TypeScript and Playwright. Its page objects wrap API operations; specs cover the SWAPI scenarios and include JSONPlaceholder API and browser examples. The schema utility validates API responses and creates schemas when one is absent. Playwright produces an HTML report, and a custom reporter creates a Markdown summary.

I reviewed the generated tests against the manual cases, their supporting artifacts, and tests I had already automated. I also added a folder-structure rule across the agents and specified configuration. I describe most of the code as AI-authored, but I do not have a precise percentage.

The repository includes Docker and CI configuration. I report that pushes trigger builds and tests, but I have not yet worked out local test execution. A prior generated report records seven passing tests; I present that as historical evidence, not as a current run. I do not recall a specific AI-generated defect. I tried setting up Ollama, but that attempt was unsuccessful.

## Accuracy notes for presenting

- The agent profiles and source files are repository evidence; authorship and actual tool usage are based on the developer's account.
- The report in [`reports/test-run-summary.md`](../reports/test-run-summary.md) records 7/7 passing, but should not be described as a fresh run without rerunning the suite.
- The two CI workflows differ: `playwright.yml` uploads Markdown and HTML reports; `ubuntu-runner-test.yml` installs `@playwright/test@latest` separately and uploads the HTML report. This is a configuration difference, not evidence that either workflow failed.
