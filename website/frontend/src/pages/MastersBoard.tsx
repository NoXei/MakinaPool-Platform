import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, CheckCircle, XCircle, MessageSquare } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Textarea } from "@/components/ui/textarea";
import { useState } from "react";
import { toast } from "sonner";

const pendingValidations = [
  {
    id: "1",
    user: "John Doe",
    project: "get_next_line",
    submittedDate: "2 hours ago",
    avatar: "",
  },
  {
    id: "2",
    user: "Alice Brown",
    project: "Born2beroot",
    submittedDate: "1 day ago",
    avatar: "",
  },
  {
    id: "3",
    user: "Charlie Davis",
    project: "push_swap",
    submittedDate: "2 days ago",
    avatar: "",
  },
];

const MastersBoard = () => {
  const navigate = useNavigate();
  const [feedback, setFeedback] = useState<Record<string, string>>({});

  const handleValidate = (id: string) => {
    toast.success("Project validated successfully!");
    setFeedback({ ...feedback, [id]: "" });
  };

  const handleReject = (id: string) => {
    if (!feedback[id] || feedback[id].trim() === "") {
      toast.error("Please provide feedback before rejecting");
      return;
    }
    toast.error("Project rejected with feedback");
    setFeedback({ ...feedback, [id]: "" });
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="bg-card border-b sticky top-0 z-50">
        <div className="container mx-auto px-6 py-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold">Masters Board</h1>
              <p className="text-sm text-muted-foreground">
                {pendingValidations.length} pending validations
              </p>
            </div>
            <Button variant="ghost" onClick={() => navigate("/home")}>
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Home
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-6 py-8">
        <div className="max-w-4xl mx-auto space-y-6">
          {pendingValidations.map((submission) => {
            const userInitials = submission.user
              .split(" ")
              .map((n) => n[0])
              .join("")
              .toUpperCase();

            return (
              <Card key={submission.id} className="border-2">
                <CardHeader>
                  <div className="flex items-center gap-4">
                    <Avatar className="w-12 h-12 border-2 border-border">
                      <AvatarImage src={submission.avatar} />
                      <AvatarFallback className="bg-primary text-primary-foreground">
                        {userInitials}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <CardTitle className="text-xl">{submission.project}</CardTitle>
                      <CardDescription>
                        Submitted by {submission.user} • {submission.submittedDate}
                      </CardDescription>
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
                      onClick={() => handleValidate(submission.id)}
                      className="flex-1 bg-success hover:bg-success/90"
                    >
                      <CheckCircle className="w-4 h-4 mr-2" />
                      Validate
                    </Button>
                    <Button
                      onClick={() => handleReject(submission.id)}
                      variant="destructive"
                      className="flex-1"
                    >
                      <XCircle className="w-4 h-4 mr-2" />
                      Reject
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}

          {pendingValidations.length === 0 && (
            <Card className="glass">
              <CardContent className="py-16 text-center">
                <CheckCircle className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
                <h3 className="text-xl font-semibold mb-2">All caught up!</h3>
                <p className="text-muted-foreground">
                  No pending validations at the moment.
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </main>
    </div>
  );
};

export default MastersBoard;
