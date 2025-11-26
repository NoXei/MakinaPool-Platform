import { Badge } from "@/components/ui/badge";

type StatusType = "not_submitted" | "subscribed" | "submitted" | "validated" | "rejected" | "incomplete" | "pending_validation" | "completed" | "partially_completed";

interface StatusBadgeProps {
  status?: StatusType | string;
}

export const StatusBadge = ({ status }: StatusBadgeProps) => {
  const statusConfig: Record<string, { label: string; variant: "default" | "secondary" | "destructive" | "outline" | "success" | "warning" }> = {
    not_submitted: {
      label: "Not Submitted",
      variant: "secondary",
    },
    subscribed: {
      label: "In Progress",
      variant: "default",
    },
    submitted: {
      label: "Submitted",
      variant: "warning",
    },
    validated: {
      label: "Validated ✓",
      variant: "success",
    },
    rejected: {
      label: "Rejected",
      variant: "destructive",
    },
    incomplete: {
      label: "Incomplete",
      variant: "secondary",
    },
    pending_validation: {
      label: "Pending",
      variant: "warning",
    },
    completed: {
      label: "Completed ✓",
      variant: "success",
    },
    partially_completed: {
      label: "Partially Completed",
      variant: "outline",
    },
  };

  // Handle undefined/null/unknown status
  const config = status && statusConfig[status] 
    ? statusConfig[status] 
    : { label: "Unknown", variant: "secondary" as const };

  return (
    <Badge variant={config.variant} className="font-medium">
      {config.label}
    </Badge>
  );
};
