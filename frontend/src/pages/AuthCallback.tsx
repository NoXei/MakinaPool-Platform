import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { apiClient } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import { Loader2 } from 'lucide-react';

const AuthCallback = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { refreshUser } = useAuth();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const handleCallback = async () => {
      try {
        const token = searchParams.get('token');
        const error = searchParams.get('error');

        if (error) {
          setError(decodeURIComponent(error));
          setTimeout(() => {
            navigate('/');
          }, 3000);
          return;
        }

        if (!token) {
          setError('No authentication token received');
          setTimeout(() => {
            navigate('/');
          }, 3000);
          return;
        }

        // Store token
        apiClient.setToken(token);
        
        // Clear stored state
        localStorage.removeItem('oauth_state');
        
        // Refresh user data
        const userData = await refreshUser();
        
        // Redirect based on user role
        if (userData?.role === 'admin') {
          navigate('/admin');
        } else {
          navigate('/home');
        }
      } catch (err: any) {
        console.error('Authentication error:', err);
        setError(err.message || 'Authentication failed');
        setTimeout(() => {
          navigate('/');
        }, 3000);
      }
    };

    handleCallback();
  }, [searchParams, navigate, refreshUser]);

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-destructive mb-4">Authentication Error</h1>
          <p className="text-muted-foreground">{error}</p>
          <p className="text-sm text-muted-foreground mt-2">Redirecting to login...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="text-center">
        <Loader2 className="w-16 h-16 animate-spin mx-auto mb-4" />
        <h1 className="text-2xl font-bold mb-2">Authenticating...</h1>
        <p className="text-muted-foreground">Please wait while we log you in</p>
      </div>
    </div>
  );
};

export default AuthCallback;
