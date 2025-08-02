import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Heart, Plus, Calendar, Quote, Bell } from 'lucide-react';
import { getRandomQuote } from '@/lib/quotes';
import DailyCheckIn from '@/components/DailyCheckIn';
import Navigation from '@/components/Navigation';
import HabitReminder from '@/components/HabitReminder';
import ReminderSettings from '@/components/ReminderSettings';
import NotDoneReason from '@/components/NotDoneReason';
import { useToast } from '@/hooks/use-toast';
import type { User, Habit, CheckIn } from '@/types';
import type { ReminderSettings as ReminderSettingsType } from '@/components/ReminderSettings';

interface DashboardProps {
  user: User;
  habits: Habit[];
  checkIns: CheckIn[];
  onAddHabit: () => void;
  onHabitUpdate?: (habits: Habit[]) => void;
  onCheckInsUpdate?: (checkIns: CheckIn[]) => void;
  onNavigate: (page: 'dashboard' | 'progress' | 'feedback') => void;
}

export default function Dashboard({ user, habits, checkIns, onAddHabit, onHabitUpdate, onCheckInsUpdate, onNavigate }: DashboardProps) {
  const { toast } = useToast();
  const [dailyQuote, setDailyQuote] = useState(getRandomQuote());
  const [showCheckIn, setShowCheckIn] = useState(false);
  const [focusMode, setFocusMode] = useState(false);
  const [focusedHabitIndex, setFocusedHabitIndex] = useState(0);
  const [showReminderSettings, setShowReminderSettings] = useState(false);
  const [activeReminder, setActiveReminder] = useState<{ habit: Habit; id: string } | null>(null);
  const [showNotDoneReason, setShowNotDoneReason] = useState<Habit | null>(null);

  // Get today's completion status for each habit
  const today = new Date().toISOString().split('T')[0];
  const todaysCheckIns = checkIns.filter(c => c.date === today);
  
  const getHabitStatus = (habitId: string) => {
    const checkIn = todaysCheckIns.find(c => c.habitId === habitId);
    if (!checkIn) return 'pending';
    if (checkIn.completed) return 'completed';
    if (checkIn.skippedReason === 'Partially completed') return 'partial';
    return 'skipped';
  };

  const activeHabits = habits.filter(h => h.isActive);
  const hasHabits = activeHabits.length > 0;
  const pendingHabits = activeHabits.filter(h => getHabitStatus(h.id) === 'pending');
  const completedHabits = activeHabits.filter(h => getHabitStatus(h.id) === 'completed');
  const skippedHabits = activeHabits.filter(h => getHabitStatus(h.id) === 'skipped');
  const partialHabits = activeHabits.filter(h => getHabitStatus(h.id) === 'partial');

  // Focus mode logic
  const focusHabits = pendingHabits.length > 0 ? pendingHabits : activeHabits;
  const currentFocusHabit = focusHabits[focusedHabitIndex];

  const nextFocus = () => {
    if (focusedHabitIndex < focusHabits.length - 1) {
      setFocusedHabitIndex(focusedHabitIndex + 1);
    } else {
      setFocusedHabitIndex(0);
    }
  };
  
  useEffect(() => {
    // Update quote daily
    const today = new Date().toDateString();
    const lastQuoteDate = localStorage.getItem('lastQuoteDate');
    
    if (lastQuoteDate !== today) {
      setDailyQuote(getRandomQuote());
      localStorage.setItem('lastQuoteDate', today);
    }

    // Setup reminder checking
    const checkReminders = () => {
      const now = new Date();
      const currentTime = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
      
      activeHabits.forEach(habit => {
        const reminderSettings = localStorage.getItem(`reminder_${habit.id}`);
        if (reminderSettings) {
          const settings: ReminderSettingsType = JSON.parse(reminderSettings);
          if (settings.enabled && settings.times.includes(currentTime)) {
            // Check if we haven't shown this reminder in the last hour
            const lastShown = localStorage.getItem(`last_reminder_${habit.id}`);
            const lastShownTime = lastShown ? new Date(lastShown) : null;
            const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000);
            
            if (!lastShownTime || lastShownTime < oneHourAgo) {
              setActiveReminder({ habit, id: `${habit.id}_${Date.now()}` });
              localStorage.setItem(`last_reminder_${habit.id}`, now.toISOString());
            }
          }
        }
      });
    };

    // Check reminders every minute
    const interval = setInterval(checkReminders, 60000);
    checkReminders(); // Check immediately

    return () => clearInterval(interval);
  }, [activeHabits]);

  const handleCheckInComplete = (newCheckIns: CheckIn[]) => {
    // Update habit streaks based on check-in results
    const updatedHabits = habits.map(habit => {
      const checkIn = newCheckIns.find(c => c.habitId === habit.id);
      if (checkIn) {
        return {
          ...habit,
          currentStreak: checkIn.completed ? habit.currentStreak + 1 : 0
        };
      }
      return habit;
    });
    
    onHabitUpdate?.(updatedHabits);
    onCheckInsUpdate?.(newCheckIns);
    setShowCheckIn(false);

    // Show completion toast
    const completedCount = newCheckIns.filter(c => c.completed).length;
    toast({
      title: completedCount === newCheckIns.length ? "🎉 Perfect day!" : "✅ Check-in complete!",
      description: `${completedCount} out of ${newCheckIns.length} habits completed.`,
      duration: 4000,
    });
  };

  const handleRestartHabit = (habitId: string) => {
    const today = new Date().toISOString().split('T')[0];
    const updatedCheckIns = checkIns.filter(c => !(c.habitId === habitId && c.date === today));
    onCheckInsUpdate?.(updatedCheckIns);
  };

  const handleQuickComplete = (habitId: string) => {
    const today = new Date().toISOString().split('T')[0];
    const habit = habits.find(h => h.id === habitId);
    if (!habit) return;

    const newCheckIn: CheckIn = {
      id: crypto.randomUUID(),
      habitId,
      date: today,
      completed: true
    };
    
    const updatedCheckIns = checkIns.filter(c => !(c.habitId === habitId && c.date === today));
    const finalCheckIns = updatedCheckIns.concat(newCheckIn);
    onCheckInsUpdate?.(finalCheckIns);
    
    // Update streak
    const updatedHabits = habits.map(h => 
      h.id === habitId ? { ...h, currentStreak: h.currentStreak + 1 } : h
    );
    onHabitUpdate?.(updatedHabits);

    // Show toast with undo option
    toast({
      title: "✅ Habit completed!",
      description: `Great job on "${habit.to}"!`,
      action: (
        <Button
          variant="outline"
          size="sm"
          onClick={() => handleUndoComplete(habitId, habit)}
          className="ml-2"
        >
          Undo
        </Button>
      ),
      duration: 5000,
    });
  };

  const handleQuickPartial = (habitId: string) => {
    const today = new Date().toISOString().split('T')[0];
    const habit = habits.find(h => h.id === habitId);
    if (!habit) return;

    const newCheckIn: CheckIn = {
      id: crypto.randomUUID(),
      habitId,
      date: today,
      completed: false,
      skippedReason: 'Partially completed'
    };
    
    const updatedCheckIns = checkIns.filter(c => !(c.habitId === habitId && c.date === today));
    const finalCheckIns = updatedCheckIns.concat(newCheckIn);
    onCheckInsUpdate?.(finalCheckIns);
    
    // Keep streak as is for partial completion
    toast({
      title: "🟡 Partially done!",
      description: `Some progress on "${habit.to}" - that counts!`,
      action: (
        <Button
          variant="outline"
          size="sm"
          onClick={() => handleUndoAction(habitId, habit, 'partial')}
          className="ml-2"
        >
          Undo
        </Button>
      ),
      duration: 5000,
    });
  };

  const handleQuickNotDone = (habitId: string) => {
    const habit = habits.find(h => h.id === habitId);
    if (!habit) return;
    setShowNotDoneReason(habit);
  };

  const handleNotDoneWithReason = (habitId: string, reason: string) => {
    const today = new Date().toISOString().split('T')[0];
    const habit = habits.find(h => h.id === habitId);
    if (!habit) return;

    const newCheckIn: CheckIn = {
      id: crypto.randomUUID(),
      habitId,
      date: today,
      completed: false,
      skippedReason: reason
    };
    
    const updatedCheckIns = checkIns.filter(c => !(c.habitId === habitId && c.date === today));
    const finalCheckIns = updatedCheckIns.concat(newCheckIn);
    onCheckInsUpdate?.(finalCheckIns);
    
    // Reset streak for not done
    const updatedHabits = habits.map(h => 
      h.id === habitId ? { ...h, currentStreak: 0 } : h
    );
    onHabitUpdate?.(updatedHabits);

    setShowNotDoneReason(null);

    toast({
      title: "🔴 Marked as not done",
      description: `"${habit.to}" - Tomorrow is a new opportunity!`,
      action: (
        <Button
          variant="outline"
          size="sm"
          onClick={() => handleUndoAction(habitId, habit, 'notdone')}
          className="ml-2"
        >
          Undo
        </Button>
      ),
      duration: 5000,
    });
  };

  const handleUndoComplete = (habitId: string, habit: Habit) => {
    const today = new Date().toISOString().split('T')[0];
    
    // Remove the check-in entry
    const updatedCheckIns = checkIns.filter(c => !(c.habitId === habitId && c.date === today));
    onCheckInsUpdate?.(updatedCheckIns);
    
    // Revert the streak (decrease by 1)
    const updatedHabits = habits.map(h => 
      h.id === habitId ? { ...h, currentStreak: Math.max(0, h.currentStreak - 1) } : h
    );
    onHabitUpdate?.(updatedHabits);

    toast({
      title: "↩️ Undone",
      description: `"${habit.to}" marked as pending again.`,
      duration: 3000,
    });
  };

  const handleUndoAction = (habitId: string, habit: Habit, actionType: 'partial' | 'notdone') => {
    const today = new Date().toISOString().split('T')[0];
    
    // Remove the check-in entry
    const updatedCheckIns = checkIns.filter(c => !(c.habitId === habitId && c.date === today));
    onCheckInsUpdate?.(updatedCheckIns);
    
    // For 'notdone', we need to restore the streak to what it was before
    if (actionType === 'notdone') {
      // Note: We can't perfectly restore the previous streak, so we keep it as is
      // This is a limitation - users should be careful with "Not Done"
    }

    toast({
      title: "↩️ Undone",
      description: `"${habit.to}" marked as pending again.`,
      duration: 3000,
    });
  };

  const handleUpdateReminders = (habitId: string, settings: ReminderSettingsType) => {
    // Reminder settings are already saved in the component
    console.log(`Updated reminders for habit ${habitId}:`, settings);
  };

  const handleSnoozeReminder = (minutes: number) => {
    if (activeReminder) {
      // Schedule reminder to show again after snooze duration
      setTimeout(() => {
        setActiveReminder(activeReminder);
      }, minutes * 60 * 1000);
      setActiveReminder(null);
    }
  };


  return (
    <div className="min-h-screen bg-background p-4">
      <div className="max-w-2xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="flex items-center justify-center space-x-2">
            <Heart className="h-6 w-6 text-primary" />
            <h1 className="text-2xl font-bold text-foreground">YourMitra</h1>
          </div>
          <p className="text-muted-foreground">
            Hello, {user.name}! Ready to grow together? 🌱
          </p>
        </div>

        {/* Daily Quote */}
        <Card className="border-0 shadow-lg bg-gradient-to-r from-primary-soft to-accent-soft">
          <CardContent className="p-6">
            <div className="flex items-start space-x-3">
              <Quote className="h-5 w-5 text-primary mt-1 flex-shrink-0" />
              <div>
                <p className="text-foreground font-medium italic">
                  "{dailyQuote.text}"
                </p>
                <p className="text-muted-foreground text-sm mt-2">
                  — Daily inspiration
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Navigation */}
        <Navigation currentPage="dashboard" onNavigate={onNavigate} />

        {/* Progress Section */}
        {hasHabits ? (
          <div className="space-y-4">
            <h2 className="text-xl font-semibold text-foreground">Your Journey</h2>
            
            {/* Today's Habits */}
            {!focusMode ? (
              <Card className="border-0 shadow-md">
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Calendar className="h-5 w-5 text-primary" />
                    <span>Today's Focus</span>
                  </div>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => {
                      setFocusMode(!focusMode);
                      setFocusedHabitIndex(0);
                    }}
                  >
                    {focusMode ? 'Show All' : 'Focus Mode'}
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {activeHabits.map((habit) => {
                  const status = getHabitStatus(habit.id);
                  return (
                    <div key={habit.id} className={`flex items-center justify-between p-4 rounded-xl transition-all ${
                      status === 'completed' ? 'bg-primary-soft border border-primary/20' :
                      status === 'partial' ? 'bg-warning/10 border border-warning/20' :
                      status === 'skipped' ? 'bg-muted opacity-60' :
                      'bg-muted'
                    }`}>
                      <div className="space-y-1">
                        <div className="flex items-center space-x-2">
                          <p className={`font-medium ${
                            status === 'completed' ? 'text-primary' : 
                            status === 'partial' ? 'text-warning' :
                            status === 'skipped' ? 'text-muted-foreground line-through' :
                            'text-foreground'
                          }`}>
                            {habit.to}
                          </p>
                          {status === 'completed' && (
                            <Badge variant="default" className="text-xs bg-primary">
                              ✓ Done
                            </Badge>
                          )}
                          {status === 'partial' && (
                            <Badge variant="default" className="text-xs bg-warning">
                              ~ Partial
                            </Badge>
                          )}
                          {status === 'skipped' && (
                            <Badge variant="outline" className="text-xs">
                              Not Done
                            </Badge>
                          )}
                          {status === 'pending' && (
                            <Badge variant="secondary" className="text-xs">
                              Pending
                            </Badge>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground">
                          Instead of: {habit.from}
                        </p>
                        <div className="flex items-center space-x-2">
                          <Badge variant="secondary" className="text-xs">
                            {habit.timeOfDay}
                          </Badge>
                          <Badge 
                            variant={habit.mode === 'friendly' ? 'default' : habit.mode === 'gentle' ? 'secondary' : 'outline'}
                            className="text-xs"
                          >
                            {habit.mode}
                          </Badge>
                        </div>
                      </div>
                      <div className="flex items-center space-x-3">
                        <div className="text-right space-y-1">
                          <div className="text-2xl font-bold text-primary">
                            {habit.currentStreak}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            day streak
                          </div>
                        </div>
                        
                        {/* Action buttons */}
                        <div className="flex flex-col space-y-1">
                          {status === 'pending' && (
                            <>
                              <Button 
                                size="sm" 
                                variant="default"
                                onClick={() => handleQuickComplete(habit.id)}
                                className="text-xs h-7"
                              >
                                ✓ Done
                              </Button>
                              <div className="flex space-x-1">
                                <Button 
                                  size="sm" 
                                  variant="outline"
                                  onClick={() => handleQuickPartial(habit.id)}
                                  className="text-xs h-7 flex-1"
                                >
                                  ~ Partial
                                </Button>
                                <Button 
                                  size="sm" 
                                  variant="outline"
                                  onClick={() => handleQuickNotDone(habit.id)}
                                  className="text-xs h-7 flex-1"
                                >
                                  ✗ Not Done
                                </Button>
                              </div>
                            </>
                          )}
                          {(status === 'skipped' || status === 'partial') && (
                            <Button 
                              size="sm" 
                              variant="outline"
                              onClick={() => handleRestartHabit(habit.id)}
                              className="text-xs h-7"
                            >
                              Try Again
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </CardContent>
            </Card>
            ) : (
              /* Focus Mode - Single Habit */
              <Card className="border-0 shadow-lg bg-gradient-to-br from-primary-soft to-accent-soft">
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <Calendar className="h-5 w-5 text-primary" />
                      <span>Focus: Right Now</span>
                    </div>
                    <Button 
                      variant="ghost" 
                      size="sm"
                      onClick={() => setFocusMode(false)}
                    >
                      Exit Focus
                    </Button>
                  </CardTitle>
                </CardHeader>
                {currentFocusHabit && (
                  <CardContent className="space-y-6">
                    <div className="text-center space-y-4">
                      <div className="text-sm text-muted-foreground">
                        {focusedHabitIndex + 1} of {focusHabits.length} habits
                      </div>
                      
                      <div className="space-y-2">
                        <h3 className="text-2xl font-bold text-primary">
                          {currentFocusHabit.to}
                        </h3>
                        <p className="text-muted-foreground">
                          Instead of: {currentFocusHabit.from}
                        </p>
                        <p className="text-lg font-medium text-primary italic">
                          "{currentFocusHabit.reminderMessage}"
                        </p>
                      </div>

                      <div className="flex justify-center space-x-2">
                        <Badge variant="secondary">
                          {currentFocusHabit.timeOfDay}
                        </Badge>
                        <Badge variant={currentFocusHabit.mode === 'friendly' ? 'default' : 'secondary'}>
                          {currentFocusHabit.mode}
                        </Badge>
                      </div>
                    </div>

                    <div className="flex space-x-3">
                      <Button 
                        variant="default" 
                        size="lg" 
                        className="flex-1"
                        onClick={() => {
                          const habit = currentFocusHabit;
                          handleQuickComplete(currentFocusHabit.id);
                          nextFocus();
                        }}
                      >
                        ✓ I Did It!
                      </Button>
                      <Button 
                        variant="outline" 
                        size="lg"
                        onClick={nextFocus}
                      >
                        Next →
                      </Button>
                    </div>

                    <div className="flex space-x-2">
                      <Button 
                        variant="outline" 
                        size="sm"
                        className="flex-1"
                        onClick={() => {
                          handleQuickPartial(currentFocusHabit.id);
                          nextFocus();
                        }}
                      >
                        ~ Partial
                      </Button>
                      <Button 
                        variant="outline" 
                        size="sm"
                        className="flex-1"
                        onClick={() => {
                          handleQuickNotDone(currentFocusHabit.id);
                          nextFocus();
                        }}
                      >
                        ✗ Not Done
                      </Button>
                    </div>
                  </CardContent>
                )}
              </Card>
            )}

            {/* Check-in Button */}
            <Button 
              onClick={() => setShowCheckIn(true)}
              variant="default" 
              size="lg" 
              className="w-full rounded-xl"
              disabled={pendingHabits.length === 0}
            >
              {pendingHabits.length > 0 
                ? `Check-in (${pendingHabits.length} pending)` 
                : completedHabits.length > 0 
                  ? "All done for today! 🎉" 
                  : "Daily Check-in"
              }
            </Button>
          </div>
        ) : (
          /* Empty State - First Time User */
          <Card className="border-0 shadow-lg text-center p-8">
            <CardContent className="space-y-4">
              <div className="mx-auto w-16 h-16 bg-primary-soft rounded-full flex items-center justify-center">
                <Plus className="h-8 w-8 text-primary" />
              </div>
              <div className="space-y-2">
                <h3 className="text-xl font-semibold text-foreground">
                  Your journey starts today
                </h3>
                <p className="text-muted-foreground">
                  Let's grow together! Add your first habit to begin your transformation.
                </p>
              </div>
              <Button 
                onClick={onAddHabit}
                variant="warm" 
                size="lg" 
                className="rounded-xl"
              >
                Add Your First Habit
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Add New Habit & Settings */}
        <div className="flex space-x-3">
          {hasHabits && (
            <Button 
              onClick={onAddHabit}
              variant="outline" 
              className="flex-1 rounded-xl border-dashed border-2 border-primary/30 hover:border-primary/60"
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Habit
            </Button>
          )}
          <Button 
            onClick={() => setShowReminderSettings(!showReminderSettings)}
            variant="outline" 
            size="default"
            className="rounded-xl"
          >
            <Bell className="h-4 w-4 mr-2" />
            Reminders
          </Button>
        </div>

        {/* Reminder Settings */}
        {showReminderSettings && (
          <ReminderSettings 
            habits={habits} 
            onUpdateReminders={handleUpdateReminders}
          />
        )}

        {/* User Goals Reminder */}
        <Card className="border-0 shadow-md bg-accent-soft">
          <CardContent className="p-4">
            <div className="space-y-2">
              <h4 className="font-medium text-foreground">Your Goal</h4>
              <p className="text-sm text-muted-foreground italic">
                "{user.topGoal}"
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Daily Check-in Modal */}
      {showCheckIn && (
        <DailyCheckIn 
          habits={habits}
          onComplete={handleCheckInComplete}
          onCancel={() => setShowCheckIn(false)}
        />
      )}

      {/* Active Reminder */}
      {activeReminder && (
        <HabitReminder
          habit={activeReminder.habit}
          onClose={() => setActiveReminder(null)}
          onSnooze={handleSnoozeReminder}
          onComplete={() => {
            const habit = activeReminder.habit;
            handleQuickComplete(activeReminder.habit.id);
            setActiveReminder(null);
          }}
        />
      )}

      {/* Not Done Reason Modal */}
      {showNotDoneReason && (
        <NotDoneReason
          habit={showNotDoneReason}
          onConfirm={(reason) => handleNotDoneWithReason(showNotDoneReason.id, reason)}
          onCancel={() => setShowNotDoneReason(null)}
        />
      )}
    </div>
  );
}