import { AppHeader } from './components/AppHeader';
import { PetList } from './components/PetList';
import { usePets } from './hooks/usePets';

function App() {
  const { pets, images, loading, error } = usePets();

  return (
    <div className="page">
      <AppHeader />

      {loading && <p className="status">Loading pets...</p>}
      {error && <p className="status error">{error}</p>}
      {!loading && !error && pets.length === 0 && <p className="status">No pets are currently available.</p>}

      {!loading && !error && pets.length > 0 && <PetList pets={pets} images={images} />}
    </div>
  );
}

export default App;
