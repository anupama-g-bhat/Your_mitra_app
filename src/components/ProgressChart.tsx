import { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Cell } from 'recharts';
import { Calendar, TrendingUp, Target } from 'lucide-react';
import type { Habit, CheckIn } from '@/types';

interface ProgressChartProps {
  habits: Habit[];
  checkIns: CheckIn[];
}

export default function ProgressChart({ habits, checkIns }: ProgressChartProps) {
  const progressData = useMemo(() => {
    const activeHabits = habits.filter(h => h.isActive);
    if (activeHabits.length === 0) return [];

    // Get last 7 days
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      
      const dayCheckIns = checkIns.filter(c => c.date === dateStr);
      const completed = dayCheckIns.filter(c => c.completed).length;
      const total = activeHabits.length;
      const completionRate = total > 0 ? (completed / total) * 100 : 0;
      
      const dayName = date.toLocaleDateString('en-US', { weekday: 'short' });
      const isToday = dateStr === new Date().toISOString().split('T')[0];
      
      days.push({
        date: dateStr,
        day: dayName,
        completed,
        total,
        completionRate,
        isToday,
        status: completionRate === 100 ? 'perfect' : completionRate > 0 ? 'partial' : 'none'
      });
    }
    
    return days;
  }, [habits, checkIns]);

  const todayStats = useMemo(() => {
    const today = new Date().toISOString().split('T')[0];
    const activeHabits = habits.filter(h => h.isActive);
    const todayCheckIns = checkIns.filter(c => c.date === today);
    
    const completed = todayCheckIns.filter(c => c.completed).length;
    const skipped = todayCheckIns.filter(c => !c.completed).length;
    const pending = activeHabits.length - todayCheckIns.length;
    const total = activeHabits.length;
    
    return { completed, skipped, pending, total };
  }, [habits, checkIns]);

  const getBarColor = (status: string, isToday: boolean) => {
    if (status === 'perfect') return 'hsl(150, 60%, 55%)'; // Fresh mint green for growth/complete
    if (status === 'partial') return 'hsl(45, 85%, 60%)'; // Warm gold for partial
    if (isToday && status === 'none') return 'hsl(var(--muted))'; // Muted for today if not started
    return 'hsl(330, 50%, 70%)'; // Soft rose for not done
  };

  const perfectDays = progressData.filter(d => d.status === 'perfect').length;
  const currentStreak = useMemo(() => {
    let streak = 0;
    for (let i = progressData.length - 1; i >= 0; i--) {
      if (progressData[i].status === 'perfect') {
        streak++;
      } else {
        break;
      }
    }
    return streak;
  }, [progressData]);

  return (
    <div className="space-y-4">
      {/* Today's Status Overview */}
      <Card className="border-0 shadow-md">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Target className="h-5 w-5 text-primary" />
            <span>Today's Progress</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-4 gap-3">
            <div className="text-center">
              <div className="text-2xl font-bold text-primary">{todayStats.completed}</div>
              <div className="text-xs text-muted-foreground">Completed</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-warning">{todayStats.pending}</div>
              <div className="text-xs text-muted-foreground">Pending</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-muted-foreground">{todayStats.skipped}</div>
              <div className="text-xs text-muted-foreground">Skipped</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-foreground">{todayStats.total}</div>
              <div className="text-xs text-muted-foreground">Total</div>
            </div>
          </div>
          
          {/* Progress Bar */}
          <div className="mt-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium">Daily Progress</span>
              <span className="text-sm text-muted-foreground">
                {todayStats.total > 0 ? Math.round((todayStats.completed / todayStats.total) * 100) : 0}%
              </span>
            </div>
            <div className="w-full bg-muted rounded-full h-3">
              <div 
                className="bg-primary h-3 rounded-full transition-all duration-500 ease-out"
                style={{ 
                  width: `${todayStats.total > 0 ? (todayStats.completed / todayStats.total) * 100 : 0}%`,
                  backgroundColor: todayStats.completed === todayStats.total && todayStats.total > 0 ? 'hsl(120, 70%, 50%)' : 
                                 todayStats.completed > 0 ? 'hsl(45, 95%, 55%)' : 'hsl(0, 70%, 60%)'
                }}
              />
            </div>
          </div>

          {/* Status Badges */}
          <div className="flex justify-center mt-4">
            {todayStats.completed === todayStats.total && todayStats.total > 0 ? (
              <Badge variant="default" className="bg-primary text-primary-foreground">
                🎉 Perfect Day!
              </Badge>
            ) : todayStats.completed > 0 ? (
              <Badge variant="secondary">
                Keep Going! 💪
              </Badge>
            ) : (
              <Badge variant="outline">
                Ready to Start? 🌱
              </Badge>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Weekly Progress Chart */}
      <Card className="border-0 shadow-md">
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <TrendingUp className="h-5 w-5 text-primary" />
              <span>7-Day Growth</span>
            </div>
            <div className="flex items-center space-x-4">
              <div className="text-right">
                <div className="text-sm font-medium text-primary">{currentStreak}</div>
                <div className="text-xs text-muted-foreground">day streak</div>
              </div>
              <div className="text-right">
                <div className="text-sm font-medium text-primary">{perfectDays}</div>
                <div className="text-xs text-muted-foreground">perfect days</div>
              </div>
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-32">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={progressData}>
                <XAxis 
                  dataKey="day" 
                  axisLine={false} 
                  tickLine={false}
                  tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }}
                />
                <YAxis hide />
                <Bar dataKey="completionRate" radius={[4, 4, 0, 0]}>
                  {progressData.map((entry, index) => (
                    <Cell 
                      key={`cell-${index}`} 
                      fill={getBarColor(entry.status, entry.isToday)}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          
          {/* Legend */}
          <div className="flex justify-center space-x-4 mt-3 text-xs">
            <div className="flex items-center space-x-1">
              <div className="w-3 h-3 rounded" style={{ backgroundColor: 'hsl(150, 60%, 55%)' }}></div>
              <span>Complete (100%)</span>
            </div>
            <div className="flex items-center space-x-1">
              <div className="w-3 h-3 rounded" style={{ backgroundColor: 'hsl(45, 85%, 60%)' }}></div>
              <span>Partial</span>
            </div>
            <div className="flex items-center space-x-1">
              <div className="w-3 h-3 rounded" style={{ backgroundColor: 'hsl(330, 50%, 70%)' }}></div>
              <span>Not Done</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}