export interface PersonData {
  name: string;
  height: string;
  mass: string;
  hair_color: string;
  skin_color: string;
  eye_color: string;
  birth_year: string;
  gender: string;
  homeworld: string;
  films: string[];
  species: string[];
  vehicles: string[];
  starships: string[];
  created: string;
  edited: string;
  url: string;
}

export class Person implements PersonData {
  constructor(
    readonly name: string,
    readonly height: string,
    readonly mass: string,
    readonly hair_color: string,
    readonly skin_color: string,
    readonly eye_color: string,
    readonly birth_year: string,
    readonly gender: string,
    readonly homeworld: string,
    readonly films: string[],
    readonly species: string[],
    readonly vehicles: string[],
    readonly starships: string[],
    readonly created: string,
    readonly edited: string,
    readonly url: string,
  ) {}

  static fromJSON(data: PersonData): Person {
    return new Person(
      data.name,
      data.height,
      data.mass,
      data.hair_color,
      data.skin_color,
      data.eye_color,
      data.birth_year,
      data.gender,
      data.homeworld,
      data.films,
      data.species,
      data.vehicles,
      data.starships,
      data.created,
      data.edited,
      data.url,
    );
  }
}
