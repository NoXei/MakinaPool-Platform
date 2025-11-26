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
  total_modules?: number;
  occupied_modules?: number;
}

export const ProjectCard = ({ id, title, status, description, feedback, total_modules, occupied_modules }: ProjectCardProps) => {
  const navigate = useNavigate();

  const getAvailabilityBadge = () => {
    if (!total_modules) return null;
    
    const available = total_modules - (occupied_modules || 0);
    const isFull = available === 0;
    const isCompleted = status === "validated";
    
    if (isCompleted) {
      return (
        <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-300">
          Completed ✓
        </Badge>
      );
    }
    
    if (isFull) {
      return (
        <Badge variant="outline" className="bg-red-50 text-red-700 border-red-300">
          Full ({occupied_modules}/{total_modules})
        </Badge>
      );
    }
    
    // Color code based on availability
    if (available >= total_modules * 0.5) {
      return (
        <Badge variant="outline" className="bg-green-50 text-green-700 border-green-300">
          {available}/{total_modules} available
        </Badge>
      );
    } else if (available > 0) {
      return (
        <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-300">
          {available}/{total_modules} available
        </Badge>
      );
    }
    
    return null;
  };

  return (
    <Card 
      className="border-2 hover:border-primary transition-colors cursor-pointer"
      onClick={() => navigate(`/project/${id}`)}
    >
      <CardHeader>
        <div className="flex justify-between items-start gap-2">
          <CardTitle className="text-xl flex-1">{title}</CardTitle>
          <div className="flex flex-col items-end gap-1">
            {getAvailabilityBadge()}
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
