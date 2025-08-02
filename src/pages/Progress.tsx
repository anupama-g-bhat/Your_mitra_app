import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import ProgressChart from '@/components/ProgressChart';
import Navigation from '@/components/Navigation';
import { TrendingUp } from 'lucide-react';
import type { User, Habit, CheckIn } from '@/types';

interface ProgressPageProps {
  user: User;
  habits: Habit[];
  checkIns: CheckIn[];
  onNavigate: (page: 'dashboard' | 'progress' | 'feedback') => void;
}

export default function ProgressPage({ user, habits, checkIns, onNavigate }: ProgressPageProps) {
  return (
    <div className="min-h-screen bg-background p-4">
      <div className="max-w-2xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="flex items-center justify-center space-x-2">
            <TrendingUp className="h-6 w-6 text-primary" />
            <h1 className="text-2xl font-bold text-foreground">Your Progress</h1>
          </div>
          <p className="text-muted-foreground">
            Track your growth journey, {user.name}! 📈
          </p>
        </div>

        {/* Navigation */}
        <Navigation currentPage="progress" onNavigate={onNavigate} />

        {/* Progress Chart */}
        <ProgressChart habits={habits} checkIns={checkIns} />

        {/* Weekly Summary */}
        <Card className="border-0 shadow-md">
          <CardHeader>
            <CardTitle>Weekly Insights</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center p-4 bg-primary-soft rounded-xl">
                <div className="text-2xl font-bold text-primary">
                  {habits.reduce((acc, habit) => acc + habit.currentStreak, 0)}
                </div>
                <div className="text-sm text-muted-foreground">Total Streak Days</div>
              </div>
              <div className="text-center p-4 bg-accent-soft rounded-xl">
                <div className="text-2xl font-bold text-accent">
                  {habits.filter(h => h.currentStreak > 0).length}
                </div>
                <div className="text-sm text-muted-foreground">Active Streaks</div>
              </div>
            </div>
            
            <div className="text-center space-y-2">
              <p className="text-sm text-muted-foreground italic">
                "Remember your goal: {user.topGoal}"
              </p>
              <p className="text-xs text-muted-foreground">
                Every small step counts toward your transformation! 🌱
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}