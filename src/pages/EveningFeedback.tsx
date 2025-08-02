import { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import Navigation from '@/components/Navigation';
import { Sunset, TrendingUp, MessageCircle, Target, Calendar } from 'lucide-react';
import type { User, Habit, CheckIn } from '@/types';

interface EveningFeedbackProps {
  user: User;
  habits: Habit[];
  checkIns: CheckIn[];
  onNavigate: (page: 'dashboard' | 'progress' | 'feedback') => void;
}

export default function EveningFeedback({ user, habits, checkIns, onNavigate }: EveningFeedbackProps) {
  const todayAnalysis = useMemo(() => {
    const today = new Date().toISOString().split('T')[0];
    const activeHabits = habits.filter(h => h.isActive);
    const todayCheckIns = checkIns.filter(c => c.date === today);
    
    if (activeHabits.length === 0) {
      return {
        total: 0,
        completed: 0,
        partial: 0,
        notDone: 0,
        pending: 0,
        completionRate: 0,
        notDoneReasons: []
      };
    }
    
    const completed = todayCheckIns.filter(c => c.completed).length;
    const partial = todayCheckIns.filter(c => !c.completed && c.skippedReason === 'Partially completed').length;
    const notDone = todayCheckIns.filter(c => !c.completed && c.skippedReason !== 'Partially completed').length;
    const pending = activeHabits.length - todayCheckIns.length;
    
    const completionRate = activeHabits.length > 0 ? (completed / activeHabits.length) * 100 : 0;
    
    // Get reasons for not done habits
    const notDoneReasons = todayCheckIns
      .filter(c => !c.completed && c.skippedReason !== 'Partially completed')
      .map(c => ({
        habit: habits.find(h => h.id === c.habitId)?.to || 'Unknown habit',
        reason: c.skippedReason || 'No reason provided'
      }));

    return {
      total: activeHabits.length,
      completed,
      partial, 
      notDone,
      pending,
      completionRate,
      notDoneReasons
    };
  }, [habits, checkIns]);

  const weeklyTrends = useMemo(() => {
    if (habits.length === 0) {
      return { avgRate: 0, trend: 0, dailyRates: [] };
    }
    
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - i);
      return date.toISOString().split('T')[0];
    }).reverse();

    const dailyRates = last7Days.map(date => {
      const dayCheckIns = checkIns.filter(c => c.date === date);
      const activeHabitsCount = habits.filter(h => h.isActive).length;
      const completed = dayCheckIns.filter(c => c.completed).length;
      return activeHabitsCount > 0 ? (completed / activeHabitsCount) * 100 : 0;
    });

    const avgRate = dailyRates.length > 0 ? dailyRates.reduce((sum, rate) => sum + rate, 0) / dailyRates.length : 0;
    const trend = dailyRates.length >= 2 ? dailyRates[6] - dailyRates[0] : 0; // Today vs 7 days ago

    return { avgRate, trend, dailyRates };
  }, [habits, checkIns]);

  const getMotivationalMessage = () => {
    if (todayAnalysis.total === 0) {
      return "🌱 Ready to start your journey? Add your first habit to begin!";
    }
    
    if (todayAnalysis.completionRate >= 100) {
      return "🎉 Perfect day! You're absolutely crushing your goals!";
    } else if (todayAnalysis.completionRate >= 80) {
      return "🌟 Excellent work! You're building amazing momentum!";
    } else if (todayAnalysis.completionRate >= 60) {
      return "💪 Good progress! You're on the right track!";
    } else if (todayAnalysis.completionRate >= 40) {
      return "🌱 Every step counts! Tomorrow is a new opportunity!";
    } else {
      return "🌸 Be gentle with yourself. Small steps lead to big changes!";
    }
  };

  const getInsights = () => {
    const insights = [];
    
    if (todayAnalysis.total === 0) {
      insights.push("✨ Welcome to YourMitra! Start by adding your first habit transformation.");
      return insights;
    }
    
    if (todayAnalysis.completionRate > weeklyTrends.avgRate) {
      insights.push("📈 You performed better than your weekly average!");
    }
    
    if (weeklyTrends.trend > 10) {
      insights.push("🚀 Your consistency has improved significantly this week!");
    }
    
    if (todayAnalysis.partial > 0) {
      insights.push("⭐ Partial progress still counts - you're building the habit!");
    }
    
    if (todayAnalysis.notDoneReasons.length > 0) {
      const commonReason = todayAnalysis.notDoneReasons
        .map(r => r.reason)
        .reduce((acc, reason) => {
          acc[reason] = (acc[reason] || 0) + 1;
          return acc;
        }, {} as Record<string, number>);
      
      const mostCommon = Object.entries(commonReason).sort(([,a], [,b]) => b - a)[0];
      if (mostCommon) {
        insights.push(`💡 Main challenge today: "${mostCommon[0]}". Let's plan for this!`);
      }
    }

    return insights;
  };

  return (
    <div className="min-h-screen bg-background p-4">
      <div className="max-w-2xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="flex items-center justify-center space-x-2">
            <Sunset className="h-6 w-6 text-warning" />
            <h1 className="text-2xl font-bold text-foreground">Evening Reflection</h1>
          </div>
          <p className="text-muted-foreground">
            How did your day go, {user.name}? Let's reflect and grow! 🌅
          </p>
        </div>

        {/* Navigation */}
        <Navigation currentPage="feedback" onNavigate={onNavigate} />

        {/* Today's Summary */}
        <Card className="border-0 shadow-lg bg-gradient-to-r from-primary-soft to-accent-soft">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Calendar className="h-5 w-5 text-primary" />
              <span>Today's Summary</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="text-center space-y-2">
              <div className="text-4xl font-bold text-primary">
                {Math.round(todayAnalysis.completionRate)}%
              </div>
              <p className="text-sm text-muted-foreground">Completion Rate</p>
              <p className="text-lg font-medium text-foreground">
                {getMotivationalMessage()}
              </p>
            </div>

            <div className="grid grid-cols-4 gap-3">
              <div className="text-center p-3 bg-white/50 rounded-xl">
                <div className="text-xl font-bold text-success">{todayAnalysis.completed}</div>
                <div className="text-xs text-muted-foreground">Completed</div>
              </div>
              <div className="text-center p-3 bg-white/50 rounded-xl">
                <div className="text-xl font-bold text-warning">{todayAnalysis.partial}</div>
                <div className="text-xs text-muted-foreground">Partial</div>
              </div>
              <div className="text-center p-3 bg-white/50 rounded-xl">
                <div className="text-xl font-bold text-destructive">{todayAnalysis.notDone}</div>
                <div className="text-xs text-muted-foreground">Not Done</div>
              </div>
              <div className="text-center p-3 bg-white/50 rounded-xl">
                <div className="text-xl font-bold text-muted-foreground">{todayAnalysis.pending}</div>
                <div className="text-xs text-muted-foreground">Pending</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Insights & Trends */}
        <Card className="border-0 shadow-md">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <TrendingUp className="h-5 w-5 text-primary" />
              <span>Insights & Growth</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <h4 className="font-medium">Weekly Average: {Math.round(weeklyTrends.avgRate)}%</h4>
              <div className="flex items-center space-x-2">
                <span className="text-sm text-muted-foreground">Trend:</span>
                <Badge variant={weeklyTrends.trend > 0 ? 'default' : 'secondary'}>
                  {weeklyTrends.trend > 0 ? '📈' : weeklyTrends.trend < 0 ? '📉' : '➡️'} 
                  {Math.abs(weeklyTrends.trend).toFixed(1)}%
                </Badge>
              </div>
            </div>

            <div className="space-y-2">
              <h4 className="font-medium">Today's Insights:</h4>
              {getInsights().map((insight, index) => (
                <p key={index} className="text-sm text-muted-foreground bg-muted p-2 rounded-lg">
                  {insight}
                </p>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Challenges & Learnings */}
        {todayAnalysis.notDoneReasons.length > 0 && (
          <Card className="border-0 shadow-md">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <MessageCircle className="h-5 w-5 text-warning" />
                <span>Today's Challenges</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {todayAnalysis.notDoneReasons.map((item, index) => (
                <div key={index} className="p-3 bg-muted rounded-xl">
                  <h5 className="font-medium text-sm">{item.habit}</h5>
                  <p className="text-sm text-muted-foreground italic">"{item.reason}"</p>
                </div>
              ))}
              <div className="mt-4 p-3 bg-accent-soft rounded-xl">
                <p className="text-sm text-foreground">
                  💡 <strong>Tomorrow's Plan:</strong> Identify the biggest challenge and create a specific strategy to overcome it!
                </p>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Goal Reminder */}
        <Card className="border-0 shadow-md bg-secondary-soft">
          <CardContent className="p-4">
            <div className="flex items-center space-x-2 mb-2">
              <Target className="h-4 w-4 text-secondary" />
              <h4 className="font-medium text-secondary">Your North Star</h4>
            </div>
            <p className="text-sm text-muted-foreground italic">
              "{user.topGoal}"
            </p>
            <p className="text-xs text-muted-foreground mt-2">
              Every day brings you closer to this vision! 🌟
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}