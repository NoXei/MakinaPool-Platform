import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiClient, User } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { ArrowLeft, Ban, Clock, Unlock } from 'lucide-react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

const BlockedUsers = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [unblockingUserId, setUnblockingUserId] = useState<string | null>(null);
  const [confirmUnblockUserId, setConfirmUnblockUserId] = useState<string | null>(null);

  useEffect(() => {
    if (user?.role !== 'admin') {
      navigate('/home');
      return;
    }
    fetchBlockedUsers();
  }, [user, navigate]);

  const fetchBlockedUsers = async () => {
    try {
      setLoading(true);
      const response = await apiClient.getBlockedUsers();
      setUsers(response.users || []);
    } catch (error) {
      console.error('Failed to fetch blocked users:', error);
      toast({
        title: 'Error',
        description: 'Failed to load blocked users',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const getTimeRemaining = (blockedUntil: string) => {
    const until = new Date(blockedUntil);
    const now = new Date();
    const diff = until.getTime() - now.getTime();

    if (diff <= 0) return 'Expired';

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

    if (days > 0) {
      return `${days}d ${hours}h`;
    } else if (hours > 0) {
      return `${hours}h ${minutes}m`;
    } else {
      return `${minutes}m`;
    }
  };

  const handleUnblock = async (userId: string) => {
    try {
      setUnblockingUserId(userId);
      await apiClient.unblockUser(userId);
      
      toast({
        title: 'Success',
        description: 'User has been unblocked',
      });

      // Refresh the list
      await fetchBlockedUsers();
    } catch (error) {
      console.error('Failed to unblock user:', error);
      toast({
        title: 'Error',
        description: 'Failed to unblock user',
        variant: 'destructive',
      });
    } finally {
      setUnblockingUserId(null);
      setConfirmUnblockUserId(null);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 flex items-center justify-center">
        <div className="text-white">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
      <div className="container mx-auto p-6 space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate('/admin/manage-users')}
              className="text-gray-400 hover:text-white"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Manage Users
            </Button>
          </div>
        </div>

        <Card className="border-gray-800 shadow-xl">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-red-500/10 rounded-lg flex items-center justify-center">
                <Ban className="w-6 h-6 text-red-500" />
              </div>
              <div>
                <CardTitle className="text-2xl">Blocked Users</CardTitle>
                <CardDescription>
                  Manage temporarily blocked users ({users.length} currently blocked)
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {users.length === 0 ? (
              <div className="text-center py-12">
                <Ban className="w-12 h-12 text-gray-600 mx-auto mb-4" />
                <p className="text-gray-400">No blocked users</p>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>User</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Reason</TableHead>
                    <TableHead>Time Remaining</TableHead>
                    <TableHead>Blocked Until</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {users.map((blockedUser) => (
                    <TableRow key={blockedUser.id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Avatar className="h-10 w-10">
                            <AvatarImage src={blockedUser.avatar_url} />
                            <AvatarFallback>
                              {blockedUser.display_name?.charAt(0) || blockedUser.login42.charAt(0)}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <div className="font-medium">{blockedUser.display_name || blockedUser.login42}</div>
                            <div className="text-sm text-gray-400">{blockedUser.login42}</div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="capitalize">
                          {blockedUser.role}
                        </Badge>
                      </TableCell>
                      <TableCell className="max-w-xs">
                        <p className="text-sm text-gray-300 truncate">
                          {blockedUser.blocked_reason || 'No reason provided'}
                        </p>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Clock className="w-4 h-4 text-red-400" />
                          <span className="text-sm font-medium text-red-400">
                            {blockedUser.blocked_until ? getTimeRemaining(blockedUser.blocked_until) : '-'}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <span className="text-sm text-gray-400">
                          {blockedUser.blocked_until 
                            ? new Date(blockedUser.blocked_until).toLocaleString()
                            : '-'
                          }
                        </span>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setConfirmUnblockUserId(blockedUser.id)}
                          disabled={unblockingUserId === blockedUser.id}
                          className="border-green-500/20 hover:bg-green-500/10 hover:text-green-400"
                        >
                          <Unlock className="w-4 h-4 mr-2" />
                          Unblock
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>

      <AlertDialog open={!!confirmUnblockUserId} onOpenChange={(open) => !open && setConfirmUnblockUserId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Unblock User</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to unblock this user? They will immediately regain access to the platform.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => confirmUnblockUserId && handleUnblock(confirmUnblockUserId)}
              className="bg-green-600 hover:bg-green-700"
            >
              Unblock User
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default BlockedUsers;
