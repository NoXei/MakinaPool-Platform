import { StatsCard } from "@/components/StatsCard";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useNavigate } from "react-router-dom";
import { Users, FolderGit2, CheckCircle, ArrowLeft, TrendingUp, Loader2 } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { StatusBadge } from "@/components/StatusBadge";
import { useState, useEffect } from "react";
import { apiClient } from "@/lib/api";
import { toast } from "sonner";

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState<any>(null);
  const [recentSubmissions, setRecentSubmissions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [statsData, submissionsData] = await Promise.all([
        apiClient.getAdminStats(),
        apiClient.getAllSubmissions()
      ]);
      
      setStats(statsData.stats);
      // Combine module and project submissions, then get only the 5 most recent
      const allSubmissions = [
        ...(submissionsData.module_submissions || []),
        ...(submissionsData.project_submissions || [])
      ].sort((a, b) => new Date(b.submitted_at).getTime() - new Date(a.submitted_at).getTime());
      setRecentSubmissions(allSubmissions.slice(0, 5));
    } catch (error: any) {
      console.error('Failed to fetch admin data:', error);
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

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
        {loading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="w-16 h-16 animate-spin" />
          </div>
        ) : (
          <div className="max-w-7xl mx-auto space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <StatsCard
                title="Total Users"
                value={stats?.totalUsers?.toString() || "0"}
                icon={Users}
                trend={`${stats?.totalUsers || 0} registered`}
              />
              <StatsCard
                title="Active Projects"
                value={stats?.totalProjects?.toString() || "0"}
                icon={FolderGit2}
                trend={`${stats?.totalProjects || 0} available`}
              />
              <StatsCard
                title="Recent Submissions"
                value={stats?.recentSubmissions?.toString() || "0"}
                icon={TrendingUp}
                trend="Last 7 days"
              />
              <StatsCard
                title="Validated"
                value={stats?.validatedSubmissions?.toString() || "0"}
                icon={CheckCircle}
                trend={stats?.totalSubmissions && stats.totalSubmissions > 0 ? `${Math.round((stats.validatedSubmissions / stats.totalSubmissions) * 100)}% approval rate` : "N/A"}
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
                    <TableHead>Module</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {recentSubmissions.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center text-muted-foreground">
                        No submissions yet
                      </TableCell>
                    </TableRow>
                  ) : (
                    recentSubmissions.map((submission) => (
                      <TableRow key={submission.submission_id}>
                        <TableCell className="font-medium">{submission.user_name || submission.user_login}</TableCell>
                        <TableCell>{submission.project_title}</TableCell>
                        <TableCell className="text-muted-foreground">
                          {submission.type === 'module' ? submission.module_title : '-'}
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {new Date(submission.submitted_at).toLocaleString()}
                        </TableCell>
                        <TableCell>
                          <StatusBadge status={submission.status} />
                        </TableCell>
                      </TableRow>
                    ))
                  )}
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
                <Button 
                  className="w-full justify-start" 
                  variant="outline"
                  onClick={() => navigate("/admin/manage-users")}
                >
                  <Users className="w-4 h-4 mr-2" />
                  Manage Users
                </Button>
                <Button 
                  className="w-full justify-start" 
                  variant="outline"
                  onClick={() => navigate("/admin/manage-projects")}
                >
                  <FolderGit2 className="w-4 h-4 mr-2" />
                  Manage Projects
                </Button>
                <Button 
                  className="w-full justify-start" 
                  variant="outline"
                  onClick={() => navigate("/masters")}
                >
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
                  <span className="text-sm text-muted-foreground">Total Submissions</span>
                  <span className="font-semibold">{stats?.totalSubmissions || 0}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Currently Subscribed</span>
                  <span className="font-semibold">{stats?.currentlySubscribed || 0}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Pending Reviews</span>
                  <span className="font-semibold">{stats?.pendingSubmissions || 0}</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
        )}
      </main>
    </div>
  );
};

export default AdminDashboard;
