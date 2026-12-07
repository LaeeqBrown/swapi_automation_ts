import type { APIRequestContext, APIResponse } from '@playwright/test';
import { BasePage } from '../../tools/base_page';

/** Provides API operations for Star Wars people resources. */
export class PeoplePage extends BasePage {
  constructor(baseUrl: string, request: APIRequestContext) {
    super(baseUrl, request);
  }

  /** Retrieves one person by ID. */
  get_person(personId: number): Promise<APIResponse> {
    if (!Number.isInteger(personId) || personId < 1) {
      throw new Error('personId must be a positive integer.');
    }

    return this.get_request(`/api/people/${personId}/`);
  }
}
