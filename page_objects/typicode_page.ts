
import type { APIRequestContext } from '@playwright/test';
import { PostsPage } from './posts_page';

/** Default API root used when a test does not provide a different environment URL. */
export const DEFAULT_TYPICODE_BASE_URL = 'https://jsonplaceholder.typicode.com';

/** Top-level API page object that exposes the posts endpoints. */
export class TypicodePage {
  // Tests use this object to call the post-specific API methods.
  readonly postsPage: PostsPage;

  constructor(
    request: APIRequestContext,
    // Optional override lets tests target another compatible environment.
    baseUrl: string = DEFAULT_TYPICODE_BASE_URL,
  ) {
    this.postsPage = new PostsPage(baseUrl, request);
  }
}