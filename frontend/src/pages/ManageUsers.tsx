import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Loader2, Star, Shield, Ban, CheckCircle, Clock, AlertTriangle, Users } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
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
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { useState, useEffect } from "react";
import { apiClient } from "@/lib/api";
import { toast } from "sonner";

const ManageUsers = () => {
  const navigate = useNavigate();
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState<Record<string, boolean>>({});
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [userSubscriptions, setUserSubscriptions] = useState<any[]>([]);
  const [loadingSubscriptions, setLoadingSubscriptions] = useState(false);
  const [newStars, setNewStars] = useState<number>(0);
  const [blockDuration, setBlockDuration] = useState<number>(24);
  const [blockReason, setBlockReason] = useState<string>("");
  const [starsDialogOpen, setStarsDialogOpen] = useState(false);
  const [detailsDialogOpen, setDetailsDialogOpen] = useState(false);
  const [blockDialogOpen, setBlockDialogOpen] = useState(false);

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
    // Prevent admin from changing their own role
    if (userId === currentUser?.id) {
      toast.error('You cannot change your own role');
      return;
    }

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

  const handleBlockUser = async () => {
    if (!selectedUser) return;

    setUpdating({ ...updating, [selectedUser.id]: true });
    try {
      await apiClient.blockUser(selectedUser.id, blockDuration, blockReason);
      toast.success(`User blocked for ${blockDuration} hour(s)`);
      setBlockDialogOpen(false);
      setDetailsDialogOpen(false);
      await fetchUsers();
    } catch (error: any) {
      console.error('Failed to block user:', error);
      toast.error(error.message || 'Failed to block user');
    } finally {
      setUpdating({ ...updating, [selectedUser.id]: false });
    }
  };

  const handleUnblockUser = async () => {
    if (!selectedUser) return;

    setUpdating({ ...updating, [selectedUser.id]: true });
    try {
      await apiClient.unblockUser(selectedUser.id);
      toast.success('User unblocked successfully!');
      setDetailsDialogOpen(false);
      await fetchUsers();
    } catch (error: any) {
      console.error('Failed to unblock user:', error);
      toast.error(error.message || 'Failed to unblock user');
    } finally {
      setUpdating({ ...updating, [selectedUser.id]: false });
    }
  };

  const openStarsDialog = (user: any) => {
    setSelectedUser(user);
    setNewStars(user.stars);
    setStarsDialogOpen(true);
  };

  const openDetailsDialog = async (user: any) => {
    setSelectedUser(user);
    setDetailsDialogOpen(true);
    
    // Fetch user subscriptions
    setLoadingSubscriptions(true);
    try {
      const response = await fetch(`/api/users/${user.id}`, {
        headers: {
          'Authorization': `Bearer ${apiClient.getToken()}`
        }
      });
      const data = await response.json();
      setUserSubscriptions(data.subscriptions || []);
    } catch (error) {
      console.error('Failed to fetch user subscriptions:', error);
      setUserSubscriptions([]);
    } finally {
      setLoadingSubscriptions(false);
    }
  };

  const handleUnsubscribe = async (subscriptionId: string, moduleTitle: string) => {
    if (!selectedUser) return;
    
    try {
      setUpdating({ ...updating, [`unsub-${subscriptionId}`]: true });
      await apiClient.forceUnsubscribe(subscriptionId, selectedUser.id);
      toast.success(`Unsubscribed from ${moduleTitle}`);
      
      // Refresh subscriptions
      const response = await fetch(`/api/users/${selectedUser.id}`, {
        headers: {
          'Authorization': `Bearer ${apiClient.getToken()}`
        }
      });
      const data = await response.json();
      setUserSubscriptions(data.subscriptions || []);
    } catch (error: any) {
      console.error('Failed to unsubscribe:', error);
      toast.error(error.message || 'Failed to unsubscribe user');
    } finally {
      setUpdating({ ...updating, [`unsub-${subscriptionId}`]: false });
    }
  };

  const openBlockDialog = () => {
    setBlockDuration(24);
    setBlockReason("");
    setBlockDialogOpen(true);
  };

  const getRoleBadgeVariant = (role: string) => {
    switch (role) {
      case 'admin':
        return 'destructive';
      case 'master':
        return 'default';
      case 'visitor':
        return 'outline';
      default:
        return 'secondary';
    }
  };

  const isUserBlocked = (user: any) => {
    if (!user.is_blocked) return false;
    if (!user.blocked_until) return true;
    return new Date(user.blocked_until) > new Date();
  };

  const getBlockedTimeRemaining = (blockedUntil: string) => {
    const now = new Date();
    const until = new Date(blockedUntil);
    const diffMs = until.getTime() - now.getTime();
    
    if (diffMs <= 0) return "Expired";
    
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffMins = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
    
    if (diffHours > 24) {
      const days = Math.floor(diffHours / 24);
      return `${days}d ${diffHours % 24}h remaining`;
    } else if (diffHours > 0) {
      return `${diffHours}h ${diffMins}m remaining`;
    } else {
      return `${diffMins}m remaining`;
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
            <div className="flex gap-2">
              <Button 
                variant="destructive"
                onClick={() => navigate("/admin/blocked-users")}
              >
                <Ban className="w-4 h-4 mr-2" />
                Blocked Users
              </Button>
              <Button variant="ghost" onClick={() => navigate("/admin")}>
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Dashboard
              </Button>
            </div>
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
                      <TableHead>Status</TableHead>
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
                      const blocked = isUserBlocked(user);

                      return (
                        <TableRow key={user.id} className={blocked ? "opacity-60" : ""}>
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
                              disabled={updating[user.id] || blocked || user.id === currentUser?.id}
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
                                <SelectItem value="visitor">Visitor</SelectItem>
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
                              disabled={updating[user.id] || blocked}
                            >
                              <Star className="w-4 h-4 mr-1 fill-yellow-500 text-yellow-500" />
                              {user.stars}
                            </Button>
                          </TableCell>
                          <TableCell>
                            {blocked ? (
                              <Badge variant="destructive" className="gap-1">
                                <Ban className="w-3 h-3" />
                                Blocked
                              </Badge>
                            ) : (
                              <Badge variant="outline" className="gap-1 bg-green-50 text-green-700 border-green-300">
                                <CheckCircle className="w-3 h-3" />
                                Active
                              </Badge>
                            )}
                          </TableCell>
                          <TableCell className="text-muted-foreground">
                            {new Date(user.created_at).toLocaleDateString()}
                          </TableCell>
                          <TableCell className="text-right">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => openDetailsDialog(user)}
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

      {/* User Details Dialog */}
      <Dialog open={detailsDialogOpen} onOpenChange={(open) => {
        setDetailsDialogOpen(open);
        if (!open) {
          // Clear selected user and subscriptions when closing
          setSelectedUser(null);
          setUserSubscriptions([]);
        }
      }}>
        <DialogContent className="max-w-2xl max-h-[90vh]">
          <DialogHeader>
            <DialogTitle>User Details</DialogTitle>
            <DialogDescription>
              Comprehensive information and management options
            </DialogDescription>
          </DialogHeader>
          
          {selectedUser ? (
            <ScrollArea className="max-h-[60vh]">
              <div className="space-y-6 pr-4">
                {/* User Profile Section */}
                <div className="flex items-center gap-4 p-4 bg-muted rounded-lg">
                  <Avatar className="w-20 h-20 border-4 border-border">
                    <AvatarImage src={selectedUser.avatar_url} />
                    <AvatarFallback className="bg-primary text-primary-foreground text-2xl">
                      {selectedUser.display_name?.substring(0, 2).toUpperCase() || "??"}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <h3 className="text-xl font-bold">{selectedUser.display_name || selectedUser.login42}</h3>
                    <p className="text-muted-foreground">@{selectedUser.login42}</p>
                    <div className="flex items-center gap-2 mt-2">
                      <Badge variant={getRoleBadgeVariant(selectedUser.role)}>
                        {selectedUser.role === 'admin' && <Shield className="w-3 h-3 mr-1" />}
                        {selectedUser.role}
                      </Badge>
                      <Badge variant="outline" className="gap-1">
                        <Star className="w-3 h-3 fill-yellow-500 text-yellow-500" />
                        {selectedUser.stars} stars
                      </Badge>
                    </div>
                  </div>
                </div>

                <Separator />

                {/* Account Information */}
                <div>
                  <h4 className="text-sm font-semibold mb-3 flex items-center gap-2">
                    <Clock className="w-4 h-4" />
                    Account Information
                  </h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between py-2 px-3 bg-muted/50 rounded">
                      <span className="text-muted-foreground">Email:</span>
                      <span className="font-medium">{selectedUser.email || 'N/A'}</span>
                    </div>
                    <div className="flex justify-between py-2 px-3 bg-muted/50 rounded">
                      <span className="text-muted-foreground">Joined:</span>
                      <span className="font-medium">{new Date(selectedUser.created_at).toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between py-2 px-3 bg-muted/50 rounded">
                      <span className="text-muted-foreground">First Login Completed:</span>
                      <span className="font-medium">
                        {selectedUser.first_login_completed ? (
                          <Badge variant="outline" className="bg-green-50 text-green-700 border-green-300">Yes</Badge>
                        ) : (
                          <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-300">No</Badge>
                        )}
                      </span>
                    </div>
                  </div>
                </div>

                <Separator />

                {/* Block Status Section */}
                <div>
                  <h4 className="text-sm font-semibold mb-3 flex items-center gap-2">
                    {isUserBlocked(selectedUser) ? (
                      <>
                        <Ban className="w-4 h-4 text-red-600" />
                        Block Status - ACTIVE
                      </>
                    ) : (
                      <>
                        <CheckCircle className="w-4 h-4 text-green-600" />
                        Block Status - None
                      </>
                    )}
                  </h4>
                  
                  {isUserBlocked(selectedUser) ? (
                    <div className="space-y-3 p-4 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800 rounded-lg">
                      <div className="flex items-center gap-2 text-red-800 dark:text-red-200">
                        <AlertTriangle className="w-4 h-4" />
                        <span className="font-semibold">This user is currently blocked</span>
                      </div>
                      
                      {selectedUser.blocked_until && (
                        <div className="text-sm space-y-1">
                          <div className="flex justify-between">
                            <span className="text-red-700 dark:text-red-300">Blocked Until:</span>
                            <span className="font-medium text-red-900 dark:text-red-100">
                              {new Date(selectedUser.blocked_until).toLocaleString()}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-red-700 dark:text-red-300">Time Remaining:</span>
                            <span className="font-medium text-red-900 dark:text-red-100">
                              {getBlockedTimeRemaining(selectedUser.blocked_until)}
                            </span>
                          </div>
                        </div>
                      )}
                      
                      {selectedUser.blocked_reason && (
                        <div className="text-sm">
                          <span className="text-red-700 dark:text-red-300 font-medium">Reason:</span>
                          <p className="text-red-800 dark:text-red-200 mt-1 p-2 bg-red-100 dark:bg-red-900/30 rounded">
                            {selectedUser.blocked_reason}
                          </p>
                        </div>
                      )}
                      
                      <Button
                        variant="destructive"
                        className="w-full mt-2"
                        onClick={handleUnblockUser}
                        disabled={updating[selectedUser.id]}
                      >
                        {updating[selectedUser.id] && (
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        )}
                        <CheckCircle className="w-4 h-4 mr-2" />
                        Unblock User
                      </Button>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <p className="text-sm text-muted-foreground">
                        This user is not currently blocked. You can temporarily block their account if needed.
                      </p>
                      <Button
                        variant="outline"
                        className="w-full"
                        onClick={openBlockDialog}
                      >
                        <Ban className="w-4 h-4 mr-2" />
                        Block User
                      </Button>
                    </div>
                  )}
                </div>

                <Separator />

                {/* Module Subscriptions Section */}
                <div>
                  <h4 className="text-sm font-semibold mb-3 flex items-center gap-2">
                    <Users className="w-4 h-4" />
                    Module Subscriptions
                  </h4>
                  
                  {loadingSubscriptions ? (
                    <div className="flex justify-center py-4">
                      <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
                    </div>
                  ) : userSubscriptions.length === 0 ? (
                    <div className="text-center py-6 px-4 bg-muted/50 rounded-lg">
                      <p className="text-sm text-muted-foreground">
                        User is not subscribed to any modules.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <p className="text-sm text-muted-foreground mb-3">
                        User is currently subscribed to {userSubscriptions.length} module{userSubscriptions.length !== 1 ? 's' : ''}:
                      </p>
                      {userSubscriptions.map((sub: any) => (
                        <div key={sub.id} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg border">
                          <div className="flex-1">
                            <p className="font-medium text-sm">{sub.module_title}</p>
                            <p className="text-xs text-muted-foreground">{sub.project_title}</p>
                            <div className="flex items-center gap-2 mt-1">
                              <Badge variant="outline" className="text-xs capitalize">
                                {sub.status}
                              </Badge>
                              <span className="text-xs text-muted-foreground">
                                {sub.star_reward} ⭐
                              </span>
                            </div>
                          </div>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => handleUnsubscribe(sub.module_id, sub.module_title)}
                            disabled={updating[`unsub-${sub.id}`] || sub.status === 'validated'}
                            title={sub.status === 'validated' ? 'Cannot unsubscribe from validated module' : 'Unsubscribe user from this module'}
                          >
                            {updating[`unsub-${sub.id}`] ? (
                              <Loader2 className="w-3 h-3 animate-spin" />
                            ) : (
                              'Unsub'
                            )}
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <Separator />

                {/* Management Actions */}
                <div>
                  <h4 className="text-sm font-semibold mb-3">Quick Actions</h4>
                  <div className="grid grid-cols-2 gap-2">
                    <Button
                      variant="outline"
                      onClick={() => {
                        setDetailsDialogOpen(false);
                        openStarsDialog(selectedUser);
                      }}
                      disabled={isUserBlocked(selectedUser)}
                    >
                      <Star className="w-4 h-4 mr-2" />
                      Edit Stars
                    </Button>
                  </div>
                </div>
              </div>
            </ScrollArea>
          ) : (
            <div className="flex justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Block User Dialog */}
      <Dialog open={blockDialogOpen} onOpenChange={setBlockDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Block User</DialogTitle>
            <DialogDescription>
              Temporarily block {selectedUser?.display_name || selectedUser?.login42} from accessing the platform
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="duration">Duration (hours)</Label>
              <Select
                value={blockDuration.toString()}
                onValueChange={(value) => setBlockDuration(parseInt(value))}
              >
                <SelectTrigger id="duration">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">1 hour</SelectItem>
                  <SelectItem value="6">6 hours</SelectItem>
                  <SelectItem value="12">12 hours</SelectItem>
                  <SelectItem value="24">24 hours (1 day)</SelectItem>
                  <SelectItem value="48">48 hours (2 days)</SelectItem>
                  <SelectItem value="72">72 hours (3 days)</SelectItem>
                  <SelectItem value="168">168 hours (1 week)</SelectItem>
                  <SelectItem value="336">336 hours (2 weeks)</SelectItem>
                  <SelectItem value="720">720 hours (30 days)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="reason">Reason (optional)</Label>
              <Textarea
                id="reason"
                placeholder="Come to bocal."
                value={blockReason}
                onChange={(e) => setBlockReason(e.target.value)}
                rows={3}
              />
            </div>

            <div className="p-3 bg-yellow-50 dark:bg-yellow-950/20 border border-yellow-200 dark:border-yellow-800 rounded-lg">
              <p className="text-sm text-yellow-800 dark:text-yellow-200">
                <AlertTriangle className="w-4 h-4 inline mr-1" />
                The user will be unable to log in or access any platform features until the block expires.
              </p>
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setBlockDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleBlockUser}
              disabled={updating[selectedUser?.id]}
            >
              {updating[selectedUser?.id] && (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              )}
              <Ban className="w-4 h-4 mr-2" />
              Block User
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ManageUsers;
