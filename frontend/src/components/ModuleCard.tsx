import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { CheckCircle2, XCircle, Clock, FileCheck, Lock, ExternalLink } from 'lucide-react';
import { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from './ui/dialog';
import { ScrollArea } from './ui/scroll-area';
import { Separator } from './ui/separator';

interface ModuleCardProps {
  module: {
    id: string;
    title: string;
    description: string;
    display_order: number;
    description_markdown?: string;
    subscription?: {
      user_id: string;
      user_login: string;
      user_name: string;
      user_avatar: string;
      status: 'subscribed' | 'submitted' | 'not_submitted' | 'validated' | 'rejected';
      subscribed_at: string;
      submitted_at?: string;
      validation_feedback?: string;
    };
  };
  currentUserId?: string;
  onSubscribe?: (moduleId: string) => void;
  onUnsubscribe?: (moduleId: string) => void;
  onSubmit?: (moduleId: string) => void;
  onFileEmpty?: (moduleId: string) => void;
  isLoading?: boolean;
}

export const ModuleCard = ({
  module,
  currentUserId,
  onSubscribe,
  onUnsubscribe,
  onSubmit,
  onFileEmpty,
  isLoading = false
}: ModuleCardProps) => {
  const { subscription } = module;
  const isMySubscription = subscription?.user_id === currentUserId;
  const isAvailable = !subscription;
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const getStatusBadge = () => {
    if (!subscription) {
      return <Badge variant="outline" className="bg-green-50 text-green-700 border-green-300">Available</Badge>;
    }

    // If someone else has this module, show "Taken"
    if (!isMySubscription) {
      return (
        <Badge variant="outline" className="bg-gray-100 text-gray-700 border-gray-300">
          <Lock className="w-3 h-3 mr-1" />
          Claimed
        </Badge>
      );
    }

    // For my subscriptions, show detailed status
    switch (subscription.status) {
      case 'subscribed':
        return (
          <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-300">
            <Clock className="w-3 h-3 mr-1" />
            In Progress
          </Badge>
        );
      case 'submitted':
        return (
          <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-300">
            <FileCheck className="w-3 h-3 mr-1" />
            Submitted
          </Badge>
        );
      case 'not_submitted':
        return (
          <Badge variant="outline" className="bg-orange-50 text-orange-700 border-orange-300">
            <XCircle className="w-3 h-3 mr-1" />
            Empty Submission
          </Badge>
        );
      case 'validated':
        return (
          <Badge variant="outline" className="bg-green-50 text-green-700 border-green-300">
            <CheckCircle2 className="w-3 h-3 mr-1" />
            Validated
          </Badge>
        );
      case 'rejected':
        return (
          <Badge variant="outline" className="bg-red-50 text-red-700 border-red-300">
            <XCircle className="w-3 h-3 mr-1" />
            Rejected
          </Badge>
        );
      default:
        return null;
    }
  };

  // Parse markdown to extract description and sections
  const parseModuleInfo = () => {
    if (!module.description_markdown) return { goal: '', tasks: '', hardware: '', deliverables: '', description: '' };
    
    const lines = module.description_markdown.split('\n');
    let goal = '';
    let tasks = '';
    let hardware = '';
    let deliverables = '';
    let description = '';
    let currentSection = '';
    let foundFirstSection = false;
    
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      
      // Skip the main title (starts with # Module or just #)
      if (line.startsWith('# Module') || (line.startsWith('# ') && i === 0)) {
        continue;
      }
      
      // Check for section headers
      if (line.startsWith('## Goal')) {
        currentSection = 'goal';
        foundFirstSection = true;
        continue;
      } else if (line.startsWith('## Task')) {
        currentSection = 'tasks';
        foundFirstSection = true;
        continue;
      } else if (line.startsWith('## Hardware')) {
        currentSection = 'hardware';
        foundFirstSection = true;
        continue;
      } else if (line.startsWith('## Deliverables')) {
        currentSection = 'deliverables';
        foundFirstSection = true;
        continue;
      } else if (line.startsWith('##')) {
        currentSection = '';
        foundFirstSection = true;
        continue;
      }
      
      // Capture description (text before any ## section)
      if (!foundFirstSection && line.trim()) {
        description += line + '\n';
      }
      
      // Capture section content
      if (currentSection === 'goal' && line.trim()) {
        goal += line + '\n';
      } else if (currentSection === 'tasks' && line.trim()) {
        tasks += line + '\n';
      } else if (currentSection === 'hardware' && line.trim()) {
        hardware += line + '\n';
      } else if (currentSection === 'deliverables' && line.trim()) {
        deliverables += line + '\n';
      }
    }
    
    return { 
      goal: goal.trim(), 
      tasks: tasks.trim(),
      hardware: hardware.trim(),
      deliverables: deliverables.trim(),
      description: description.trim()
    };
  };

  const moduleInfo = parseModuleInfo();
  const canUnsubscribe = isMySubscription && subscription?.status === 'subscribed';
  const canSubmit = isMySubscription && subscription?.status === 'subscribed';
  const canFileEmpty = isMySubscription && subscription?.status === 'subscribed';
  const canRetry = isMySubscription && subscription?.status === 'rejected';

  const handleAction = (action: () => void) => {
    action();
    setIsDialogOpen(false);
  };

  return (
    <>
      <Card className={`${isMySubscription ? 'border-blue-500 border-2 shadow-lg' : 'hover:shadow-md'} transition-all duration-200 cursor-pointer`}>
        <CardHeader className="pb-3">
          <div className="flex justify-between items-start gap-3">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-xs font-mono text-muted-foreground bg-muted px-2 py-1 rounded">
                  #{module.display_order}
                </span>
                {getStatusBadge()}
              </div>
              <CardTitle className="text-xl leading-tight">{module.title}</CardTitle>
              <CardDescription className="mt-2 text-sm line-clamp-2">
                {module.description}
              </CardDescription>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-3 pb-3">
          {/* Goal Section */}
          {moduleInfo.goal && (
            <div className="bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800 rounded-lg p-3">
              <h4 className="text-xs font-semibold text-blue-900 dark:text-blue-100 uppercase tracking-wide mb-1.5">
                Goal
              </h4>
              <p className="text-sm text-blue-800 dark:text-blue-200 leading-relaxed line-clamp-2">
                {moduleInfo.goal}
              </p>
            </div>
          )}

          {/* Subscription Info */}
          {subscription && (
            <div className="flex items-center gap-2 p-2 bg-muted rounded-md">
              <Avatar className="h-7 w-7">
                <AvatarImage src={subscription.user_avatar} />
                <AvatarFallback className="text-xs">{subscription.user_name[0]}</AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">
                  {isMySubscription ? 'Your Module' : subscription.user_name}
                </p>
              </div>
              {subscription.status === 'validated' && (
                <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-300 shrink-0">
                  +1 ⭐
                </Badge>
              )}
            </div>
          )}
        </CardContent>

        <CardFooter className="pt-0">
          <Button
            variant="outline"
            className="w-full"
            size="sm"
            onClick={() => setIsDialogOpen(true)}
          >
            <ExternalLink className="w-4 h-4 mr-2" />
            View Details
          </Button>
        </CardFooter>
      </Card>

      {/* Details Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh]">
          <DialogHeader>
            <div className="flex items-center gap-3 mb-2">
              <span className="text-xs font-mono text-muted-foreground bg-muted px-2 py-1 rounded">
                #{module.display_order}
              </span>
              {getStatusBadge()}
            </div>
            <DialogTitle className="text-2xl">{module.title}</DialogTitle>
            <DialogDescription className="text-base">
              {module.description}
            </DialogDescription>
          </DialogHeader>

          <ScrollArea className="max-h-[50vh] pr-4">
            <div className="space-y-4">
              {/* Module Description */}
              {moduleInfo.description && (
                <div>
                  <h3 className="text-lg font-semibold mb-2">Description</h3>
                  <div className="bg-muted/50 rounded-lg p-4">
                    <p className="text-muted-foreground leading-relaxed">
                      {moduleInfo.description}
                    </p>
                  </div>
                </div>
              )}

              {/* Subscription Info */}
              {subscription && (
                <div className="flex items-center gap-3 p-3 bg-muted rounded-lg">
                  <Avatar className="h-10 w-10">
                    <AvatarImage src={subscription.user_avatar} />
                    <AvatarFallback>{subscription.user_name[0]}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <p className="font-medium">
                      {isMySubscription ? 'Your Module' : `Claimed by ${subscription.user_name}`}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Subscribed {new Date(subscription.subscribed_at).toLocaleDateString()}
                    </p>
                  </div>
                  {subscription.status === 'validated' && (
                    <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-300">
                      +1 ⭐
                    </Badge>
                  )}
                </div>
              )}

              {/* Validation Feedback */}
              {subscription?.validation_feedback && (
                <div className="p-4 bg-yellow-50 dark:bg-yellow-950/20 border border-yellow-200 dark:border-yellow-800 rounded-lg">
                  <p className="text-sm font-semibold text-yellow-900 dark:text-yellow-100 uppercase tracking-wide mb-2">
                    Validation Feedback
                  </p>
                  <p className="text-sm text-yellow-800 dark:text-yellow-200">
                    {subscription.validation_feedback}
                  </p>
                </div>
              )}

              {/* Goal */}
              {moduleInfo.goal && (
                <div>
                  <h3 className="text-lg font-semibold mb-2 flex items-center gap-2">
                    <span className="text-blue-600">Goal</span>
                  </h3>
                  <div className="bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
                    <p className="text-blue-900 dark:text-blue-100 leading-relaxed">
                      {moduleInfo.goal}
                    </p>
                  </div>
                </div>
              )}

              <Separator />

              {/* Hardware */}
              {moduleInfo.hardware && (
                <div>
                  <h3 className="text-lg font-semibold mb-2">Hardware Required</h3>
                  <div className="prose prose-sm dark:prose-invert max-w-none bg-muted/50 rounded-lg p-4">
                    <ReactMarkdown>{moduleInfo.hardware}</ReactMarkdown>
                  </div>
                </div>
              )}

              {/* Tasks */}
              {moduleInfo.tasks && (
                <div>
                  <h3 className="text-lg font-semibold mb-2">Tasks</h3>
                  <div className="prose prose-sm dark:prose-invert max-w-none bg-muted/50 rounded-lg p-4">
                    <ReactMarkdown>{moduleInfo.tasks}</ReactMarkdown>
                  </div>
                </div>
              )}

              {/* Deliverables */}
              {moduleInfo.deliverables && (
                <div>
                  <h3 className="text-lg font-semibold mb-2">Deliverables</h3>
                  <div className="prose prose-sm dark:prose-invert max-w-none bg-muted/50 rounded-lg p-4">
                    <ReactMarkdown>{moduleInfo.deliverables}</ReactMarkdown>
                  </div>
                </div>
              )}
            </div>
          </ScrollArea>

          <DialogFooter className="flex gap-2 sm:gap-2">
            {isAvailable && onSubscribe && (
              <Button
                onClick={() => handleAction(() => onSubscribe(module.id))}
                disabled={isLoading}
                className="flex-1"
              >
                Subscribe to Module
              </Button>
            )}

            {canUnsubscribe && onUnsubscribe && (
              <Button
                variant="outline"
                onClick={() => handleAction(() => onUnsubscribe(module.id))}
                disabled={isLoading}
              >
                Unsubscribe
              </Button>
            )}

            {canSubmit && onSubmit && (
              <>
                <Button
                  onClick={() => handleAction(() => onSubmit(module.id))}
                  disabled={isLoading}
                  className="flex-1"
                >
                  Submit Module
                </Button>
                {canFileEmpty && onFileEmpty && (
                  <Button
                    variant="outline"
                    onClick={() => handleAction(() => onFileEmpty(module.id))}
                    disabled={isLoading}
                  >
                    File Empty
                  </Button>
                )}
              </>
            )}

            {canRetry && onSubmit && (
              <Button
                onClick={() => handleAction(() => onSubmit(module.id))}
                disabled={isLoading}
                className="flex-1"
              >
                Retry Submission
              </Button>
            )}

            {!isMySubscription && !isAvailable && (
              <div className="flex-1 text-center py-2 text-sm text-muted-foreground">
                <Lock className="w-4 h-4 inline mr-1" />
                Module claimed by {subscription?.user_name}
              </div>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};
