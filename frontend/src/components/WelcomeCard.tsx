import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { CheckCircle2, Info, AlertTriangle, Trophy } from 'lucide-react';

interface WelcomeCardProps {
  open: boolean;
  onClose: () => void;
  userName: string;
}

export const WelcomeCard = ({ open, onClose, userName }: WelcomeCardProps) => {
  const [hasRead, setHasRead] = useState(false);

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const target = e.target as HTMLDivElement;
    // Check if scrolled to bottom (with 10px threshold)
    const isAtBottom = target.scrollHeight - target.scrollTop <= target.clientHeight + 10;
    if (isAtBottom && !hasRead) {
      setHasRead(true);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && hasRead && onClose()}>
      <DialogContent className="max-w-2xl max-h-[80vh]">
        <DialogHeader>
          <DialogTitle className="text-2xl flex items-center gap-2">
            <Trophy className="h-6 w-6 text-yellow-500" />
            Welcome to MakinaPool Platform, {userName}!
          </DialogTitle>
          <DialogDescription>
            Please read these important rules and guidelines before you start
          </DialogDescription>
        </DialogHeader>

        <ScrollArea 
          className="h-[400px] pr-4" 
          onScrollCapture={handleScroll}
        >
          <div className="space-y-4">
            {/* Platform Rules */}
            <div className="space-y-2">
              <h3 className="text-lg font-semibold flex items-center gap-2">
                <Info className="h-5 w-5 text-blue-500" />
                Platform Rules
              </h3>
              <ul className="space-y-2 ml-7 text-sm text-muted-foreground">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 mt-0.5 text-green-500 flex-shrink-0" />
                  <span>You can only subscribe to one module at a time. Complete or file an empty submission before moving to another module.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 mt-0.5 text-green-500 flex-shrink-0" />
                  <span>Each module must be submitted for validation by a Master before you can earn stars.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 mt-0.5 text-green-500 flex-shrink-0" />
                  <span>Stars are earned by completing modules and projects. Accumulate stars to level up your skills.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 mt-0.5 text-green-500 flex-shrink-0" />
                  <span>You can view project subjects and module descriptions in Markdown format for detailed instructions.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 mt-0.5 text-green-500 flex-shrink-0" />
                  <span>Track your progress on the Masters Board to see how you compare with your peers.</span>
                </li>
              </ul>
            </div>

            <Separator />

            {/* Project Workflow */}
            <div className="space-y-2">
              <h3 className="text-lg font-semibold flex items-center gap-2">
                <Info className="h-5 w-5 text-purple-500" />
                Project Workflow
              </h3>
              <ol className="space-y-2 ml-7 text-sm text-muted-foreground list-decimal">
                <li>Browse available projects and select one that interests you.</li>
                <li>Subscribe to a module within the project to start working on it.</li>
                <li>Complete the module requirements and submit your work.</li>
                <li>Wait for a Master to validate your submission.</li>
                <li>If approved, you earn stars and can move to the next module.</li>
                <li>If rejected, review the feedback and resubmit after improvements.</li>
              </ol>
            </div>

            <Separator />

            {/* Important Notes */}
            <div className="space-y-2">
              <h3 className="text-lg font-semibold flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-orange-500" />
                Important Notes
              </h3>
              <ul className="space-y-2 ml-7 text-sm text-muted-foreground">
                <li className="flex items-start gap-2">
                  <span className="text-orange-500 font-bold">•</span>
                  <span>Filing an empty submission will mark the module as "Not Submitted" and allow you to subscribe to another module. Use this if you want to skip a module temporarily.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-orange-500 font-bold">•</span>
                  <span>Be respectful and professional in all interactions with Masters and fellow students.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-orange-500 font-bold">•</span>
                  <span>Plagiarism and cheating are strictly prohibited and may result in account suspension.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-orange-500 font-bold">•</span>
                  <span>If you encounter any technical issues, please contact the administrators.</span>
                </li>
              </ul>
            </div>

            <Separator />

            <div className="bg-muted p-4 rounded-lg">
              <p className="text-sm text-muted-foreground">
                <strong>Ready to start?</strong> Browse the available projects and begin your learning journey! 
                Good luck and have fun building amazing projects! 🚀
              </p>
            </div>
          </div>
        </ScrollArea>

        <DialogFooter className="flex-col sm:flex-row gap-2">
          {!hasRead && (
            <p className="text-xs text-muted-foreground mb-2 sm:mb-0">
              Please scroll to the bottom to continue
            </p>
          )}
          <Button 
            onClick={onClose} 
            disabled={!hasRead}
            className="w-full sm:w-auto"
          >
            I Understand, Let's Start!
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
