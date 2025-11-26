import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './ui/tooltip';
import { CheckCircle2, Clock, XCircle } from 'lucide-react';

interface TeamMember {
  user_id: string;
  user_name: string;
  user_avatar: string;
  user_login: string;
  status: 'subscribed' | 'submitted' | 'not_submitted' | 'validated' | 'rejected';
  module_title: string;
}

interface TeamAvatarStackProps {
  members: TeamMember[];
  maxDisplay?: number;
}

export const TeamAvatarStack = ({ members, maxDisplay = 6 }: TeamAvatarStackProps) => {
  const displayMembers = members.slice(0, maxDisplay);
  const remainingCount = members.length - maxDisplay;

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'validated':
        return <CheckCircle2 className="w-3 h-3 text-green-600" />;
      case 'rejected':
        return <XCircle className="w-3 h-3 text-red-600" />;
      case 'submitted':
      case 'not_submitted':
        return <Clock className="w-3 h-3 text-yellow-600" />;
      default:
        return <Clock className="w-3 h-3 text-blue-600" />;
    }
  };

  return (
    <TooltipProvider>
      <div className="flex -space-x-2">
        {displayMembers.map((member) => (
          <Tooltip key={member.user_id}>
            <TooltipTrigger>
              <div className="relative">
                <Avatar className="h-8 w-8 border-2 border-white">
                  <AvatarImage src={member.user_avatar} />
                  <AvatarFallback>{member.user_name[0]}</AvatarFallback>
                </Avatar>
                <div className="absolute -bottom-1 -right-1 bg-white rounded-full p-0.5">
                  {getStatusIcon(member.status)}
                </div>
              </div>
            </TooltipTrigger>
            <TooltipContent>
              <div className="text-sm">
                <p className="font-medium">{member.user_name}</p>
                <p className="text-gray-500 text-xs">{member.module_title}</p>
                <p className="text-gray-400 text-xs capitalize">{member.status.replace('_', ' ')}</p>
              </div>
            </TooltipContent>
          </Tooltip>
        ))}
        {remainingCount > 0 && (
          <div className="h-8 w-8 rounded-full border-2 border-white bg-gray-200 flex items-center justify-center text-xs font-medium">
            +{remainingCount}
          </div>
        )}
      </div>
    </TooltipProvider>
  );
};
