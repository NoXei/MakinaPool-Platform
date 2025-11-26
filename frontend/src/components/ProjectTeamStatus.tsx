import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Progress } from './ui/progress';
import { CheckCircle2, Clock, Users } from 'lucide-react';

interface ProjectTeamStatusProps {
  totalModules: number;
  subscribedModules: number;
  submittedModules: number;
  validatedModules: number;
}

export const ProjectTeamStatus = ({
  totalModules,
  subscribedModules,
  submittedModules,
  validatedModules
}: ProjectTeamStatusProps) => {
  const subscriptionProgress = (subscribedModules / totalModules) * 100;
  const submissionProgress = (submittedModules / totalModules) * 100;
  const validationProgress = (validatedModules / totalModules) * 100;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg flex items-center gap-2">
          <Users className="w-5 h-5" />
          Team Progress
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">Modules Claimed</span>
            <span className="font-medium">{subscribedModules}/{totalModules}</span>
          </div>
          <Progress value={subscriptionProgress} className="h-2" />
        </div>

        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-gray-600 flex items-center gap-1">
              <Clock className="w-4 h-4" />
              Modules Submitted
            </span>
            <span className="font-medium">{submittedModules}/{totalModules}</span>
          </div>
          <Progress value={submissionProgress} className="h-2 bg-yellow-100" />
        </div>

        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-gray-600 flex items-center gap-1">
              <CheckCircle2 className="w-4 h-4" />
              Modules Validated
            </span>
            <span className="font-medium">{validatedModules}/{totalModules}</span>
          </div>
          <Progress value={validationProgress} className="h-2 bg-green-100" />
        </div>

        {submittedModules === totalModules && validatedModules === 0 && (
          <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
            <p className="text-sm text-blue-800 font-medium">
              🎉 All modules submitted! Waiting for master validation...
            </p>
          </div>
        )}

        {validatedModules === totalModules && (
          <div className="mt-4 p-3 bg-green-50 rounded-lg border border-green-200">
            <p className="text-sm text-green-800 font-medium">
              ✅ Project completed! All modules validated.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
