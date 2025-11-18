import { UserProfile } from "@/components/UserProfile";
import { ProjectCard } from "@/components/ProjectCard";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { LogOut, Settings, Users, Loader2 } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useEffect } from "react";

const mockProjects = [
  {
    id: "1",
    title: "Libft",
    status: "validated" as const,
    description: "Your first C library",
  },
  {
    id: "2",
    title: "ft_printf",
    status: "validated" as const,
    description: "Recode printf function",
  },
  {
    id: "3",
    title: "get_next_line",
    status: "submitted" as const,
    description: "Reading a line from a file descriptor",
  },
  {
    id: "4",
    title: "Born2beroot",
    status: "not_submitted" as const,
    description: "System administration basics",
  },
  {
    id: "5",
    title: "so_long",
    status: "not_submitted" as const,
    description: "2D game with minilibX",
  },
  {
    id: "6",
    title: "push_swap",
    status: "not_submitted" as const,
    description: "Sorting algorithm project",
  },
];

const Home = () => {
  const navigate = useNavigate();
  const { user, isLoading, isAuthenticated, logout } = useAuth();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      navigate("/");
    }
  }, [isLoading, isAuthenticated, navigate]);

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

  return (
    <div className="min-h-screen bg-background">
      <header className="bg-card border-b sticky top-0 z-50">
        <div className="container mx-auto px-6 py-4">
          <div className="flex justify-between items-center">
            <h1 className="text-2xl font-bold">42 Evaluation</h1>
            <div className="flex gap-2">
              {(userRole === "admin" || userRole === "master") && (
                <>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => navigate("/admin")}
                  >
                    <Settings className="w-4 h-4 mr-2" />
                    Admin
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => navigate("/masters")}
                  >
                    <Users className="w-4 h-4 mr-2" />
                    Validations
                  </Button>
                </>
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
              role={user.role === 'user' ? 'pooler' : user.role} 
            />
          </div>

          <section>
            <h2 className="text-3xl font-bold mb-6">My Projects</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {mockProjects.map((project) => (
                <ProjectCard key={project.id} {...project} />
              ))}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
};

export default Home;
