import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRole?: 'buyer' | 'seller' | 'admin';
}

export default function ProtectedRoute({ children, requiredRole }: ProtectedRouteProps) {
  const { user, profile, loading, initialized } = useAuthStore();
  const navigate = useNavigate();

  useEffect(() => {
    // Wait for initialization
    if (!initialized || loading) return;

    // Not authenticated - redirect to sign in
    if (!user) {
      navigate('/signin', { replace: true });
      return;
    }

    // No profile - something went wrong
    if (!profile) {
      console.error('User authenticated but no profile found');
      navigate('/signin', { replace: true });
      return;
    }

    // Check role if required
    if (requiredRole && profile.role !== requiredRole) {
      // Redirect to appropriate dashboard
      if (profile.role === 'admin') {
        navigate('/adminentry/dashboard', { replace: true });
      } else if (profile.role === 'seller') {
        navigate('/seller/dashboard', { replace: true });
      } else {
        navigate('/buyer/dashboard', { replace: true });
      }
    }
  }, [user, profile, loading, initialized, requiredRole, navigate]);

  // Show loading while checking auth
  if (!initialized || loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  // Not authenticated
  if (!user || !profile) {
    return null;
  }

  // Role mismatch
  if (requiredRole && profile.role !== requiredRole) {
    return null;
  }

  return <>{children}</>;
}
