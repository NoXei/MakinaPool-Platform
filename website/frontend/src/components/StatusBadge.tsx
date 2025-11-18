import { Badge } from "@/components/ui/badge";

type StatusType = "not_submitted" | "submitted" | "validated" | "rejected";

interface StatusBadgeProps {
  status: StatusType;
}

export const StatusBadge = ({ status }: StatusBadgeProps) => {
  const statusConfig = {
    not_submitted: {
      label: "Not Submitted",
      variant: "secondary" as const,
    },
    submitted: {
      label: "Submitted",
      variant: "warning" as const,
    },
    validated: {
      label: "Validated ✓",
      variant: "success" as const,
    },
    rejected: {
      label: "Rejected",
      variant: "destructive" as const,
    },
  };

  const config = statusConfig[status];

  return (
    <Badge variant={config.variant} className="font-medium">
      {config.label}
    </Badge>
  );
};
