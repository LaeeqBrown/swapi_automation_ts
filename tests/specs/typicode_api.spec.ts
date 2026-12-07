import { expect, test } from '@playwright/test';
import typicodeExample from '../../data/typicode_example.json';
import postExample from '../../data/typicode_example1.json';
import { Post } from '../../data_classes/posts';
import { TypicodePage } from '../../page_objects/typicode_page';
import { validateOrGenerateSchema } from '../../tools/json_schema';

// Checks that the API returns the expected saved post.
test('GET /posts/1 returns a post', async ({ request }, testInfo) => {
  // Build the API page object using Playwright's request fixture.
  const typicodePage = new TypicodePage(request);
  // Ask the posts page object to send GET /posts/1.
  const response = await typicodePage.postsPage.get_post(1);

  // Verify the HTTP response succeeded before checking its content.
  await expect(response).toBeOK();
  const responseBody = await response.json();
  // Use the test title to find or generate this test's saved response schema.
  await validateOrGenerateSchema(testInfo.title, responseBody);
  // Convert the returned JSON and saved example data into Post models, then compare them.
  expect(Post.fromJSON(responseBody)).toEqual(Post.fromJSON(typicodeExample));
});

// Checks that the API accepts a new post and returns it with a generated ID.
test('POST /posts creates a new post', async ({ request }, testInfo) => {
  const typicodePage = new TypicodePage(request);
  // Build a Post from the example request data; it has no ID yet.
  const postToCreate = new Post(
    postExample.userId,
    postExample.title,
    postExample.body,
  );
  // The posts page object sends the model's fields as the POST body.
  const response = await typicodePage.postsPage.create_post(postToCreate);

  // Verify the request succeeded and the response contains the submitted fields and an ID.
  await expect(response).toBeOK();
  const responseBody = await response.json();
  // Validate this response against its own schema, creating that schema if needed.
  await validateOrGenerateSchema(testInfo.title, responseBody);
  expect(Post.fromJSON(responseBody)).toMatchObject({
    userId: postToCreate.userId,
    id: expect.any(Number),
    title: postToCreate.title,
    body: postToCreate.body,
  });
});