import { Link, useLocation } from 'react-router-dom';
import { ClipboardList, Inbox, LogOut, PawPrint } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export function Navbar() {
  const { isAuthenticated, session, logout, openLoginModal } = useAuth();
  const location = useLocation();

  return (
    <nav className="navbar">
      <div className="navbarInner">
        <Link to="/" className="navbarBrand">
          <PawPrint className="navbarBrandIcon" />
          <span>Adoption Service</span>
        </Link>

        <div className="navbarLinks">
          <Link to="/" className="navbarLink">
            Browse pets
          </Link>

          {isAuthenticated ? (
            <div className="navbarUser">
              {session?.userType === 'ORGANIZATION' ? (
                <Link to="/admin/applications" className="navbarLink">
                  <ClipboardList className="btnIcon" /> Applications
                </Link>
              ) : (
                <Link to="/my-applications" className="navbarLink">
                  <Inbox className="btnIcon" /> My applications
                </Link>
              )}
              <span className="navbarUserName">{session?.name}</span>
              <button type="button" className="btnSecondary navbarLogout" onClick={logout}>
                <LogOut className="btnIcon" /> Log out
              </button>
            </div>
          ) : (
            <>
              <button
                type="button"
                className="btnSecondary"
                onClick={() => openLoginModal(location.pathname)}
              >
                Sign in
              </button>
              <Link to="/register" className="btnPrimary navbarSignup">
                Sign up
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
