import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiClient, User } from '@/lib/api';
import { WelcomeCard } from '@/components/WelcomeCard';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: () => Promise<void>;
  loginLocal: (username: string, password: string) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<User | null>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showWelcome, setShowWelcome] = useState(false);

  const refreshUser = async () => {
    try {
      const token = apiClient.getToken();
      if (!token) {
        setUser(null);
        setIsLoading(false);
        return null;
      }

      const { user: userData } = await apiClient.getCurrentUser();
      setUser(userData);
      
      // Show welcome card if first login not completed
      if (userData && !userData.first_login_completed) {
        setShowWelcome(true);
      }
      
      return userData;
    } catch (error: any) {
      console.error('Failed to fetch user:', error);
      
      // Check if user is blocked
      if (error.message?.includes('blocked')) {
        try {
          const response = await fetch('/api/auth/me', {
            headers: {
              'Authorization': `Bearer ${apiClient.getToken()}`
            }
          });
          const errorData = await response.json();
          
          if (errorData.blocked) {
            apiClient.clearToken();
            setUser(null);
            const params = new URLSearchParams({
              blocked_until: errorData.blocked_until,
              blocked_reason: errorData.blocked_reason || 'No reason provided'
            });
            window.location.href = `/blocked?${params.toString()}`;
            return null;
          }
        } catch {
          // Fallback if parsing fails
        }
      }
      
      apiClient.clearToken();
      setUser(null);
      return null;
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    refreshUser();
  }, []);

  const login = async () => {
    try {
      const { authUrl, state } = await apiClient.getLoginUrl();
      // Store state in localStorage for validation after redirect
      localStorage.setItem('oauth_state', state);
      // Redirect to 42 OAuth
      window.location.href = authUrl;
    } catch (error) {
      console.error('Login failed:', error);
      throw error;
    }
  };

  const loginLocal = async (username: string, password: string) => {
    try {
      const { token, user: userData } = await apiClient.loginLocal(username, password);
      apiClient.setToken(token);
      setUser(userData);
      
      // Show welcome card if first login not completed
      if (userData && !userData.first_login_completed) {
        setShowWelcome(true);
      }
    } catch (error) {
      console.error('Local login failed:', error);
      throw error;
    }
  };

  const logout = () => {
    apiClient.clearToken();
    setUser(null);
    setShowWelcome(false);
    localStorage.removeItem('oauth_state');
  };

  const handleWelcomeClose = async () => {
    try {
      await apiClient.completeFirstLogin();
      setShowWelcome(false);
      
      // Update user state
      if (user) {
        setUser({ ...user, first_login_completed: true });
      }
    } catch (error) {
      console.error('Failed to complete first login:', error);
      // Still close the dialog even if API call fails
      setShowWelcome(false);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: !!user,
        login,
        loginLocal,
        logout,
        refreshUser,
      }}
    >
      {children}
      {user && showWelcome && (
        <WelcomeCard 
          open={showWelcome} 
          onClose={handleWelcomeClose}
          userName={user.display_name || user.login42}
        />
      )}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
