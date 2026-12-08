import { expect, test } from '@playwright/test';
import type { PersonData } from '../../data_classes/person';
import { Person } from '../../data_classes/person';
import { SwapiPage } from '../../page_objects/swapi_page';
import { validateOrGenerateSchema } from '../../tools/json_schema';

test('SWAPI person 1 is Luke Skywalker', async ({ request }, testInfo) => {
  const swapiPage = new SwapiPage(request);
  const response = await swapiPage.peoplePage.get_person(1);
  await expect(response).toBeOK();

  const responseBody: unknown = await response.json();
  await validateOrGenerateSchema(testInfo.title, responseBody);
  const person = Person.fromJSON(responseBody as PersonData);

  expect(person.name).toBe('Luke Skywalker');
});
