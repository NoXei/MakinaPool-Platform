import { useParams, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { StatusBadge } from "@/components/StatusBadge";
import { ArrowLeft, Upload, CheckCircle, Loader2, XCircle, MessageSquare } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useEffect, useState } from "react";
import { apiClient } from "@/lib/api";
import { toast } from "sonner";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

const Project = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [project, setProject] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [currentTime, setCurrentTime] = useState(Date.now());

  useEffect(() => {
    const fetchProject = async () => {
      if (!id) return;
      
      try {
        const data = await apiClient.getProject(id);
        setProject(data.project);
      } catch (error: any) {
        console.error('Failed to fetch project:', error);
        toast.error('Failed to load project');
      } finally {
        setLoading(false);
      }
    };

    fetchProject();
  }, [id]);

  // Update current time every second for retry countdown
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(Date.now());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleSubmit = async () => {
    if (!id) return;

    setSubmitting(true);
    try {
      await apiClient.submitProject(id);
      toast.success('Project submitted successfully!');
      
      // Refresh project data
      const data = await apiClient.getProject(id);
      setProject(data.project);
    } catch (error: any) {
      console.error('Failed to submit project:', error);
      toast.error(error.message || 'Failed to submit project');
    } finally {
      setSubmitting(false);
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
          <Button onClick={() => navigate("/home")}>Back to Home</Button>
        </div>
      </div>
    );
  }

  const getActionButton = () => {
    switch (project.user_status) {
      case "not_submitted":
        return (
          <Button 
            className="w-full" 
            size="lg"
            onClick={handleSubmit}
            disabled={submitting}
          >
            {submitting ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Submitting...
              </>
            ) : (
              <>
                <Upload className="w-4 h-4 mr-2" />
                Submit Project
              </>
            )}
          </Button>
        );
      case "submitted":
        return (
          <Button disabled className="w-full" size="lg" variant="secondary">
            Waiting for Validation
          </Button>
        );
      case "validated":
        return (
          <Button disabled className="w-full" size="lg" variant="success">
            <CheckCircle className="w-4 h-4 mr-2" />
            Validated
          </Button>
        );
      case "rejected":
        // Check if retry timeout has passed (1 minute for testing, will be 12 hours in production)
        const RETRY_TIMEOUT_MINUTES = 1; // TODO: Change to 720 (12 hours) in production
        const rejectionTime = project.validation_date ? new Date(project.validation_date).getTime() : 0;
        const minutesSinceRejection = (currentTime - rejectionTime) / (1000 * 60);
        const canRetry = minutesSinceRejection >= RETRY_TIMEOUT_MINUTES;
        
        if (canRetry) {
          return (
            <Button 
              className="w-full" 
              size="lg"
              onClick={handleSubmit}
              disabled={submitting}
              variant="default"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Resubmitting...
                </>
              ) : (
                <>
                  <Upload className="w-4 h-4 mr-2" />
                  Retry Submission
                </>
              )}
            </Button>
          );
        } else {
          const secondsRemaining = Math.ceil((RETRY_TIMEOUT_MINUTES - minutesSinceRejection) * 60);
          return (
            <Button disabled className="w-full" size="lg" variant="destructive">
              <XCircle className="w-4 h-4 mr-2" />
              Retry in {secondsRemaining}s
            </Button>
          );
        }
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="bg-card border-b sticky top-0 z-50">
        <div className="container mx-auto px-6 py-4">
          <Button variant="ghost" onClick={() => navigate("/home")}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Projects
          </Button>
        </div>
      </header>

      <main className="container mx-auto px-6 py-8">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-4 gap-6">
          <aside className="lg:col-span-1">
            <Card className="border-2 sticky top-24">
              <CardContent className="p-6 space-y-6">
                <div>
                  <h1 className="text-2xl font-bold mb-2">{project.title}</h1>
                  <p className="text-sm text-muted-foreground mb-4">
                    {project.description}
                  </p>
                  <StatusBadge status={project.user_status} />
                </div>

                {getActionButton()}

                <div className="pt-4 border-t border-border">
                  <h3 className="font-semibold mb-2 text-sm">Submission History</h3>
                  <div className="space-y-2 text-sm text-muted-foreground">
                    {project.submission_date && (
                      <div className="flex justify-between">
                        <span>Submitted</span>
                        <span>{new Date(project.submission_date).toLocaleDateString()}</span>
                      </div>
                    )}
                    {project.user_status === "validated" && project.validation_date && (
                      <>
                        <div className="flex justify-between text-success">
                          <span>Validated</span>
                          <span>{new Date(project.validation_date).toLocaleDateString()}</span>
                        </div>
                        {project.stars_earned > 0 && (
                          <div className="flex justify-between text-success">
                            <span>Stars Earned</span>
                            <span>⭐ {project.stars_earned}</span>
                          </div>
                        )}
                        {project.feedback && (
                          <Alert className="mt-2 bg-success/10 border-success/20">
                            <MessageSquare className="h-4 w-4 text-success" />
                            <AlertTitle className="text-success">Evaluator Feedback</AlertTitle>
                            <AlertDescription className="text-success/90">
                              {project.feedback}
                            </AlertDescription>
                          </Alert>
                        )}
                      </>
                    )}
                    {project.user_status === "rejected" && project.validation_date && (
                      <>
                        <div className="flex justify-between text-destructive">
                          <span>Rejected</span>
                          <span>{new Date(project.validation_date).toLocaleDateString()}</span>
                        </div>
                        {project.feedback && (
                          <Alert className="mt-2 bg-destructive/10 border-destructive/20">
                            <MessageSquare className="h-4 w-4 text-destructive" />
                            <AlertTitle className="text-destructive">Evaluator Feedback</AlertTitle>
                            <AlertDescription className="text-destructive/90">
                              {project.feedback}
                            </AlertDescription>
                          </Alert>
                        )}
                      </>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </aside>

          <div className="lg:col-span-3">
            <Card className="border-2">
              <CardContent className="p-0">
                <div className="bg-muted px-6 py-4 border-b border-border">
                  <h2 className="text-xl font-bold">Project Documentation</h2>
                </div>
                <ScrollArea className="h-[calc(100vh-16rem)]">
                  <div className="p-6 prose prose-slate max-w-none dark:prose-invert">
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>
                      {project.subject_markdown || 'No documentation available.'}
                    </ReactMarkdown>
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Project;
