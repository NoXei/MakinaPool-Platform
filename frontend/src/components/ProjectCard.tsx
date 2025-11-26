import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge } from "./StatusBadge";
import { useNavigate } from "react-router-dom";
import { MessageSquare } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface ProjectCardProps {
  id: string;
  title: string;
  status: "not_submitted" | "subscribed" | "submitted" | "validated" | "rejected";
  description?: string;
  feedback?: string;
}

export const ProjectCard = ({ id, title, status, description, feedback }: ProjectCardProps) => {
  const navigate = useNavigate();

  return (
    <Card 
      className="border-2 hover:border-primary transition-colors cursor-pointer"
      onClick={() => navigate(`/project/${id}`)}
    >
      <CardHeader>
        <div className="flex justify-between items-start gap-2">
          <CardTitle className="text-xl flex-1">{title}</CardTitle>
          <div className="flex items-center gap-2">
            {feedback && (status === "validated" || status === "rejected") && (
              <Badge variant={status === "validated" ? "default" : "destructive"} className="gap-1">
                <MessageSquare className="w-3 h-3" />
                Feedback
              </Badge>
            )}
            <StatusBadge status={status} />
          </div>
        </div>
      </CardHeader>
      {description && (
        <CardContent>
          <p className="text-muted-foreground text-sm">{description}</p>
        </CardContent>
      )}
    </Card>
  );
};
