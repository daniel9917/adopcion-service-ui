import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import type { UserType } from '../types/auth';

type RequireRoleProps = {
  userType: UserType;
  children: ReactNode;
};

export function RequireRole({ userType, children }: RequireRoleProps) {
  const { isAuthenticated, session } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  if (session?.userType !== userType) {
    return (
      <div className="accessDenied">
        <ShieldAlert className="accessDeniedIcon" />
        <h1>Access denied</h1>
        <p>You do not have permission to view this page.</p>
      </div>
    );
  }

  return <>{children}</>;
}
