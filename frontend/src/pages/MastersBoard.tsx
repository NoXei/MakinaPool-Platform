import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, CheckCircle, XCircle, MessageSquare, Loader2, Users, ClipboardCheck } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Textarea } from "@/components/ui/textarea";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import { apiClient } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const MastersBoard = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [moduleSubmissions, setModuleSubmissions] = useState<any[]>([]);
  const [projectSubmissions, setProjectSubmissions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [moduleFeedback, setModuleFeedback] = useState<Record<string, { passed: boolean; feedback: string }>>({});
  const [projectFeedback, setProjectFeedback] = useState<Record<string, { passed: boolean; feedback: string }>>({});
  const [processing, setProcessing] = useState<Record<string, boolean>>({});
  const [activeTab, setActiveTab] = useState<string>("modules");

  useEffect(() => {
    fetchSubmissions();
  }, []);

  const fetchSubmissions = async () => {
    try {
      const [modulesData, projectsData] = await Promise.all([
        apiClient.getModuleSubmissions(),
        apiClient.getProjectSubmissions()
      ]);
      
      setModuleSubmissions(modulesData.submissions || []);
      setProjectSubmissions(projectsData.submissions || []);
      
      // Initialize feedback for modules
      const initialModuleFeedback: Record<string, { passed: boolean; feedback: string }> = {};
      (modulesData.submissions || []).forEach((sub: any) => {
        initialModuleFeedback[sub.module_id] = { passed: true, feedback: '' };
      });
      setModuleFeedback(initialModuleFeedback);

      // Initialize feedback for projects
      const initialProjectFeedback: Record<string, { passed: boolean; feedback: string }> = {};
      (projectsData.submissions || []).forEach((sub: any) => {
        initialProjectFeedback[sub.project_id] = { passed: true, feedback: '' };
      });
      setProjectFeedback(initialProjectFeedback);
    } catch (error: any) {
      console.error('Failed to fetch submissions:', error);
      toast.error('Failed to load submissions');
    } finally {
      setLoading(false);
    }
  };

  const handleModuleValidation = async (moduleId: string) => {
    const feedback = moduleFeedback[moduleId];
    
    if (!feedback.passed && !feedback.feedback.trim()) {
      toast.error('Please provide feedback for rejection');
      return;
    }

    setProcessing({ ...processing, [moduleId]: true });
    try {
      await apiClient.validateModule(moduleId, feedback.passed, feedback.feedback);
      
      if (feedback.passed) {
        toast.success('Module validated! User earned 1 star ⭐');
      } else {
        toast.success('Module rejected. User has 2-day timeout before resubmission.');
      }
      
      await fetchSubmissions();
    } catch (error: any) {
      console.error('Failed to validate module:', error);
      toast.error(error.message || 'Failed to validate module');
    } finally {
      setProcessing({ ...processing, [moduleId]: false });
    }
  };

  const handleProjectValidation = async (projectId: string) => {
    const feedback = projectFeedback[projectId];
    
    if (!feedback.passed && !feedback.feedback.trim()) {
      toast.error('Please provide feedback for rejection');
      return;
    }

    setProcessing({ ...processing, [projectId]: true });
    try {
      await apiClient.validateProject(projectId, feedback.passed, feedback.feedback);
      
      if (feedback.passed) {
        toast.success('Project showcase validated! Bonus star awarded to all team members. 🎉');
      } else {
        toast.success('Project showcase rejected. Team can resubmit after improvements.');
      }
      
      await fetchSubmissions();
    } catch (error: any) {
      console.error('Failed to validate project:', error);
      toast.error(error.message || 'Failed to validate project');
    } finally {
      setProcessing({ ...processing, [projectId]: false });
    }
  };

  const toggleModulePass = (moduleId: string) => {
    setModuleFeedback(prev => ({
      ...prev,
      [moduleId]: {
        ...prev[moduleId],
        passed: !prev[moduleId].passed
      }
    }));
  };

  const toggleProjectPass = (projectId: string) => {
    setProjectFeedback(prev => ({
      ...prev,
      [projectId]: {
        ...prev[projectId],
        passed: !prev[projectId].passed
      }
    }));
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="bg-card border-b sticky top-0 z-50">
        <div className="container mx-auto px-6 py-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold">Masters Board</h1>
              <p className="text-sm text-muted-foreground">
                {loading ? 'Loading...' : 
                  `${moduleSubmissions.length} module${moduleSubmissions.length !== 1 ? 's' : ''} • ` +
                  `${projectSubmissions.length} project${projectSubmissions.length !== 1 ? 's' : ''} pending`
                }
              </p>
            </div>
            <div className="flex gap-2">
              {user?.role === 'admin' && (
                <Button variant="ghost" onClick={() => navigate("/admin")}>
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back to Dashboard
                </Button>
              )}
              <Button variant="ghost" onClick={() => navigate("/home")}>
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Home
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-6 py-8">
        <div className="max-w-6xl mx-auto">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-2 mb-6">
              <TabsTrigger value="modules" className="flex gap-2">
                <ClipboardCheck className="w-4 h-4" />
                Module Submissions ({moduleSubmissions.length})
              </TabsTrigger>
              <TabsTrigger value="projects" className="flex gap-2">
                <Users className="w-4 h-4" />
                Project Showcases ({projectSubmissions.length})
              </TabsTrigger>
            </TabsList>

            <TabsContent value="modules" className="space-y-6">
              {loading ? (
                <div className="flex justify-center py-12">
                  <Loader2 className="w-16 h-16 animate-spin" />
                </div>
              ) : moduleSubmissions.length === 0 ? (
                <Card className="glass">
                  <CardContent className="py-16 text-center">
                    <CheckCircle className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
                    <h3 className="text-xl font-semibold mb-2">No pending module submissions</h3>
                    <p className="text-muted-foreground">
                      All individual modules have been validated.
                    </p>
                  </CardContent>
                </Card>
              ) : (
                moduleSubmissions.map((submission) => {
                  const feedback = moduleFeedback[submission.module_id] || { passed: true, feedback: '' };
                  const userInitials = submission.user_name
                    ?.split(" ")
                    .map((n: string) => n[0])
                    .join("")
                    .toUpperCase() || submission.user_login?.substring(0, 2).toUpperCase() || "?";

                  return (
                    <Card key={submission.module_id} className="border-2">
                      <CardHeader>
                        <div className="flex items-center gap-4">
                          <Avatar className="w-16 h-16 border-2 border-border">
                            <AvatarImage src={submission.user_avatar} />
                            <AvatarFallback className="bg-primary/10 text-xl">
                              {userInitials}
                            </AvatarFallback>
                          </Avatar>
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="font-mono text-sm text-muted-foreground">
                                #{submission.display_order}
                              </span>
                              <CardTitle className="text-xl">{submission.module_title}</CardTitle>
                            </div>
                            <CardDescription>
                              By {submission.user_name || submission.user_login} •
                              Project: {submission.project_title}
                            </CardDescription>
                            <p className="text-xs text-muted-foreground mt-1">
                              Submitted {new Date(submission.submitted_at).toLocaleString()}
                            </p>
                          </div>
                          <div className="text-right">
                            <div className="text-sm text-muted-foreground">Reward</div>
                            <div className="text-2xl font-bold">⭐ 1 star</div>
                          </div>
                        </div>
                      </CardHeader>

                      <CardContent className="space-y-4">
                        <div className="flex items-center gap-4 p-4 bg-muted rounded-lg">
                          <Button
                            variant={feedback.passed ? "default" : "outline"}
                            onClick={() => toggleModulePass(submission.module_id)}
                            className="flex-1"
                          >
                            <CheckCircle className="w-4 h-4 mr-2" />
                            Pass
                          </Button>
                          <Button
                            variant={!feedback.passed ? "destructive" : "outline"}
                            onClick={() => toggleModulePass(submission.module_id)}
                            className="flex-1"
                          >
                            <XCircle className="w-4 h-4 mr-2" />
                            Reject
                          </Button>
                        </div>

                        <div>
                          <label className="text-sm font-medium mb-2 block">
                            Feedback {!feedback.passed && <span className="text-destructive">*</span>}
                          </label>
                          <Textarea
                            placeholder={feedback.passed ? "Optional feedback..." : "Required feedback for rejection..."}
                            value={feedback.feedback}
                            onChange={(e) => setModuleFeedback(prev => ({
                              ...prev,
                              [submission.module_id]: { ...prev[submission.module_id], feedback: e.target.value }
                            }))}
                            className="min-h-[100px]"
                          />
                        </div>

                        <Button
                          onClick={() => handleModuleValidation(submission.module_id)}
                          className="w-full h-12 text-lg"
                          disabled={processing[submission.module_id]}
                        >
                          {processing[submission.module_id] ? (
                            <>
                              <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                              Validating...
                            </>
                          ) : (
                            <>
                              <CheckCircle className="w-5 h-5 mr-2" />
                              Submit Validation
                            </>
                          )}
                        </Button>
                      </CardContent>
                    </Card>
                  );
                })
              )}
            </TabsContent>

            <TabsContent value="projects" className="space-y-6">
              {loading ? (
                <div className="flex justify-center py-12">
                  <Loader2 className="w-16 h-16 animate-spin" />
                </div>
              ) : projectSubmissions.length === 0 ? (
                <Card className="glass">
                  <CardContent className="py-16 text-center">
                    <Users className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
                    <h3 className="text-xl font-semibold mb-2">No project showcases pending</h3>
                    <p className="text-muted-foreground">
                      Project showcases appear here after all 6 modules are validated.
                    </p>
                  </CardContent>
                </Card>
              ) : (
                projectSubmissions.map((submission) => {
                  const feedback = projectFeedback[submission.project_id] || { passed: true, feedback: '' };

                  return (
                    <Card key={submission.project_id} className="border-2">
                      <CardHeader>
                        <div className="flex items-center gap-4">
                          <Users className="w-16 h-16 text-primary p-3 bg-primary/10 rounded-lg" />
                          <div className="flex-1">
                            <CardTitle className="text-2xl">{submission.project_title}</CardTitle>
                            <CardDescription>
                              {submission.category && (
                                <span className="capitalize">{submission.category} • </span>
                              )}
                              All modules validated
                            </CardDescription>
                            <p className="text-xs text-muted-foreground mt-1">
                              Submitted {new Date(submission.submitted_at).toLocaleString()}
                            </p>
                          </div>
                        </div>
                      </CardHeader>

                      <CardContent className="space-y-4">
                        <div className="bg-muted p-4 rounded-lg">
                          <h4 className="font-semibold mb-3 flex items-center gap-2">
                            <Users className="w-4 h-4" />
                            Team Members
                          </h4>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                            {submission.team_members?.map((member: any) => (
                              <div key={member.user_id} className="flex items-center gap-2 p-2 bg-background rounded border">
                                <Avatar className="h-8 w-8">
                                  <AvatarImage src={member.user_avatar} />
                                  <AvatarFallback className="text-xs">
                                    {member.user_name?.substring(0, 2).toUpperCase() || '??'}
                                  </AvatarFallback>
                                </Avatar>
                                <div className="flex-1 min-w-0">
                                  <p className="text-sm font-medium truncate">{member.user_name || member.user_login}</p>
                                  <p className="text-xs text-muted-foreground truncate">#{member.display_order} {member.module_title}</p>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div className="flex items-center gap-4 p-4 bg-muted rounded-lg">
                          <Button
                            variant={feedback.passed ? "default" : "outline"}
                            onClick={() => toggleProjectPass(submission.project_id)}
                            className="flex-1"
                          >
                            <CheckCircle className="w-4 h-4 mr-2" />
                            Pass Showcase
                          </Button>
                          <Button
                            variant={!feedback.passed ? "destructive" : "outline"}
                            onClick={() => toggleProjectPass(submission.project_id)}
                            className="flex-1"
                          >
                            <XCircle className="w-4 h-4 mr-2" />
                            Reject Showcase
                          </Button>
                        </div>

                        <div>
                          <label className="text-sm font-medium mb-2 block">
                            Feedback {!feedback.passed && <span className="text-destructive">*</span>}
                          </label>
                          <Textarea
                            placeholder={feedback.passed ? "Optional feedback on the integrated project..." : "Required feedback for rejection..."}
                            value={feedback.feedback}
                            onChange={(e) => setProjectFeedback(prev => ({
                              ...prev,
                              [submission.project_id]: { ...prev[submission.project_id], feedback: e.target.value }
                            }))}
                            className="min-h-[100px]"
                          />
                        </div>

                        <Button
                          onClick={() => handleProjectValidation(submission.project_id)}
                          className="w-full h-12 text-lg"
                          disabled={processing[submission.project_id]}
                        >
                          {processing[submission.project_id] ? (
                            <>
                              <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                              Validating...
                            </>
                          ) : (
                            <>
                              <CheckCircle className="w-5 h-5 mr-2" />
                              Submit Validation
                            </>
                          )}
                        </Button>
                      </CardContent>
                    </Card>
                  );
                })
              )}
            </TabsContent>
          </Tabs>
        </div>
      </main>
    </div>
  );
};

export default MastersBoard;
