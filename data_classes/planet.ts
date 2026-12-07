export interface PlanetData {
  name: string;
  rotation_period: string;
  orbital_period: string;
  diameter: string;
  climate: string;
  gravity: string;
  terrain: string;
  surface_water: string;
  population: string;
  residents: string[];
  films: string[];
  created: string;
  edited: string;
  url: string;
}

export interface PlanetListData {
  count: number;
  next: string | null;
  previous: string | null;
  results: PlanetData[];
}

/** Checks and converts an untyped API response into a paginated planet result. */
export function parsePlanetList(data: unknown): PlanetListData {
  if (!isRecord(data)) {
    throw new Error('The planets response must be a JSON object.');
  }

  const { count, next, previous, results } = data;
  if (
    typeof count !== 'number' ||
    (next !== null && typeof next !== 'string') ||
    (previous !== null && typeof previous !== 'string') ||
    !Array.isArray(results) ||
    !results.every(isPlanetData)
  ) {
    throw new Error('The planets response does not match the expected API shape.');
  }

  return { count, next, previous, results };
}

export class Planet implements PlanetData {
  constructor(
    readonly name: string,
    readonly rotation_period: string,
    readonly orbital_period: string,
    readonly diameter: string,
    readonly climate: string,
    readonly gravity: string,
    readonly terrain: string,
    readonly surface_water: string,
    readonly population: string,
    readonly residents: string[],
    readonly films: string[],
    readonly created: string,
    readonly edited: string,
    readonly url: string,
  ) {}

  static fromJSON(data: PlanetData): Planet {
    return new Planet(
      data.name,
      data.rotation_period,
      data.orbital_period,
      data.diameter,
      data.climate,
      data.gravity,
      data.terrain,
      data.surface_water,
      data.population,
      data.residents,
      data.films,
      data.created,
      data.edited,
      data.url,
    );
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isPlanetData(value: unknown): value is PlanetData {
  if (!isRecord(value)) {
    return false;
  }

  const stringFields = [
    'name',
    'rotation_period',
    'orbital_period',
    'diameter',
    'climate',
    'gravity',
    'terrain',
    'surface_water',
    'population',
    'created',
    'edited',
    'url',
  ];

  return (
    stringFields.every((field) => typeof value[field] === 'string') &&
    Array.isArray(value.residents) &&
    value.residents.every((resident) => typeof resident === 'string') &&
    Array.isArray(value.films) &&
    value.films.every((film) => typeof film === 'string')
  );
}
