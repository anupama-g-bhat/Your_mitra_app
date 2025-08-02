import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { CheckCircle, XCircle, X, Calendar } from 'lucide-react';
import type { Habit, CheckIn } from '@/types';

interface DailyCheckInProps {
  habits: Habit[];
  onComplete: (checkIns: CheckIn[]) => void;
  onCancel: () => void;
}

export default function DailyCheckIn({ habits, onComplete, onCancel }: DailyCheckInProps) {
  const [checkIns, setCheckIns] = useState<{ [habitId: string]: { completed: boolean; skippedReason?: string } }>({});
  const [currentHabitIndex, setCurrentHabitIndex] = useState(0);
  const [skippedReason, setSkippedReason] = useState('');
  const [showSkipForm, setShowSkipForm] = useState(false);

  const activeHabits = habits.filter(h => h.isActive);
  const currentHabit = activeHabits[currentHabitIndex];

  const handleComplete = () => {
    setCheckIns(prev => ({
      ...prev,
      [currentHabit.id]: { completed: true }
    }));
    moveToNext();
  };

  const handleSkip = () => {
    if (!showSkipForm) {
      setShowSkipForm(true);
      return;
    }

    setCheckIns(prev => ({
      ...prev,
      [currentHabit.id]: { completed: false, skippedReason: skippedReason.trim() || 'No reason provided' }
    }));
    setSkippedReason('');
    setShowSkipForm(false);
    moveToNext();
  };

  const moveToNext = () => {
    if (currentHabitIndex < activeHabits.length - 1) {
      setCurrentHabitIndex(currentHabitIndex + 1);
    } else {
      // All habits checked, complete the check-in
      const finalCheckIns: CheckIn[] = activeHabits.map(habit => ({
        id: crypto.randomUUID(),
        habitId: habit.id,
        date: new Date().toISOString().split('T')[0],
        completed: checkIns[habit.id]?.completed || false,
        skippedReason: checkIns[habit.id]?.skippedReason
      }));
      onComplete(finalCheckIns);
    }
  };

  const goBack = () => {
    if (currentHabitIndex > 0) {
      setCurrentHabitIndex(currentHabitIndex - 1);
      setShowSkipForm(false);
      setSkippedReason('');
    }
  };

  if (!currentHabit) {
    return null;
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <Card className="w-full max-w-md border-0 shadow-xl">
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center space-x-2">
              <Calendar className="h-5 w-5 text-primary" />
              <span>Daily Check-in</span>
            </CardTitle>
            <Button variant="ghost" size="sm" onClick={onCancel}>
              <X className="h-4 w-4" />
            </Button>
          </div>
          <div className="flex items-center space-x-2 text-sm text-muted-foreground">
            <span>{currentHabitIndex + 1} of {activeHabits.length}</span>
            <div className="flex-1 bg-muted rounded-full h-2">
              <div 
                className="bg-primary h-2 rounded-full transition-all duration-300" 
                style={{ width: `${((currentHabitIndex + 1) / activeHabits.length) * 100}%` }}
              />
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Current Habit Display */}
          <div className="space-y-4">
            <div className="text-center space-y-2">
              <h3 className="text-lg font-semibold text-foreground">
                Did you manage to...
              </h3>
              <p className="text-xl font-medium text-primary">
                {currentHabit.to}
              </p>
              <p className="text-sm text-muted-foreground">
                Instead of: {currentHabit.from}
              </p>
            </div>

            <div className="flex items-center justify-center space-x-2">
              <Badge variant="secondary" className="text-xs">
                {currentHabit.timeOfDay}
              </Badge>
              <Badge 
                variant={currentHabit.mode === 'friendly' ? 'default' : currentHabit.mode === 'gentle' ? 'secondary' : 'outline'}
                className="text-xs"
              >
                {currentHabit.mode}
              </Badge>
            </div>
          </div>

          {/* Skip Reason Form */}
          {showSkipForm && (
            <div className="space-y-3">
              <Label htmlFor="skipReason" className="text-sm font-medium">
                What happened? (Optional)
              </Label>
              <Textarea
                id="skipReason"
                placeholder="e.g., Had a busy day, forgot about it..."
                value={skippedReason}
                onChange={(e) => setSkippedReason(e.target.value)}
                className="rounded-xl resize-none"
                rows={3}
              />
            </div>
          )}

          {/* Action Buttons */}
          <div className="space-y-3">
            {!showSkipForm ? (
              <>
                <Button 
                  onClick={handleComplete}
                  variant="default" 
                  size="lg" 
                  className="w-full rounded-xl"
                >
                  <CheckCircle className="h-4 w-4 mr-2" />
                  Yes, I did it! ✨
                </Button>
                <Button 
                  onClick={handleSkip}
                  variant="outline" 
                  size="lg" 
                  className="w-full rounded-xl"
                >
                  <XCircle className="h-4 w-4 mr-2" />
                  I skipped this one
                </Button>
              </>
            ) : (
              <div className="flex space-x-3">
                <Button
                  onClick={() => {
                    setShowSkipForm(false);
                    setSkippedReason('');
                  }}
                  variant="outline"
                  className="flex-1 rounded-xl"
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleSkip}
                  variant="default"
                  className="flex-1 rounded-xl"
                >
                  Continue
                </Button>
              </div>
            )}
          </div>

          {/* Navigation */}
          {currentHabitIndex > 0 && !showSkipForm && (
            <Button
              onClick={goBack}
              variant="ghost"
              size="sm"
              className="w-full"
            >
              ← Go back to previous habit
            </Button>
          )}
        </CardContent>
      </Card>
    </div>
  );
}