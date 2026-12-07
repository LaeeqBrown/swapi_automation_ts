
import type { APIRequestContext } from '@playwright/test';
import { EndpointFunctions } from './endpoint_functions';

/**
 * Base class for API page objects; it gives them the shared GET and POST helpers.
 */
export class BasePage extends EndpointFunctions {
  /** Passes the API root and Playwright request fixture to the shared helpers. */
  constructor(baseUrl: string, request: APIRequestContext) {
    super(baseUrl, request);
  }
}