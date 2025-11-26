import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Ban, Clock } from 'lucide-react';

const Blocked = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [timeRemaining, setTimeRemaining] = useState<string>('');

  const blockedUntil = searchParams.get('blocked_until');
  const blockedReason = searchParams.get('blocked_reason') || 'No reason provided';

  useEffect(() => {
    if (!blockedUntil) {
      navigate('/');
      return;
    }

    const updateTimeRemaining = () => {
      const until = new Date(blockedUntil);
      const now = new Date();
      const diff = until.getTime() - now.getTime();

      if (diff <= 0) {
        setTimeRemaining('Block expired');
        return;
      }

      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

      if (days > 0) {
        setTimeRemaining(`${days} day${days > 1 ? 's' : ''} ${hours} hour${hours !== 1 ? 's' : ''}`);
      } else if (hours > 0) {
        setTimeRemaining(`${hours} hour${hours !== 1 ? 's' : ''} ${minutes} minute${minutes !== 1 ? 's' : ''}`);
      } else {
        setTimeRemaining(`${minutes} minute${minutes !== 1 ? 's' : ''}`);
      }
    };

    updateTimeRemaining();
    const interval = setInterval(updateTimeRemaining, 60000); // Update every minute

    return () => clearInterval(interval);
  }, [blockedUntil, navigate]);

  const handleLogout = () => {
    localStorage.removeItem('auth_token');
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 flex items-center justify-center p-4">
      <Card className="w-full max-w-2xl border-red-500/20 shadow-2xl">
        <CardHeader className="text-center space-y-4">
          <div className="mx-auto w-20 h-20 bg-red-500/10 rounded-full flex items-center justify-center">
            <Ban className="w-10 h-10 text-red-500" />
          </div>
          <CardTitle className="text-3xl font-bold text-red-500">
            Account Blocked
          </CardTitle>
          <CardDescription className="text-lg">
            You are unable to access the platform
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="bg-gray-800/50 rounded-lg p-6 space-y-4">
            <div className="flex items-start gap-3">
              <Clock className="w-5 h-5 text-blue-400 mt-1 flex-shrink-0" />
              <div className="space-y-1">
                <p className="text-sm font-medium text-gray-300">Duration</p>
                <p className="text-xl font-semibold text-white">{timeRemaining}</p>
                {blockedUntil && (
                  <p className="text-sm text-gray-400">
                    Until {new Date(blockedUntil).toLocaleString()}
                  </p>
                )}
              </div>
            </div>

            <div className="border-t border-gray-700 pt-4">
              <p className="text-sm font-medium text-gray-300 mb-2">Reason</p>
              <p className="text-base text-gray-100 leading-relaxed">
                {blockedReason}
              </p>
            </div>
          </div>

          <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-lg p-4">
            <p className="text-sm text-yellow-200">
              If you believe this is a mistake, please contact the platform administrator.
            </p>
          </div>

          <Button 
            onClick={handleLogout}
            variant="outline"
            className="w-full"
          >
            Return to Login
          </Button>
        </CardContent>
      </Card>
    </div>
  );
};

export default Blocked;
