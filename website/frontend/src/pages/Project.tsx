import { useParams, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { StatusBadge } from "@/components/StatusBadge";
import { ArrowLeft, Upload, CheckCircle } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";

const mockProjectData: Record<string, any> = {
  "1": {
    title: "Libft",
    status: "validated",
    description: "Your first C library - fundamental functions implementation",
  },
  "2": {
    title: "ft_printf",
    status: "validated",
    description: "Recode the printf function from libc",
  },
  "3": {
    title: "get_next_line",
    status: "submitted",
    description: "Function that returns a line read from a file descriptor",
  },
  "4": {
    title: "Born2beroot",
    status: "not_submitted",
    description: "System administration and virtualization basics",
  },
};

const mockMarkdown = `# Project Overview

This project requires you to implement fundamental functions that will be used throughout your 42 curriculum.

## Mandatory Functions

### Part 1 - Libc functions
- \`ft_isalpha\` - Check if character is alphabetic
- \`ft_isdigit\` - Check if character is digit
- \`ft_strlen\` - Calculate string length
- \`ft_memset\` - Fill memory with constant byte
- \`ft_bzero\` - Zero out memory

### Part 2 - Additional functions
- \`ft_substr\` - Extract substring
- \`ft_strjoin\` - Concatenate strings
- \`ft_split\` - Split string by delimiter
- \`ft_itoa\` - Convert integer to string
- \`ft_strmapi\` - Apply function to string characters

## Bonus Functions

Implement linked list operations:
- \`ft_lstnew\` - Create new list element
- \`ft_lstadd_front\` - Add element at beginning
- \`ft_lstsize\` - Count list elements
- \`ft_lstlast\` - Return last element
- \`ft_lstadd_back\` - Add element at end

## Requirements

- Your Makefile must compile with \`-Wall -Wextra -Werror\`
- No memory leaks allowed
- All functions must match the prototypes exactly
- Handle edge cases properly

## Testing

Make sure to test your functions thoroughly with various inputs including:
- NULL pointers
- Empty strings
- Maximum/minimum values
- Edge cases specific to each function

Good luck! 🚀`;

const Project = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const project = mockProjectData[id || "1"];

  if (!project) {
    return <div>Project not found</div>;
  }

  const getActionButton = () => {
    switch (project.status) {
      case "not_submitted":
        return (
          <Button className="w-full" size="lg">
            <Upload className="w-4 h-4 mr-2" />
            Submit Project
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
                  <StatusBadge status={project.status} />
                </div>

                {getActionButton()}

                <div className="pt-4 border-t border-border">
                  <h3 className="font-semibold mb-2 text-sm">Submission History</h3>
                  <div className="space-y-2 text-sm text-muted-foreground">
                    {project.status !== "not_submitted" && (
                      <div className="flex justify-between">
                        <span>Submitted</span>
                        <span>2 days ago</span>
                      </div>
                    )}
                    {project.status === "validated" && (
                      <div className="flex justify-between text-success">
                        <span>Validated</span>
                        <span>1 day ago</span>
                      </div>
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
                  <div className="p-6 prose prose-slate max-w-none">
                    <div className="whitespace-pre-wrap font-mono text-sm leading-relaxed">
                      {mockMarkdown}
                    </div>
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
