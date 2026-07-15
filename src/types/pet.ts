export type Species = 'FELINE' | 'CANINE';

export type Breed =
  | 'SIAMESE' | 'PERSIAN' | 'MAINE_COON' | 'RAGDOLL' | 'BENGAL'
  | 'BRITISH_SHORTHAIR' | 'ABYSSINIAN' | 'RUSSIAN_BLUE'
  | 'LABRADOR' | 'GERMAN_SHEPHERD' | 'POODLE' | 'BULLDOG'
  | 'BEAGLE' | 'GOLDEN_RETRIEVER' | 'FRENCH_BULLDOG' | 'MIXED';

export type PetFilters = {
  species?: Species;
  breed?: Breed;
  minAgeMonths?: number;
  maxAgeMonths?: number;
};

export type Pet = {
  id: number;
  name: string;
  species: Species;
  breed: Breed | null;
  ageMonths: number | null;
  status: string;
  pictureCount: number;
};
