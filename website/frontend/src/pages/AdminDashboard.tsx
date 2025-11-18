import { StatsCard } from "@/components/StatsCard";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useNavigate } from "react-router-dom";
import { Users, FolderGit2, CheckCircle, ArrowLeft, TrendingUp } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { StatusBadge } from "@/components/StatusBadge";

const recentSubmissions = [
  { user: "John Doe", project: "get_next_line", date: "2 hours ago", status: "submitted" as const },
  { user: "Jane Smith", project: "ft_printf", date: "5 hours ago", status: "validated" as const },
  { user: "Bob Wilson", project: "Libft", date: "1 day ago", status: "validated" as const },
  { user: "Alice Brown", project: "Born2beroot", date: "1 day ago", status: "submitted" as const },
  { user: "Charlie Davis", project: "push_swap", date: "2 days ago", status: "submitted" as const },
];

const AdminDashboard = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background">
      <header className="bg-card border-b sticky top-0 z-50">
        <div className="container mx-auto px-6 py-4">
          <div className="flex justify-between items-center">
            <h1 className="text-2xl font-bold">Admin Dashboard</h1>
            <Button variant="ghost" onClick={() => navigate("/home")}>
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Home
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-6 py-8">
        <div className="max-w-7xl mx-auto space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <StatsCard
              title="Total Users"
              value="247"
              icon={Users}
              trend="+12% from last month"
            />
            <StatsCard
              title="Active Projects"
              value="32"
              icon={FolderGit2}
              trend="8 projects this month"
            />
            <StatsCard
              title="Submissions Today"
              value="18"
              icon={TrendingUp}
              trend="+5 from yesterday"
            />
            <StatsCard
              title="Validated"
              value="156"
              icon={CheckCircle}
              trend="89% approval rate"
            />
          </div>

          <Card className="border-2">
            <CardHeader>
              <CardTitle className="text-2xl">Recent Submissions</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>User</TableHead>
                    <TableHead>Project</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {recentSubmissions.map((submission, index) => (
                    <TableRow key={index}>
                      <TableCell className="font-medium">{submission.user}</TableCell>
                      <TableCell>{submission.project}</TableCell>
                      <TableCell className="text-muted-foreground">{submission.date}</TableCell>
                      <TableCell>
                        <StatusBadge status={submission.status} />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="border-2">
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button className="w-full justify-start" variant="outline">
                  <Users className="w-4 h-4 mr-2" />
                  Manage Users
                </Button>
                <Button className="w-full justify-start" variant="outline">
                  <FolderGit2 className="w-4 h-4 mr-2" />
                  Manage Projects
                </Button>
                <Button className="w-full justify-start" variant="outline">
                  <CheckCircle className="w-4 h-4 mr-2" />
                  Review Submissions
                </Button>
              </CardContent>
            </Card>

            <Card className="border-2">
              <CardHeader>
                <CardTitle>System Status</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Platform Health</span>
                  <span className="text-success font-semibold">Excellent</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Active Masters</span>
                  <span className="font-semibold">12/15</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Pending Reviews</span>
                  <span className="font-semibold">8</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
};

export default AdminDashboard;
