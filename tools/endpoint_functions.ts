import type { APIRequestContext, APIResponse } from '@playwright/test';

/**
 * Provides shared HTTP helpers so page objects do not need to build requests themselves.
 */
export class EndpointFunctions {
  constructor(
    // The API root, such as https://jsonplaceholder.typicode.com.
    protected readonly baseUrl: string,
    // Playwright's request fixture, which sends the HTTP requests.
    private readonly request: APIRequestContext,
  ) {}

  /** Sends a GET request to an endpoint relative to the configured API root. */
  protected get_request(endpoint: string): Promise<APIResponse> {
    return this.request.get(`${this.baseUrl}${endpoint}`);
  }

  /** Sends a POST request and serializes the supplied object as the request body. */
  protected post_request(endpoint: string, data: object): Promise<APIResponse> {
    return this.request.post(`${this.baseUrl}${endpoint}`, { data });
  }
}