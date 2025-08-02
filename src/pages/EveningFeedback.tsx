import { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import Navigation from '@/components/Navigation';
import { Sunset, TrendingUp, MessageCircle, Target, Calendar, Award, AlertCircle } from 'lucide-react';
import type { User, Habit, CheckIn } from '@/types';

interface EveningFeedbackProps {
  user: User;
  habits: Habit[];
  checkIns: CheckIn[];
  onNavigate: (page: 'dashboard' | 'progress' | 'feedback') => void;
}

export default function EveningFeedback({ user, habits, checkIns, onNavigate }: EveningFeedbackProps) {
  const feedbackData = useMemo(() => {
    const today = new Date().toISOString().split('T')[0];
    const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    const activeHabits = habits.filter(h => h.isActive);
    
    if (activeHabits.length === 0) {
      return {
        today: { total: 0, completed: 0, partial: 0, notDone: 0, pending: 0, rate: 0 },
        yesterday: { total: 0, completed: 0, partial: 0, notDone: 0, pending: 0, rate: 0 },
        weeklyAvg: 0,
        streak: 0,
        bestDay: 0,
        improvement: 0,
        insights: ["🌱 Welcome to YourMitra! Add your first habit to start your transformation journey."],
        challenges: [],
        achievements: []
      };
    }

    // Today's data
    const todayCheckIns = checkIns.filter(c => c.date === today);
    const todayCompleted = todayCheckIns.filter(c => c.completed).length;
    const todayPartial = todayCheckIns.filter(c => !c.completed && c.skippedReason === 'Partially completed').length;
    const todayNotDone = todayCheckIns.filter(c => !c.completed && c.skippedReason !== 'Partially completed').length;
    const todayPending = activeHabits.length - todayCheckIns.length;
    const todayRate = (todayCompleted / activeHabits.length) * 100;

    // Yesterday's data
    const yesterdayCheckIns = checkIns.filter(c => c.date === yesterday);
    const yesterdayCompleted = yesterdayCheckIns.filter(c => c.completed).length;
    const yesterdayPartial = yesterdayCheckIns.filter(c => !c.completed && c.skippedReason === 'Partially completed').length;
    const yesterdayNotDone = yesterdayCheckIns.filter(c => !c.completed && c.skippedReason !== 'Partially completed').length;
    const yesterdayPending = activeHabits.length - yesterdayCheckIns.length;
    const yesterdayRate = yesterdayCheckIns.length > 0 ? (yesterdayCompleted / activeHabits.length) * 100 : 0;

    // Weekly analysis
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const date = new Date(Date.now() - i * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
      const dayCheckIns = checkIns.filter(c => c.date === date);
      const completed = dayCheckIns.filter(c => c.completed).length;
      return { date, rate: activeHabits.length > 0 ? (completed / activeHabits.length) * 100 : 0 };
    });

    const weeklyAvg = last7Days.reduce((sum, day) => sum + day.rate, 0) / 7;
    const bestDay = Math.max(...last7Days.map(d => d.rate));
    const improvement = todayRate - yesterdayRate;

    // Current streak calculation
    const streak = habits.reduce((max, habit) => Math.max(max, habit.currentStreak), 0);

    // Generate insights
    const insights = [];
    const achievements = [];
    const challenges = [];

    // Performance comparison
    if (todayRate > yesterdayRate) {
      const diff = Math.round(todayRate - yesterdayRate);
      insights.push(`📈 You improved by ${diff}% compared to yesterday! Keep the momentum going!`);
    } else if (todayRate < yesterdayRate && yesterdayRate > 0) {
      const diff = Math.round(yesterdayRate - todayRate);
      insights.push(`📉 You were ${diff}% less consistent than yesterday. Tomorrow is a fresh start!`);
    }

    // Weekly comparison
    if (todayRate > weeklyAvg) {
      insights.push(`🌟 Today's performance was ${Math.round(todayRate - weeklyAvg)}% above your weekly average!`);
    } else if (todayRate < weeklyAvg) {
      insights.push(`🎯 You're ${Math.round(weeklyAvg - todayRate)}% below your weekly average. You can bounce back!`);
    }

    // Streak insights
    if (streak >= 7) {
      achievements.push(`🔥 Amazing ${streak}-day streak! You're building unstoppable momentum!`);
    } else if (streak >= 3) {
      achievements.push(`💪 Great ${streak}-day streak! You're developing consistency!`);
    }

    // Perfect day achievement
    if (todayRate === 100) {
      achievements.push(`🎉 Perfect day! You completed every single habit today!`);
    }

    // Partial progress recognition
    if (todayPartial > 0) {
      insights.push(`⭐ You made partial progress on ${todayPartial} habit${todayPartial > 1 ? 's' : ''}. Every step counts!`);
    }

    // Challenge identification
    const notDoneReasons = todayCheckIns
      .filter(c => !c.completed && c.skippedReason !== 'Partially completed')
      .map(c => c.skippedReason || 'No reason provided');

    if (notDoneReasons.length > 0) {
      const reasonCounts = notDoneReasons.reduce((acc, reason) => {
        acc[reason] = (acc[reason] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);
      
      const topReason = Object.entries(reasonCounts).sort(([,a], [,b]) => b - a)[0];
      if (topReason) {
        challenges.push(`⚠️ Main challenge today: "${topReason[0]}". Let's plan how to handle this tomorrow!`);
      }
    }

    // Consistency patterns
    const last3Days = last7Days.slice(0, 3);
    const isImproving = last3Days.every((day, i) => i === 0 || day.rate >= last3Days[i - 1].rate);
    const isDeclining = last3Days.every((day, i) => i === 0 || day.rate <= last3Days[i - 1].rate);

    if (isImproving && last3Days.length >= 3) {
      insights.push(`📊 You've been improving consistently over the last 3 days!`);
    } else if (isDeclining && last3Days.length >= 3) {
      challenges.push(`📊 Your consistency has been declining for 3 days. Time to refocus!`);
    }

    return {
      today: { total: activeHabits.length, completed: todayCompleted, partial: todayPartial, notDone: todayNotDone, pending: todayPending, rate: todayRate },
      yesterday: { total: activeHabits.length, completed: yesterdayCompleted, partial: yesterdayPartial, notDone: yesterdayNotDone, pending: yesterdayPending, rate: yesterdayRate },
      weeklyAvg,
      streak,
      bestDay,
      improvement,
      insights,
      challenges,
      achievements
    };
  }, [habits, checkIns]);

  const getMotivationalMessage = () => {
    if (feedbackData.today.total === 0) {
      return "🌱 Ready to start your journey? Add your first habit to begin!";
    }
    
    if (feedbackData.today.rate >= 100) {
      return "🎉 Absolutely perfect! You're crushing every single goal!";
    } else if (feedbackData.today.rate >= 80) {
      return "🌟 Outstanding performance! You're building incredible momentum!";
    } else if (feedbackData.today.rate >= 60) {
      return "💪 Solid progress! You're consistently moving forward!";
    } else if (feedbackData.today.rate >= 40) {
      return "🌱 Every step matters! You're learning and growing!";
    } else if (feedbackData.today.rate > 0) {
      return "🌸 Progress is progress! Tomorrow is full of possibilities!";
    } else {
      return "🌅 Today is ending, but tomorrow is a fresh start!";
    }
  };

  const getImprovementBadge = () => {
    if (feedbackData.improvement > 20) return { text: "🚀 Major Improvement", variant: "default" as const };
    if (feedbackData.improvement > 0) return { text: "📈 Improving", variant: "default" as const };
    if (feedbackData.improvement === 0) return { text: "➡️ Stable", variant: "secondary" as const };
    if (feedbackData.improvement > -20) return { text: "📉 Slight Dip", variant: "outline" as const };
    return { text: "⚠️ Needs Focus", variant: "destructive" as const };
  };

  return (
    <div className="min-h-screen bg-background p-4">
      <div className="max-w-2xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="flex items-center justify-center space-x-2">
            <Sunset className="h-6 w-6 text-warning" />
            <h1 className="text-2xl font-bold text-foreground">Daily Reflection</h1>
          </div>
          <p className="text-muted-foreground">
            How did your day go, {user.name}? Let's analyze and grow! 🌅
          </p>
        </div>

        {/* Navigation */}
        <Navigation currentPage="feedback" onNavigate={onNavigate} />

        {/* Today's Performance */}
        <Card className="border-0 shadow-lg bg-gradient-to-r from-primary-soft to-accent-soft">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Calendar className="h-5 w-5 text-primary" />
                <span>Today's Performance</span>
              </div>
              <Badge {...getImprovementBadge()} />
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="text-center space-y-2">
              <div className="text-4xl font-bold text-primary">
                {Math.round(feedbackData.today.rate)}%
              </div>
              <Progress value={feedbackData.today.rate} className="w-full h-3" />
              <p className="text-lg font-medium text-foreground">
                {getMotivationalMessage()}
              </p>
            </div>

            <div className="grid grid-cols-4 gap-3">
              <div className="text-center p-3 bg-white/50 rounded-xl">
                <div className="text-xl font-bold text-success">{feedbackData.today.completed}</div>
                <div className="text-xs text-muted-foreground">Completed</div>
              </div>
              <div className="text-center p-3 bg-white/50 rounded-xl">
                <div className="text-xl font-bold text-warning">{feedbackData.today.partial}</div>
                <div className="text-xs text-muted-foreground">Partial</div>
              </div>
              <div className="text-center p-3 bg-white/50 rounded-xl">
                <div className="text-xl font-bold text-destructive">{feedbackData.today.notDone}</div>
                <div className="text-xs text-muted-foreground">Not Done</div>
              </div>
              <div className="text-center p-3 bg-white/50 rounded-xl">
                <div className="text-xl font-bold text-muted-foreground">{feedbackData.today.pending}</div>
                <div className="text-xs text-muted-foreground">Pending</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Comparison with Yesterday */}
        <Card className="border-0 shadow-md">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <TrendingUp className="h-5 w-5 text-primary" />
              <span>Yesterday vs Today</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 bg-muted rounded-xl">
                <h4 className="font-medium text-center mb-2">Yesterday</h4>
                <div className="text-center">
                  <div className="text-2xl font-bold text-muted-foreground">
                    {Math.round(feedbackData.yesterday.rate)}%
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {feedbackData.yesterday.completed}/{feedbackData.yesterday.total} completed
                  </div>
                </div>
              </div>
              <div className="p-4 bg-primary-soft rounded-xl">
                <h4 className="font-medium text-center mb-2">Today</h4>
                <div className="text-center">
                  <div className="text-2xl font-bold text-primary">
                    {Math.round(feedbackData.today.rate)}%
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {feedbackData.today.completed}/{feedbackData.today.total} completed
                  </div>
                </div>
              </div>
            </div>
            
            <div className="text-center p-3 bg-accent-soft rounded-xl">
              <div className="flex items-center justify-center space-x-2">
                <span className="text-sm font-medium">Change:</span>
                <span className={`text-lg font-bold ${
                  feedbackData.improvement > 0 ? 'text-success' : 
                  feedbackData.improvement < 0 ? 'text-destructive' : 
                  'text-muted-foreground'
                }`}>
                  {feedbackData.improvement > 0 ? '+' : ''}{Math.round(feedbackData.improvement)}%
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Achievements */}
        {feedbackData.achievements.length > 0 && (
          <Card className="border-0 shadow-md bg-success-soft">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Award className="h-5 w-5 text-success" />
                <span>Today's Achievements</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {feedbackData.achievements.map((achievement, index) => (
                <p key={index} className="text-sm font-medium text-success bg-white/50 p-3 rounded-lg">
                  {achievement}
                </p>
              ))}
            </CardContent>
          </Card>
        )}

        {/* Insights & Analysis */}
        <Card className="border-0 shadow-md">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <MessageCircle className="h-5 w-5 text-primary" />
              <span>Smart Insights</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Weekly Average:</span>
                <span className="text-sm font-bold">{Math.round(feedbackData.weeklyAvg)}%</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Best Day This Week:</span>
                <span className="text-sm font-bold">{Math.round(feedbackData.bestDay)}%</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Current Streak:</span>
                <span className="text-sm font-bold">{feedbackData.streak} days</span>
              </div>
            </div>

            <div className="space-y-2">
              <h4 className="font-medium">Analysis:</h4>
              {feedbackData.insights.map((insight, index) => (
                <p key={index} className="text-sm text-muted-foreground bg-muted p-2 rounded-lg">
                  {insight}
                </p>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Challenges */}
        {feedbackData.challenges.length > 0 && (
          <Card className="border-0 shadow-md bg-warning/10">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <AlertCircle className="h-5 w-5 text-warning" />
                <span>Areas for Improvement</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {feedbackData.challenges.map((challenge, index) => (
                <p key={index} className="text-sm text-muted-foreground bg-white/50 p-3 rounded-lg">
                  {challenge}
                </p>
              ))}
              <div className="mt-4 p-3 bg-accent-soft rounded-xl">
                <p className="text-sm text-foreground">
                  💡 <strong>Tomorrow's Strategy:</strong> Focus on your biggest challenge and create a specific plan to overcome it!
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