import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Code2, Loader2, ChevronDown } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useEffect, useState } from "react";
import { useToast } from "@/hooks/use-toast";

const Login = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { login, loginLocal, isAuthenticated, isLoading, user } = useAuth();
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    // Check for blocked status in URL
    const blocked = searchParams.get('blocked');
    const blockedUntil = searchParams.get('blocked_until');
    const blockedReason = searchParams.get('blocked_reason');
    
    if (blocked === 'true' && blockedUntil) {
      navigate(`/blocked?blocked_until=${encodeURIComponent(blockedUntil)}&blocked_reason=${encodeURIComponent(blockedReason || '')}`);
      return;
    }

    // Check for error in URL
    const error = searchParams.get('error');
    if (error) {
      toast({
        title: "Authentication Failed",
        description: decodeURIComponent(error),
        variant: "destructive",
      });
    }
  }, [searchParams, toast, navigate]);

  useEffect(() => {
    if (isAuthenticated && !isLoading && user) {
      // Redirect based on user role
      if (user.role === 'admin') {
        navigate("/admin");
      } else {
        navigate("/home");
      }
    }
  }, [isAuthenticated, isLoading, user, navigate]);

  const handleLogin = async () => {
    try {
      setIsLoggingIn(true);
      await login();
    } catch (error: any) {
      console.error('Login error:', error);
      
      // Check if it's a configuration error
      let errorMessage = error.message || "Failed to initiate login. Please try again.";
      let errorTitle = "Login Failed";
      
      if (error.message?.includes('not configured') || error.message?.includes('503')) {
        errorTitle = "42 OAuth Not Configured";
        errorMessage = "42 OAuth credentials are not configured. Please use the Admin Login below or configure OAuth credentials in backend/.env";
      }
      
      toast({
        title: errorTitle,
        description: errorMessage,
        variant: "destructive",
      });
      setIsLoggingIn(false);
    }
  };

  const handleLocalLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setIsLoggingIn(true);
      await loginLocal(username, password);
      // Don't navigate here - let the auth context handle it
    } catch (error: any) {
      console.error('Local login error:', error);
      
      // Check if user is blocked
      if (error.message?.includes('blocked')) {
        // Error message should be JSON from the backend
        try {
          const errorData = JSON.parse(error.message);
          if (errorData.blocked) {
            navigate(`/blocked?blocked_until=${encodeURIComponent(errorData.blocked_until)}&blocked_reason=${encodeURIComponent(errorData.blocked_reason || '')}`);
            return;
          }
        } catch {
          // If not JSON, show generic message
        }
      }
      
      toast({
        title: "Login Failed",
        description: error.message || "Invalid username or password.",
        variant: "destructive",
      });
      setIsLoggingIn(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-16 h-16 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md border-2">
        <CardHeader className="text-center space-y-4">
          <div className="mx-auto w-16 h-16 bg-primary rounded-lg flex items-center justify-center">
            <Code2 className="w-10 h-10 text-primary-foreground" />
          </div>
          <CardTitle className="text-3xl font-bold">Makina-Master Integration Platform</CardTitle>
          <CardDescription className="text-base">
            Sign in to access the platform
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <Button 
            onClick={handleLogin}
            className="w-full h-12 text-base font-semibold"
            size="lg"
            disabled={isLoggingIn}
          >
            {isLoggingIn ? (
              <>
                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                Redirecting...
              </>
            ) : (
              "Login with 42"
            )}
          </Button>

          <Collapsible open={isAdminOpen} onOpenChange={setIsAdminOpen}>
            <CollapsibleTrigger asChild>
              <Button 
                variant="ghost" 
                className="w-full flex items-center justify-center gap-2"
                type="button"
              >
                <span className="text-sm text-muted-foreground">Admin Login</span>
                <ChevronDown 
                  className={`w-4 h-4 transition-transform ${isAdminOpen ? 'rotate-180' : ''}`} 
                />
              </Button>
            </CollapsibleTrigger>
            <CollapsibleContent className="pt-4">
              <form onSubmit={handleLocalLogin} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="username">Username</Label>
                  <Input
                    id="username"
                    type="text"
                    placeholder="Master"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    disabled={isLoggingIn}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <Input
                    id="password"
                    type="password"
                    placeholder="••••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    disabled={isLoggingIn}
                  />
                </div>
                <Button
                  type="submit"
                  className="w-full"
                  disabled={isLoggingIn || !username || !password}
                >
                  {isLoggingIn ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Logging in...
                    </>
                  ) : (
                    "Login"
                  )}
                </Button>
              </form>
            </CollapsibleContent>
          </Collapsible>
        </CardContent>
      </Card>
    </div>
  );
};

export default Login;
