import Ajv, { type AnySchema } from 'ajv';
import { randomUUID } from 'node:crypto';
import { mkdir, link, readFile, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';

const SCHEMA_DIRECTORY = path.resolve(process.cwd(), 'schemas');
const JSON_SCHEMA_DRAFT = 'http://json-schema.org/draft-07/schema#';

/**
 * Validates a response against its saved schema, or creates that schema from
 * the response the first time the test runs.
 */
export async function validateOrGenerateSchema(
  testName: string,
  payload: unknown,
): Promise<void> {
  await validatePayloads(testName, [payload], () => inferSchema(payload));
}

/**
 * Infers a schema from multiple responses, useful when paginated results can
 * contain different nullable values on first and later pages.
 */
export async function validateOrGenerateSchemaForPayloads(
  testName: string,
  payloads: unknown[],
): Promise<void> {
  if (payloads.length === 0) {
    throw new Error(`At least one response is required for test "${testName}".`);
  }

  await validatePayloads(testName, payloads, () => {
    const schemaVariants = new Map<string, AnySchema>();
    for (const payload of payloads) {
      const schema = inferSchema(payload);
      schemaVariants.set(JSON.stringify(schema), schema);
    }

    const variants = [...schemaVariants.values()];
    return variants.length === 1 ? variants[0] : { anyOf: variants };
  });
}

async function validatePayloads(
  testName: string,
  payloads: unknown[],
  inferPayloadSchema: () => AnySchema,
): Promise<void> {
  const schemaPath = path.join(
    SCHEMA_DIRECTORY,
    `${createSchemaName(testName)}.schema.json`,
  );
  await mkdir(SCHEMA_DIRECTORY, { recursive: true });

  let schema: AnySchema;
  try {
    schema = await readSchema(schemaPath);
  } catch (error) {
    if (!hasErrorCode(error, 'ENOENT')) {
      throw error;
    }

    const generatedSchema: AnySchema = {
      $schema: JSON_SCHEMA_DRAFT,
      title: testName,
      ...inferPayloadSchema(),
    };
    schema = await saveSchemaIfMissing(schemaPath, generatedSchema);
  }

  const validator = new Ajv({ allErrors: true }).compile(schema);
  for (const payload of payloads) {
    if (!validator(payload)) {
      const details = validator.errors
        ?.map(
          (validationError) =>
            `${validationError.instancePath || '/'} ${validationError.message ?? 'is invalid'}`,
        )
        .join('; ');

      throw new Error(
        `Response for test "${testName}" does not match its JSON schema: ${details ?? 'validation failed'}`,
      );
    }
  }
}

/** Turns a test title into a filesystem-safe schema filename. */
function createSchemaName(testName: string): string {
  const schemaName = testName
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

  if (!schemaName) {
    throw new Error('A non-empty test name is required to name the JSON schema.');
  }

  return schemaName;
}

/** Reads and parses a schema already saved for a test. */
async function readSchema(schemaPath: string): Promise<AnySchema> {
  const contents = await readFile(schemaPath, 'utf8');
  return JSON.parse(contents) as AnySchema;
}

/**
 * Saves a complete temporary file and links it into place atomically. This
 * prevents parallel browser projects from reading a partially written schema.
 */
async function saveSchemaIfMissing(
  schemaPath: string,
  schema: AnySchema,
): Promise<AnySchema> {
  const temporaryPath = `${schemaPath}.${randomUUID()}.tmp`;
  await writeFile(temporaryPath, `${JSON.stringify(schema, null, 2)}\n`, {
    flag: 'wx',
  });

  try {
    try {
      await link(temporaryPath, schemaPath);
      return schema;
    } catch (error) {
      if (!hasErrorCode(error, 'EEXIST')) {
        throw error;
      }

      // Another parallel test run created this schema first; use that copy.
      return await readSchema(schemaPath);
    }
  } finally {
    await unlink(temporaryPath);
  }
}

/** Builds a JSON Schema object that matches the JSON value's observed shape. */
function inferSchema(value: unknown): AnySchema {
  if (value === null) {
    return { type: 'null' };
  }

  if (Array.isArray(value)) {
    const itemSchemas = new Map<string, AnySchema>();
    for (const item of value) {
      const itemSchema = inferSchema(item);
      itemSchemas.set(JSON.stringify(itemSchema), itemSchema);
    }

    const uniqueItemSchemas = [...itemSchemas.values()];
    const items =
      uniqueItemSchemas.length === 0
        ? {}
        : uniqueItemSchemas.length === 1
          ? uniqueItemSchemas[0]
          : { anyOf: uniqueItemSchemas };

    return { type: 'array', items };
  }

  if (typeof value === 'object') {
    const objectValue = value as Record<string, unknown>;
    const properties: Record<string, AnySchema> = {};

    for (const [key, propertyValue] of Object.entries(objectValue)) {
      properties[key] = inferSchema(propertyValue);
    }

    return {
      type: 'object',
      properties,
      required: Object.keys(objectValue),
      additionalProperties: true,
    };
  }

  if (typeof value === 'string' || typeof value === 'boolean') {
    return { type: typeof value };
  }

  if (typeof value === 'number') {
    return { type: Number.isInteger(value) ? 'integer' : 'number' };
  }

  throw new Error(`Cannot generate a JSON schema for a ${typeof value} value.`);
}

/** Checks a caught filesystem error without assuming every thrown value is an Error. */
function hasErrorCode(error: unknown, code: string): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    error.code === code
  );
}
