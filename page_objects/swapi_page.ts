import type { APIRequestContext } from '@playwright/test';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { PeoplePage } from './people_page';
import { PlanetsPage } from './planets_page';

interface TestPreconditions {
  variables?: {
    base_url?: unknown;
  };
}

/** Provides access to the Star Wars API resource page objects. */
export class SwapiPage {
  readonly peoplePage: PeoplePage;
  readonly planetsPage: PlanetsPage;

  constructor(
    request: APIRequestContext,
    baseUrl: string = getConfiguredBaseUrl(),
  ) {
    this.peoplePage = new PeoplePage(baseUrl, request);
    this.planetsPage = new PlanetsPage(baseUrl, request);
  }
}

/** Reads the required API origin from the root test preconditions file. */
function getConfiguredBaseUrl(): string {
  const filePath = path.resolve(process.cwd(), 'test_preconditions.json');
  const preconditions = JSON.parse(
    readFileSync(filePath, 'utf8'),
  ) as TestPreconditions;
  const baseUrl = preconditions.variables?.base_url;

  if (typeof baseUrl !== 'string' || baseUrl.trim().length === 0) {
    throw new Error(
      `Set variables.base_url to the API origin in ${filePath} before running SWAPI tests.`,
    );
  }

  let parsedUrl: URL;
  try {
    parsedUrl = new URL(baseUrl);
  } catch {
    throw new Error(`variables.base_url is not a valid URL: ${baseUrl}`);
  }

  if (parsedUrl.protocol !== 'https:' && parsedUrl.protocol !== 'http:') {
    throw new Error('variables.base_url must use http or https.');
  }

  return parsedUrl.origin;
}
