import { useState } from 'react';
import { Routes, Route, useNavigate } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { AppHeader } from './components/AppHeader';
import { PetList } from './components/PetList';
import { PetSearch } from './components/PetSearch';
import { PetDetail } from './components/PetDetail';
import { AdoptionForm } from './components/AdoptionForm';
import { LoginModal } from './components/LoginModal';
import { RegisterForm } from './components/RegisterForm';
import { ApplicationsDashboardPage } from './components/ApplicationsDashboardPage';
import { MyApplicationsPage } from './components/MyApplicationsPage';
import { ApplicationDetailPage } from './components/ApplicationDetailPage';
import { useAuth } from './context/AuthContext';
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
  const { loginModalOpen, closeLoginModal, loginPendingPath } = useAuth();
  const navigate = useNavigate();

  function handleLoginSuccess() {
    const pendingPath = loginPendingPath;
    closeLoginModal();
    if (pendingPath) navigate(pendingPath);
  }

  return (
    <>
      <Navbar />
      <div className="page">
        <Routes>
          <Route path="/" element={<CatalogPage />} />
          <Route path="/pets/:petId" element={<PetDetail />} />
          <Route path="/pets/:petId/adopt" element={<AdoptionForm />} />
          <Route path="/register" element={<RegisterForm />} />
          <Route path="/admin/applications" element={<ApplicationsDashboardPage />} />
          <Route path="/my-applications" element={<MyApplicationsPage />} />
          <Route path="/applications/:applicationId" element={<ApplicationDetailPage />} />
        </Routes>
      </div>
      <LoginModal open={loginModalOpen} onClose={closeLoginModal} onSuccess={handleLoginSuccess} />
    </>
  );
}

export default App;
