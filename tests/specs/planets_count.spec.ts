import { expect, test } from '@playwright/test';
import { parsePlanetList } from '../../data_classes/planet';
import { SwapiPage } from '../../page_objects/swapi_page';
import { validateOrGenerateSchemaForPayloads } from '../../tools/json_schema';

test('SWAPI returns 60 planets across all pages', async ({ request }, testInfo) => {
  const swapiPage = new SwapiPage(request);
  let nextPageUrl: string | undefined;
  let reportedCount: number | undefined;
  let planetCount = 0;
  let pageNumber = 0;
  const responseBodies: unknown[] = [];

  do {
    const response = await swapiPage.planetsPage.get_planet_page(nextPageUrl);
    await expect(response).toBeOK();

    const responseBody: unknown = await response.json();
    responseBodies.push(responseBody);
    const planetPage = parsePlanetList(responseBody);

    reportedCount = planetPage.count;
    planetCount += planetPage.results.length;
    pageNumber += 1;
    nextPageUrl = planetPage.next ?? undefined;
  } while (nextPageUrl);

  await validateOrGenerateSchemaForPayloads(testInfo.title, responseBodies);
  expect(pageNumber).toBeGreaterThan(0);
  expect(reportedCount).toBe(60);
  expect(planetCount).toBe(reportedCount);
});
