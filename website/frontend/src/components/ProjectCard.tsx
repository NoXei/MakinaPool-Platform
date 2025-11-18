import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge } from "./StatusBadge";
import { useNavigate } from "react-router-dom";

interface ProjectCardProps {
  id: string;
  title: string;
  status: "not_submitted" | "submitted" | "validated" | "rejected";
  description?: string;
}

export const ProjectCard = ({ id, title, status, description }: ProjectCardProps) => {
  const navigate = useNavigate();

  return (
    <Card 
      className="border-2 hover:border-primary transition-colors cursor-pointer"
      onClick={() => navigate(`/project/${id}`)}
    >
      <CardHeader>
        <div className="flex justify-between items-start">
          <CardTitle className="text-xl">{title}</CardTitle>
          <StatusBadge status={status} />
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
