import type { APIRequestContext, APIResponse } from '@playwright/test';
import type { PostPayload } from '../data_classes/posts';
import { BasePage } from '../tools/base_page';

/** Provides page-object methods for the JSONPlaceholder /posts endpoints. */
export class PostsPage extends BasePage {
  /** Connects this page object to the API root and Playwright request fixture. */
  constructor(baseUrl: string, request: APIRequestContext) {
    super(baseUrl, request);
  }

  /** Fetches one post by its numeric ID. */
  get_post(postId: number): Promise<APIResponse> {
    return this.get_request(`/posts/${postId}`);
  }

  /** Creates a post by sending its user ID, title, and body to /posts. */
  create_post(data: PostPayload): Promise<APIResponse> {
    return this.post_request('/posts', data);
  }
}
