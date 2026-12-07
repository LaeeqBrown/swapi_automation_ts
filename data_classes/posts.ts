
/** Fields that must be sent when creating a post. */
export interface PostPayload {
  /** ID of the user who owns the post. */
  userId: number;
  /** Post title. */
  title: string;
  /** Main text content of the post. */
  body: string;
}

/** Fields returned for a saved post, including its server-assigned ID. */
export interface PostData extends PostPayload {
  /** ID assigned by the API to this post. */
  id: number;
}

/** Typed representation of a post used in requests and response assertions. */
export class Post implements PostPayload {
  constructor(
    readonly userId: number,
    readonly title: string,
    readonly body: string,
    // New posts have no ID until the API creates them.
    readonly id?: number,
  ) {}

  /** Converts a JSON response with post fields into a Post instance. */
  static fromJSON(data: PostData): Post {
    return new Post(data.userId, data.title, data.body, data.id);
  }
}