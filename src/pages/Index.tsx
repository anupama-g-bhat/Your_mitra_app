import { useState, useEffect } from 'react';
import WelcomeScreen from '@/components/WelcomeScreen';
import Dashboard from '@/components/Dashboard';
import ProgressPage from '@/pages/Progress';
import EveningFeedback from '@/pages/EveningFeedback';
import HabitForm from '@/components/HabitForm';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import type { OnboardingData, User, Habit, CheckIn } from '@/types';

const Index = () => {
  const [onboardingData, setOnboardingData] = useLocalStorage<OnboardingData | null>('yourmitra_onboarding', null);
  const [habits, setHabits] = useLocalStorage<Habit[]>('yourmitra_habits', []);
  const [checkIns, setCheckIns] = useLocalStorage<CheckIn[]>('yourmitra_checkins', []);
  const [currentPage, setCurrentPage] = useState<'dashboard' | 'progress' | 'feedback'>('dashboard');
  const [showAddHabit, setShowAddHabit] = useState(false);

  const handleOnboardingComplete = (data: OnboardingData) => {
    setOnboardingData(data);
  };

  const handleAddHabit = () => {
    setShowAddHabit(true);
  };

  const handleSaveHabit = (habitData: Omit<Habit, 'id' | 'createdAt' | 'currentStreak' | 'isActive'>) => {
    const newHabit: Habit = {
      ...habitData,
      id: crypto.randomUUID(),
      createdAt: new Date(),
      currentStreak: 0,
      isActive: true
    };
    setHabits([...habits, newHabit]);
    setShowAddHabit(false);
  };

  const handleCancelHabit = () => {
    setShowAddHabit(false);
  };

  const handleCheckInsUpdate = (newCheckIns: CheckIn[]) => {
    const today = new Date().toISOString().split('T')[0];
    const existingCheckIns = checkIns.filter(c => c.date !== today);
    setCheckIns([...existingCheckIns, ...newCheckIns]);
  };

  // If onboarding is not completed, show welcome screen
  if (!onboardingData?.isCompleted) {
    return <WelcomeScreen onComplete={handleOnboardingComplete} />;
  }

  // Convert onboarding data to user data
  const user: User = {
    name: onboardingData.name!,
    topGoal: onboardingData.topGoal!,
    interests: onboardingData.interests!,
    freeTimeBlocks: onboardingData.freeTimeBlocks!
  };

  return (
    <>
      {currentPage === 'dashboard' ? (
        <Dashboard 
          user={user} 
          habits={habits} 
          checkIns={checkIns}
          onAddHabit={handleAddHabit}
          onHabitUpdate={setHabits}
          onCheckInsUpdate={handleCheckInsUpdate}
          onNavigate={setCurrentPage}
        />
      ) : currentPage === 'progress' ? (
        <ProgressPage
          user={user}
          habits={habits}
          checkIns={checkIns}
          onNavigate={setCurrentPage}
        />
      ) : (
        <EveningFeedback
          user={user}
          habits={habits}
          checkIns={checkIns}
          onNavigate={setCurrentPage}
        />
      )}
      {showAddHabit && (
        <HabitForm onSave={handleSaveHabit} onCancel={handleCancelHabit} />
      )}
    </>
  );
};

export default Index;
