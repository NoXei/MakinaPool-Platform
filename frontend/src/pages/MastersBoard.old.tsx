import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, CheckCircle, XCircle, MessageSquare, Loader2 } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Textarea } from "@/components/ui/textarea";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import { apiClient } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";

const MastersBoard = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [submissions, setSubmissions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<Record<string, string>>({});
  const [processing, setProcessing] = useState<Record<string, boolean>>({});

  useEffect(() => {
    fetchPendingSubmissions();
  }, []);

  const fetchPendingSubmissions = async () => {
    try {
      const data = await apiClient.getPendingSubmissions();
      setSubmissions(data.submissions || []);
    } catch (error: any) {
      console.error('Failed to fetch submissions:', error);
      toast.error('Failed to load pending submissions');
    } finally {
      setLoading(false);
    }
  };

  const handleValidate = async (id: string, starReward: number) => {
    setProcessing({ ...processing, [id]: true });
    try {
      await apiClient.validateSubmission(id, starReward, feedback[id]);
      toast.success("Project validated successfully!");
      setFeedback({ ...feedback, [id]: "" });
      // Refresh the list
      await fetchPendingSubmissions();
    } catch (error: any) {
      console.error('Failed to validate submission:', error);
      toast.error(error.message || 'Failed to validate submission');
    } finally {
      setProcessing({ ...processing, [id]: false });
    }
  };

  const handleReject = async (id: string) => {
    if (!feedback[id] || feedback[id].trim() === "") {
      toast.error("Please provide feedback before rejecting");
      return;
    }
    setProcessing({ ...processing, [id]: true });
    try {
      await apiClient.rejectSubmission(id, feedback[id]);
      toast.success("Project rejected with feedback");
      setFeedback({ ...feedback, [id]: "" });
      // Refresh the list
      await fetchPendingSubmissions();
    } catch (error: any) {
      console.error('Failed to reject submission:', error);
      toast.error(error.message || 'Failed to reject submission');
    } finally {
      setProcessing({ ...processing, [id]: false });
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="bg-card border-b sticky top-0 z-50">
        <div className="container mx-auto px-6 py-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold">Masters Board</h1>
              <p className="text-sm text-muted-foreground">
                {loading ? 'Loading...' : `${submissions.length} pending validation${submissions.length !== 1 ? 's' : ''}`}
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
        <div className="max-w-4xl mx-auto space-y-6">
          {loading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="w-16 h-16 animate-spin" />
            </div>
          ) : submissions.length === 0 ? (
            <Card className="glass">
              <CardContent className="py-16 text-center">
                <CheckCircle className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
                <h3 className="text-xl font-semibold mb-2">All caught up!</h3>
                <p className="text-muted-foreground">
                  No pending validations at the moment.
                </p>
              </CardContent>
            </Card>
          ) : (
            submissions.map((submission) => {
              const userInitials = submission.user_name
                ?.split(" ")
                .map((n: string) => n[0])
                .join("")
                .toUpperCase() || submission.user_login?.substring(0, 2).toUpperCase() || "?";

              return (
                <Card key={submission.id} className="border-2">
                  <CardHeader>
                    <div className="flex items-center gap-4">
                      <Avatar className="w-12 h-12 border-2 border-border">
                        <AvatarImage src={submission.user_avatar} />
                        <AvatarFallback className="bg-primary text-primary-foreground">
                          {userInitials}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <CardTitle className="text-xl">{submission.project_title}</CardTitle>
                        <CardDescription>
                          Submitted by {submission.user_name || submission.user_login} • {new Date(submission.submission_date).toLocaleString()}
                        </CardDescription>
                      </div>
                      <div className="text-right">
                        <div className="text-sm text-muted-foreground">Reward</div>
                        <div className="text-lg font-bold">⭐ {submission.star_reward}</div>
                      </div>
                    </div>
                  </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <label className="text-sm font-medium mb-2 block flex items-center gap-2">
                      <MessageSquare className="w-4 h-4" />
                      Feedback
                    </label>
                    <Textarea
                      placeholder="Provide feedback for the student..."
                      value={feedback[submission.id] || ""}
                      onChange={(e) =>
                        setFeedback({ ...feedback, [submission.id]: e.target.value })
                      }
                      className="min-h-[100px]"
                    />
                  </div>
                  <div className="flex gap-3">
                    <Button
                      onClick={() => handleValidate(submission.id, submission.star_reward)}
                      className="flex-1 bg-success hover:bg-success/90"
                      disabled={processing[submission.id]}
                    >
                      {processing[submission.id] ? (
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      ) : (
                        <CheckCircle className="w-4 h-4 mr-2" />
                      )}
                      Validate
                    </Button>
                    <Button
                      onClick={() => handleReject(submission.id)}
                      variant="destructive"
                      className="flex-1"
                      disabled={processing[submission.id]}
                    >
                      {processing[submission.id] ? (
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      ) : (
                        <XCircle className="w-4 h-4 mr-2" />
                      )}
                      Reject
                    </Button>
                  </div>
                </CardContent>
              </Card>
              );
            })
          )}
        </div>
      </main>
    </div>
  );
};

export default MastersBoard;
