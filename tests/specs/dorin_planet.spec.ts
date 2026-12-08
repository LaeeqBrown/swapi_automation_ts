import { expect, test } from '@playwright/test';
import { parsePlanetList, type PlanetData } from '../../data_classes/planet';
import { Planet } from '../../data_classes/planet';
import { SwapiPage } from '../../page_objects/swapi_page';
import { validateOrGenerateSchemaForPayloads } from '../../tools/json_schema';

test('SWAPI planet Dorin has diameter 13400 and one resident', async (
  { request },
  testInfo,
) => {
  const swapiPage = new SwapiPage(request);
  let nextPageUrl: string | undefined;
  let dorin: PlanetData | undefined;
  const responseBodies: unknown[] = [];

  do {
    const response = await swapiPage.planetsPage.get_planet_page(nextPageUrl);
    await expect(response).toBeOK();

    const responseBody: unknown = await response.json();
    responseBodies.push(responseBody);
    const planetPage = parsePlanetList(responseBody);

    dorin = planetPage.results.find((planet) => planet.name === 'Dorin');
    nextPageUrl = dorin ? undefined : planetPage.next ?? undefined;
  } while (nextPageUrl);

  await validateOrGenerateSchemaForPayloads(testInfo.title, responseBodies);
  expect(dorin, 'Dorin should be present in the paginated planets response').toBeDefined();
  if (!dorin) {
    throw new Error('Dorin was not found in the planets response.');
  }

  const planet = Planet.fromJSON(dorin);
  expect(planet.diameter).toBe('13400');
  expect(planet.residents).toHaveLength(1);
});
