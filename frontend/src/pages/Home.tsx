import { UserProfile } from "@/components/UserProfile";
import { ProjectCard } from "@/components/ProjectCard";
import { Button } from "@/components/ui/button";
import { useNavigate, useLocation } from "react-router-dom";
import { LogOut, Settings, Users, Loader2, Ban, Clock } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useEffect, useState } from "react";
import { apiClient } from "@/lib/api";
import { toast } from "sonner";

const Home = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isLoading, isAuthenticated, logout } = useAuth();
  const [projects, setProjects] = useState<any[]>([]);
  const [loadingProjects, setLoadingProjects] = useState(true);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      navigate("/login");
    }
  }, [isLoading, isAuthenticated, navigate]);

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        setLoadingProjects(true);
        const data = await apiClient.getProjects();
        setProjects(data.projects);
      } catch (error: any) {
        console.error('Failed to fetch projects:', error);
        toast.error('Failed to load projects');
      } finally {
        setLoadingProjects(false);
      }
    };

    if (user) {
      fetchProjects();
    }
  }, [user, location.key]);

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  if (isLoading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-16 h-16 animate-spin" />
      </div>
    );
  }

  const userRole = user.role;

  // Check if user is blocked
  const isBlocked = user.is_blocked && user.blocked_until;
  const isCurrentlyBlocked = isBlocked && new Date(user.blocked_until!) > new Date();

  const getTimeRemaining = () => {
    if (!user.blocked_until) return '';
    
    const until = new Date(user.blocked_until);
    const now = new Date();
    const diff = until.getTime() - now.getTime();

    if (diff <= 0) return 'Expired';

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

    if (days > 0) {
      return `${days} day${days > 1 ? 's' : ''} ${hours} hour${hours !== 1 ? 's' : ''}`;
    } else if (hours > 0) {
      return `${hours} hour${hours !== 1 ? 's' : ''} ${minutes} minute${minutes !== 1 ? 's' : ''}`;
    } else {
      return `${minutes} minute${minutes !== 1 ? 's' : ''}`;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="bg-card border-b sticky top-0 z-50">
        <div className="container mx-auto px-6 py-4">
          <div className="flex justify-between items-center">
            <h1 className="text-2xl font-bold">Makina-Bot-Camp</h1>
            <div className="flex gap-2">
              {userRole === "admin" && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => navigate("/admin")}
                >
                  <Settings className="w-4 h-4 mr-2" />
                  Admin
                </Button>
              )}
              {(userRole === "admin" || userRole === "master") && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => navigate("/masters")}
                >
                  <Users className="w-4 h-4 mr-2" />
                  Validations
                </Button>
              )}
              <Button
                variant="ghost"
                size="sm"
                onClick={handleLogout}
              >
                <LogOut className="w-4 h-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-6 py-12">
        <div className="max-w-6xl mx-auto">
          <div className="mb-12">
            <UserProfile 
              name={user.display_name} 
              avatar={user.avatar_url}
              stars={user.stars} 
              role={user.role === 'user' ? 'bot' : user.role} 
            />
          </div>

          <section>
            <h2 className="text-3xl font-bold mb-6">
              {isCurrentlyBlocked ? "Oops..." : "My Projects"}
            </h2>
            {loadingProjects ? (
              <div className="flex justify-center py-12">
                <Loader2 className="w-8 h-8 animate-spin" />
              </div>
            ) : isCurrentlyBlocked ? (
              <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-8 space-y-4">
                <div className="flex items-center justify-center gap-3 mb-4">
                  <div className="w-16 h-16 bg-red-500/20 rounded-full flex items-center justify-center">
                    <Ban className="w-8 h-8 text-red-500" />
                  </div>
                </div>
                <h3 className="text-xl font-semibold text-center text-red-400">
                  Looks like you are banned
                </h3>
                <div className="space-y-3 max-w-2xl mx-auto">
                  <div className="bg-gray-800/50 rounded-lg p-4">
                    <div className="flex items-start gap-3">
                      <Clock className="w-5 h-5 text-blue-400 mt-1 flex-shrink-0" />
                      <div className="space-y-1 flex-1">
                        <p className="text-sm font-medium text-gray-300">Time Remaining</p>
                        <p className="text-lg font-semibold text-white">{getTimeRemaining()}</p>
                        {user.blocked_until && (
                          <p className="text-sm text-gray-400">
                            Until {new Date(user.blocked_until).toLocaleString()}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="bg-gray-800/50 rounded-lg p-4">
                    <p className="text-sm font-medium text-gray-300 mb-2">Reason</p>
                    <p className="text-base text-gray-100 leading-relaxed">
                      {user.blocked_reason || 'No reason provided'}
                    </p>
                  </div>
                </div>
                <div className="text-center mt-6">
                  <p className="text-sm text-yellow-200">
                    If you believe this is a mistake, please contact the platform administrator.
                  </p>
                </div>
              </div>
            ) : projects.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                No projects available yet.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {projects.map((project) => (
                  <ProjectCard 
                    key={project.id} 
                    id={project.id}
                    title={project.title}
                    status={project.user_status}
                    description={project.description}
                    feedback={project.feedback}
                    total_modules={project.total_modules}
                    occupied_modules={project.occupied_modules}
                  />
                ))}
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
};

export default Home;
