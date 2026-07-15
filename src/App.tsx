import { useState } from 'react';
import { AppHeader } from './components/AppHeader';
import { PetList } from './components/PetList';
import { PetSearch } from './components/PetSearch';
import { usePets } from './hooks/usePets';
import type { PetFilters } from './types/pet';

function App() {
  const [filters, setFilters] = useState<PetFilters>({});
  const { pets, images, loading, error } = usePets(filters);

  return (
    <div className="page">
      <AppHeader />
      <PetSearch onSearch={setFilters} currentFilters={filters} />

      {loading && <p className="status">Loading pets...</p>}
      {error && <p className="status error">{error}</p>}
      {!loading && !error && pets.length === 0 && <p className="status">No pets match your search.</p>}

      {!loading && !error && pets.length > 0 && <PetList pets={pets} images={images} />}
    </div>
  );
}

export default App;
