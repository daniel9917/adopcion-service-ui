export type Species = 'FELINE' | 'CANINE';

export type Breed =
  | 'SIAMESE' | 'PERSIAN' | 'MAINE_COON' | 'RAGDOLL' | 'BENGAL'
  | 'BRITISH_SHORTHAIR' | 'ABYSSINIAN' | 'RUSSIAN_BLUE'
  | 'LABRADOR' | 'GERMAN_SHEPHERD' | 'POODLE' | 'BULLDOG'
  | 'BEAGLE' | 'GOLDEN_RETRIEVER' | 'FRENCH_BULLDOG' | 'MIXED';

export type PetSex = 'MALE' | 'FEMALE' | 'UNKNOWN';

export type PetFilters = {
  species?: Species;
  breed?: Breed;
  sex?: PetSex;
  minAgeMonths?: number;
  maxAgeMonths?: number;
};

export type Pet = {
  id: number;
  name: string;
  species: Species;
  breed: Breed | null;
  sex: PetSex;
  ageMonths: number | null;
  description: string | null;
  status: string;
  pictureCount: number;
  firstPictureId: number | null;
};
