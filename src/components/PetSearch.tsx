import { useState } from 'react';
import type { Breed, PetFilters, PetSex, Species } from '../types/pet';

const FELINE_BREEDS: Breed[] = [
  'SIAMESE', 'PERSIAN', 'MAINE_COON', 'RAGDOLL', 'BENGAL',
  'BRITISH_SHORTHAIR', 'ABYSSINIAN', 'RUSSIAN_BLUE',
];

const CANINE_BREEDS: Breed[] = [
  'LABRADOR', 'GERMAN_SHEPHERD', 'POODLE', 'BULLDOG',
  'BEAGLE', 'GOLDEN_RETRIEVER', 'FRENCH_BULLDOG',
];

function breedsForSpecies(species: Species | undefined): Breed[] {
  if (species === 'FELINE') return FELINE_BREEDS;
  if (species === 'CANINE') return CANINE_BREEDS;
  return [...FELINE_BREEDS, 'MIXED', ...CANINE_BREEDS];
}

function formatBreed(breed: Breed): string {
  return breed
    .toLowerCase()
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

type PetSearchProps = {
  onSearch: (filters: PetFilters) => void;
  currentFilters: PetFilters;
};

export function PetSearch({ onSearch, currentFilters }: PetSearchProps) {
  const [species, setSpecies] = useState<Species | ''>(() => currentFilters.species ?? '');
  const [breed, setBreed] = useState<Breed | ''>(() => currentFilters.breed ?? '');
  const [sex, setSex] = useState<PetSex | ''>(() => currentFilters.sex ?? '');
  const [minAge, setMinAge] = useState<string>(() => currentFilters.minAgeMonths != null ? String(currentFilters.minAgeMonths) : '');
  const [maxAge, setMaxAge] = useState<string>(() => currentFilters.maxAgeMonths != null ? String(currentFilters.maxAgeMonths) : '');

  const availableBreeds = breedsForSpecies(species || undefined);

  function handleSpeciesChange(e: React.ChangeEvent<HTMLSelectElement>) {
    const value = e.target.value as Species | '';
    setSpecies(value);
    setBreed('');
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const filters: PetFilters = {};
    if (species) filters.species = species as Species;
    if (breed) filters.breed = breed as Breed;
    if (sex) filters.sex = sex as PetSex;
    if (minAge !== '') filters.minAgeMonths = Number(minAge);
    if (maxAge !== '') filters.maxAgeMonths = Number(maxAge);
    onSearch(filters);
  }

  function handleClear() {
    setSpecies('');
    setBreed('');
    setSex('');
    setMinAge('');
    setMaxAge('');
    onSearch({});
  }

  return (
    <form className="searchBar" onSubmit={handleSubmit}>
      <div className="searchField">
        <label htmlFor="species">Species</label>
        <select id="species" value={species} onChange={handleSpeciesChange}>
          <option value="">All</option>
          <option value="FELINE">Feline</option>
          <option value="CANINE">Canine</option>
        </select>
      </div>

      <div className="searchField">
        <label htmlFor="breed">Breed</label>
        <select id="breed" value={breed} onChange={(e) => setBreed(e.target.value as Breed | '')}>
          <option value="">All</option>
          {availableBreeds.map((b) => (
            <option key={b} value={b}>{formatBreed(b)}</option>
          ))}
        </select>
      </div>

      <div className="searchField">
        <label htmlFor="sex">Sex</label>
        <select id="sex" value={sex} onChange={(e) => setSex(e.target.value as PetSex | '')}>
          <option value="">All</option>
          <option value="MALE">Male</option>
          <option value="FEMALE">Female</option>
          <option value="UNKNOWN">Unknown</option>
        </select>
      </div>

      <div className="searchField">
        <label htmlFor="minAge">Min Age (months)</label>
        <input
          id="minAge"
          type="number"
          min={0}
          placeholder="Min"
          value={minAge}
          onChange={(e) => setMinAge(e.target.value)}
        />
      </div>

      <div className="searchField">
        <label htmlFor="maxAge">Max Age (months)</label>
        <input
          id="maxAge"
          type="number"
          min={0}
          placeholder="Max"
          value={maxAge}
          onChange={(e) => setMaxAge(e.target.value)}
        />
      </div>

      <div className="searchActions">
        <button type="submit" className="btnPrimary">Search</button>
        <button type="button" className="btnSecondary" onClick={handleClear}>Clear</button>
      </div>
    </form>
  );
}
