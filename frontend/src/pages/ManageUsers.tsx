import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Loader2, Star, Shield } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useState, useEffect } from "react";
import { apiClient } from "@/lib/api";
import { toast } from "sonner";

const ManageUsers = () => {
  const navigate = useNavigate();
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState<Record<string, boolean>>({});
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [newStars, setNewStars] = useState<number>(0);
  const [starsDialogOpen, setStarsDialogOpen] = useState(false);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const data = await apiClient.getUsers();
      setUsers(data.users || []);
    } catch (error: any) {
      console.error('Failed to fetch users:', error);
      toast.error('Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  const handleRoleChange = async (userId: string, newRole: string) => {
    setUpdating({ ...updating, [userId]: true });
    try {
      await apiClient.updateUserRole(userId, newRole);
      toast.success('User role updated successfully!');
      await fetchUsers();
    } catch (error: any) {
      console.error('Failed to update role:', error);
      toast.error(error.message || 'Failed to update user role');
    } finally {
      setUpdating({ ...updating, [userId]: false });
    }
  };

  const handleStarsUpdate = async () => {
    if (!selectedUser) return;

    setUpdating({ ...updating, [selectedUser.id]: true });
    try {
      await apiClient.updateUserStars(selectedUser.id, newStars);
      toast.success('User stars updated successfully!');
      setStarsDialogOpen(false);
      await fetchUsers();
    } catch (error: any) {
      console.error('Failed to update stars:', error);
      toast.error(error.message || 'Failed to update user stars');
    } finally {
      setUpdating({ ...updating, [selectedUser.id]: false });
    }
  };

  const openStarsDialog = (user: any) => {
    setSelectedUser(user);
    setNewStars(user.stars);
    setStarsDialogOpen(true);
  };

  const getRoleBadgeVariant = (role: string) => {
    switch (role) {
      case 'admin':
        return 'destructive';
      case 'master':
        return 'default';
      default:
        return 'secondary';
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="bg-card border-b sticky top-0 z-50">
        <div className="container mx-auto px-6 py-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold">Manage Users</h1>
              <p className="text-sm text-muted-foreground">
                {loading ? 'Loading...' : `${users.length} user${users.length !== 1 ? 's' : ''}`}
              </p>
            </div>
            <Button variant="ghost" onClick={() => navigate("/admin")}>
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Dashboard
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-6 py-8">
        <div className="max-w-7xl mx-auto">
          {loading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="w-16 h-16 animate-spin" />
            </div>
          ) : users.length === 0 ? (
            <Card className="border-2">
              <CardContent className="py-16 text-center">
                <p className="text-muted-foreground">No users found</p>
              </CardContent>
            </Card>
          ) : (
            <Card className="border-2">
              <CardHeader>
                <CardTitle className="text-2xl">All Users</CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>User</TableHead>
                      <TableHead>Login</TableHead>
                      <TableHead>Role</TableHead>
                      <TableHead>Stars</TableHead>
                      <TableHead>Joined</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {users.map((user) => {
                      const userInitials = user.display_name
                        ?.split(" ")
                        .map((n: string) => n[0])
                        .join("")
                        .toUpperCase() || user.login42?.substring(0, 2).toUpperCase() || "?";

                      return (
                        <TableRow key={user.id}>
                          <TableCell>
                            <div className="flex items-center gap-3">
                              <Avatar className="w-10 h-10 border-2 border-border">
                                <AvatarImage src={user.avatar_url} />
                                <AvatarFallback className="bg-primary text-primary-foreground">
                                  {userInitials}
                                </AvatarFallback>
                              </Avatar>
                              <span className="font-medium">{user.display_name || user.login42}</span>
                            </div>
                          </TableCell>
                          <TableCell className="text-muted-foreground">{user.login42}</TableCell>
                          <TableCell>
                            <Select
                              value={user.role}
                              onValueChange={(value) => handleRoleChange(user.id, value)}
                              disabled={updating[user.id]}
                            >
                              <SelectTrigger className="w-32">
                                <SelectValue>
                                  <Badge variant={getRoleBadgeVariant(user.role)}>
                                    {user.role === 'admin' && <Shield className="w-3 h-3 mr-1" />}
                                    {user.role}
                                  </Badge>
                                </SelectValue>
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="user">User</SelectItem>
                                <SelectItem value="master">Master</SelectItem>
                                <SelectItem value="admin">Admin</SelectItem>
                              </SelectContent>
                            </Select>
                          </TableCell>
                          <TableCell>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => openStarsDialog(user)}
                              disabled={updating[user.id]}
                            >
                              <Star className="w-4 h-4 mr-1 fill-yellow-500 text-yellow-500" />
                              {user.stars}
                            </Button>
                          </TableCell>
                          <TableCell className="text-muted-foreground">
                            {new Date(user.created_at).toLocaleDateString()}
                          </TableCell>
                          <TableCell className="text-right">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => navigate(`/admin/users/${user.id}`)}
                            >
                              View Details
                            </Button>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          )}
        </div>
      </main>

      <Dialog open={starsDialogOpen} onOpenChange={setStarsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Update Stars</DialogTitle>
            <DialogDescription>
              Update the star count for {selectedUser?.display_name || selectedUser?.login42}
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="stars" className="text-right">
                Stars
              </Label>
              <Input
                id="stars"
                type="number"
                value={newStars}
                onChange={(e) => setNewStars(parseInt(e.target.value) || 0)}
                className="col-span-3"
                min="0"
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setStarsDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button
              onClick={handleStarsUpdate}
              disabled={updating[selectedUser?.id]}
            >
              {updating[selectedUser?.id] && (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              )}
              Update Stars
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ManageUsers;
