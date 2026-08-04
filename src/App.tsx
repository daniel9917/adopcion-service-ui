import { useState } from 'react';
import { Routes, Route } from 'react-router-dom';
import { AppHeader } from './components/AppHeader';
import { PetList } from './components/PetList';
import { PetSearch } from './components/PetSearch';
import { PetDetail } from './components/PetDetail';
import { AdoptionForm } from './components/AdoptionForm';
import { usePets } from './hooks/usePets';
import type { PetFilters } from './types/pet';

function CatalogPage() {
  const [filters, setFilters] = useState<PetFilters>({});
  const { pets, images, loading, error } = usePets(filters);

  return (
    <>
      <AppHeader />
      <PetSearch onSearch={setFilters} currentFilters={filters} />

      {loading && <p className="status">Loading pets...</p>}
      {error && <p className="status error">{error}</p>}
      {!loading && !error && pets.length === 0 && <p className="status">No pets match your search.</p>}

      {!loading && !error && pets.length > 0 && <PetList pets={pets} images={images} />}
    </>
  );
}

function App() {
  return (
    <div className="page">
      <Routes>
        <Route path="/" element={<CatalogPage />} />
        <Route path="/pets/:petId" element={<PetDetail />} />
        <Route path="/pets/:petId/adopt" element={<AdoptionForm />} />
      </Routes>
    </div>
  );
}

export default App;
