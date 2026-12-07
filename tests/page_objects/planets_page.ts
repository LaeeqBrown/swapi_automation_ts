import type { APIRequestContext, APIResponse } from '@playwright/test';
import { BasePage } from '../../tools/base_page';

/** Provides API operations for the paginated Star Wars planets resource. */
export class PlanetsPage extends BasePage {
  constructor(baseUrl: string, request: APIRequestContext) {
    super(baseUrl, request);
  }

  /** Retrieves the first planets page or follows the API's next-page URL. */
  get_planet_page(nextPageUrl?: string): Promise<APIResponse> {
    if (!nextPageUrl) {
      return this.get_request('/api/planets/');
    }

    const parsedNextPage = new URL(nextPageUrl);
    const configuredOrigin = new URL(this.baseUrl).origin;
    const isPlanetEndpoint =
      parsedNextPage.pathname === '/api/planets' ||
      parsedNextPage.pathname === '/api/planets/';

    if (parsedNextPage.origin !== configuredOrigin || !isPlanetEndpoint) {
      throw new Error(
        `Refusing to follow an unexpected planets pagination URL: ${nextPageUrl}`,
      );
    }

    return this.get_request(
      `${parsedNextPage.pathname}${parsedNextPage.search}`,
    );
  }
}
