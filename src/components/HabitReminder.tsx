import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Bell, Clock, X } from 'lucide-react';
import type { Habit } from '@/types';

interface HabitReminderProps {
  habit: Habit;
  onClose: () => void;
  onSnooze: (minutes: number) => void;
  onComplete: () => void;
}

export default function HabitReminder({ habit, onClose, onSnooze, onComplete }: HabitReminderProps) {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    // Auto-hide after 30 seconds if no action
    const timer = setTimeout(() => {
      setIsVisible(false);
      setTimeout(onClose, 300); // Wait for animation
    }, 30000);

    return () => clearTimeout(timer);
  }, [onClose]);

  const handleClose = () => {
    setIsVisible(false);
    setTimeout(onClose, 300); // Wait for animation
  };

  const handleSnooze = (minutes: number) => {
    setIsVisible(false);
    setTimeout(() => onSnooze(minutes), 300);
  };

  const handleComplete = () => {
    setIsVisible(false);
    setTimeout(onComplete, 300);
  };

  const getModeMessage = () => {
    switch (habit.mode) {
      case 'friendly':
        return `Hey! Ready to ${habit.to.toLowerCase()}? You've got this! 🌟`;
      case 'strict':
        return `Time to ${habit.to.toLowerCase()}. No excuses, let's make it happen! 💪`;
      case 'gentle':
        return `Gentle reminder: it's time to ${habit.to.toLowerCase()}. Take your time 🌸`;
      default:
        return habit.reminderMessage;
    }
  };

  return (
    <div className={`fixed top-4 right-4 z-50 transition-all duration-300 ${
      isVisible ? 'animate-slide-in-right opacity-100' : 'animate-slide-out-right opacity-0'
    }`}>
      <Card className="w-80 border-0 shadow-xl bg-gradient-to-br from-primary-soft to-accent-soft">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Bell className="h-5 w-5 text-primary animate-pulse" />
              <span className="text-sm font-semibold text-primary">Habit Reminder</span>
            </div>
            <Button variant="ghost" size="sm" onClick={handleClose}>
              <X className="h-4 w-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <h3 className="font-semibold text-foreground">{habit.to}</h3>
            <p className="text-sm text-muted-foreground italic">
              {getModeMessage()}
            </p>
            <div className="flex items-center space-x-2">
              <Badge variant="secondary" className="text-xs">
                {habit.timeOfDay}
              </Badge>
              <Badge variant="outline" className="text-xs">
                {habit.currentStreak} day streak
              </Badge>
            </div>
          </div>

          <div className="flex space-x-2">
            <Button 
              size="sm" 
              variant="default"
              onClick={handleComplete}
              className="flex-1"
            >
              ✓ Done
            </Button>
            <Button 
              size="sm" 
              variant="outline"
              onClick={() => handleSnooze(15)}
              className="flex-1"
            >
              <Clock className="h-3 w-3 mr-1" />
              15m
            </Button>
          </div>
          
          <div className="flex space-x-2">
            <Button 
              size="sm" 
              variant="ghost"
              onClick={() => handleSnooze(30)}
              className="flex-1 text-xs"
            >
              30m later
            </Button>
            <Button 
              size="sm" 
              variant="ghost"
              onClick={() => handleSnooze(60)}
              className="flex-1 text-xs"
            >
              1h later
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}