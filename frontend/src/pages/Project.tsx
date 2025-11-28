import { useParams, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ModuleCard } from "@/components/ModuleCard";
import { ProjectTeamStatus } from "@/components/ProjectTeamStatus";
import { ArrowLeft, Loader2, Users, BookOpen } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useEffect, useState } from "react";
import { apiClient } from "@/lib/api";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import ReactMarkdown from "react-markdown";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

const Project = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, refreshUser } = useAuth();
  const [project, setProject] = useState<any>(null);
  const [modules, setModules] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [selectedModule, setSelectedModule] = useState<{id: string, action: string} | null>(null);

  useEffect(() => {
    fetchProjectData();
  }, [id]);

  const fetchProjectData = async () => {
    if (!id) return;
    
    try {
      setLoading(true);
      const [projectData, modulesData] = await Promise.all([
        apiClient.getProject(id),
        apiClient.getProjectModules(id)
      ]);
      
      setProject(projectData.project);
      setModules(modulesData.modules);
    } catch (error: any) {
      console.error('Failed to fetch project data:', error);
      toast.error('Failed to load project');
    } finally {
      setLoading(false);
    }
  };

  const handleSubscribe = (moduleId: string) => {
    setSelectedModule({ id: moduleId, action: 'subscribe' });
  };

  const confirmSubscribe = async () => {
    if (!selectedModule) return;

    setActionLoading(true);
    try {
      await apiClient.subscribeToModule(selectedModule.id);
      toast.success('Successfully subscribed to module!');
      await Promise.all([fetchProjectData(), refreshUser()]);
    } catch (error: any) {
      console.error('Failed to subscribe:', error);
      toast.error(error.message || 'Failed to subscribe to module');
    } finally {
      setActionLoading(false);
      setSelectedModule(null);
    }
  };

  const handleUnsubscribe = (moduleId: string) => {
    setSelectedModule({ id: moduleId, action: 'unsubscribe' });
  };

  const confirmUnsubscribe = async () => {
    if (!selectedModule) return;

    setActionLoading(true);
    try {
      await apiClient.unsubscribeFromModule(selectedModule.id);
      toast.success('Successfully unsubscribed from module');
      await Promise.all([fetchProjectData(), refreshUser()]);
    } catch (error: any) {
      console.error('Failed to unsubscribe:', error);
      toast.error(error.message || 'Failed to unsubscribe from module');
    } finally {
      setActionLoading(false);
      setSelectedModule(null);
    }
  };

  const handleSubmit = (moduleId: string) => {
    setSelectedModule({ id: moduleId, action: 'submit' });
  };

  const confirmSubmit = async () => {
    if (!selectedModule) return;

    setActionLoading(true);
    try {
      await apiClient.submitModule(selectedModule.id);
      toast.success('Module submitted successfully!');
      await Promise.all([fetchProjectData(), refreshUser()]);
    } catch (error: any) {
      console.error('Failed to submit module:', error);
      toast.error(error.message || 'Failed to submit module');
    } finally {
      setActionLoading(false);
      setSelectedModule(null);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-16 h-16 animate-spin" />
      </div>
    );
  }

  if (!project) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Project not found</h1>
          <Button onClick={() => navigate("/home", { state: { refresh: true } })}>Back to Home</Button>
        </div>
      </div>
    );
  }

  const subscribedModules = modules.filter(m => m.subscription).length;
  const submittedModules = modules.filter(m => 
    m.subscription && ['submitted', 'not_submitted', 'validated', 'rejected'].includes(m.subscription.status)
  ).length;
  const validatedModules = modules.filter(m => 
    m.subscription && m.subscription.status === 'validated'
  ).length;
  const totalModules = modules.length;

  const getDialogContent = () => {
    if (!selectedModule) return null;

    const module = modules.find(m => m.id === selectedModule.id);

    switch (selectedModule.action) {
      case 'subscribe':
        return {
          title: 'Subscribe to Module',
          description: `Are you sure you want to subscribe to "${module?.title}"? You can only have one active subscription at a time. You'll have 12 hours from subscription to unsubscribe without penalty.`,
          confirmText: 'Subscribe',
          onConfirm: confirmSubscribe
        };
      case 'unsubscribe':
        const isRejected = module?.subscription?.status === 'rejected';
        return {
          title: isRejected ? 'Give Up Module' : 'Unsubscribe from Module',
          description: isRejected 
            ? `Are you sure you want to give up on "${module?.title}"? Your rejection feedback and progress will be lost, and the module will become available to other users. You may subscribe to a different module after this.`
            : `Are you sure you want to unsubscribe from "${module?.title}"? This action cannot be undone and the module will become available to other users.`,
          confirmText: isRejected ? 'Yes, Give Up' : 'Unsubscribe',
          onConfirm: confirmUnsubscribe
        };
      case 'submit':
        return {
          title: 'Submit Module',
          description: `Are you sure you want to submit "${module?.title}"? Once submitted, you cannot make changes until it's validated or rejected. If rejected, you'll need to wait 2 days before resubmitting.`,
          confirmText: 'Submit',
          onConfirm: confirmSubmit
        };
      default:
        return null;
    }
  };

  const dialogContent = getDialogContent();

  return (
    <div className="min-h-screen bg-background">
      <header className="bg-card border-b sticky top-0 z-50">
        <div className="container mx-auto px-6 py-4">
          <Button variant="ghost" onClick={() => navigate("/home", { state: { refresh: true } })}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Projects
          </Button>
        </div>
      </header>

      <main className="container mx-auto px-6 py-8">
        <div className="max-w-7xl mx-auto space-y-6">
          {/* Project Header */}
          <div>
            <h1 className="text-4xl font-bold mb-2">{project.title}</h1>
            <p className="text-lg text-muted-foreground">{project.description}</p>
          </div>

          {/* Team Status Card */}
          <ProjectTeamStatus
            totalModules={totalModules}
            subscribedModules={subscribedModules}
            submittedModules={submittedModules}
            validatedModules={validatedModules}
          />

          {/* Project Documentation */}
          <Card className="border-2">
            <CardContent className="p-0">
              <div className="bg-muted px-6 py-4 border-b border-border flex items-center gap-2">
                <BookOpen className="w-5 h-5" />
                <h2 className="text-xl font-bold">Project Overview</h2>
              </div>
              <ScrollArea className="h-[600px]">
                <div className="p-6">
                  {project.subject_markdown ? (
                    <div className="prose prose-slate dark:prose-invert max-w-none
                      prose-headings:font-bold prose-headings:text-foreground
                      prose-h1:text-3xl prose-h1:mb-6 prose-h1:border-b prose-h1:pb-4
                      prose-h2:text-2xl prose-h2:mt-8 prose-h2:mb-4
                      prose-h3:text-xl prose-h3:mt-6 prose-h3:mb-3
                      prose-p:text-muted-foreground prose-p:leading-relaxed
                      prose-li:text-muted-foreground
                      prose-strong:text-foreground
                      prose-code:bg-muted prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded prose-code:text-sm
                      prose-pre:bg-muted prose-pre:border prose-pre:border-border
                      prose-table:border-collapse prose-table:w-full
                      prose-th:border prose-th:border-border prose-th:bg-muted prose-th:px-4 prose-th:py-2 prose-th:text-left
                      prose-td:border prose-td:border-border prose-td:px-4 prose-td:py-2
                      prose-hr:border-border">
                      <ReactMarkdown>{project.subject_markdown}</ReactMarkdown>
                    </div>
                  ) : (
                    <div className="prose prose-slate max-w-none dark:prose-invert">
                      <p className="text-muted-foreground">
                        {project.description || 'No project overview available.'}
                      </p>
                      <div className="mt-6">
                        <h3>Team Collaboration</h3>
                        <p>
                          This project requires a team of 6 members. Each member should subscribe to one module
                          and complete it. All 6 modules must be submitted before the project can be validated.
                        </p>
                        <h3>Validation Process</h3>
                        <p>
                          Once all modules are submitted, a master will review and validate each module individually.
                          Each validated module earns 1 star for the contributor.
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>

          {/* Modules Grid */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <Users className="w-5 h-5" />
              <h2 className="text-2xl font-bold">Modules</h2>
              <span className="text-muted-foreground">({modules.length} total)</span>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {modules.map((module) => (
                <ModuleCard
                  key={module.id}
                  module={module}
                  currentUserId={user?.id}
                  userRole={user?.role}
                  onSubscribe={handleSubscribe}
                  onUnsubscribe={handleUnsubscribe}
                  onSubmit={handleSubmit}
                  isLoading={actionLoading}
                />
              ))}
            </div>
          </div>
        </div>
      </main>

      {/* Confirmation Dialog */}
      <AlertDialog open={!!selectedModule} onOpenChange={(open) => !open && setSelectedModule(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{dialogContent?.title}</AlertDialogTitle>
            <AlertDialogDescription>
              {dialogContent?.description}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={actionLoading}>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={dialogContent?.onConfirm} disabled={actionLoading}>
              {actionLoading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Processing...
                </>
              ) : (
                dialogContent?.confirmText
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default Project;
