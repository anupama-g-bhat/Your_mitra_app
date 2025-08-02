import { useState, useEffect } from 'react';
import WelcomeScreen from '@/components/WelcomeScreen';
import Dashboard from '@/components/Dashboard';
import HabitForm from '@/components/HabitForm';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import type { OnboardingData, User, Habit } from '@/types';

const Index = () => {
  const [onboardingData, setOnboardingData] = useLocalStorage<OnboardingData | null>('yourmitra_onboarding', null);
  const [habits, setHabits] = useLocalStorage<Habit[]>('yourmitra_habits', []);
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
      <Dashboard 
        user={user} 
        habits={habits} 
        onAddHabit={handleAddHabit}
        onHabitUpdate={setHabits}
      />
      {showAddHabit && (
        <HabitForm onSave={handleSaveHabit} onCancel={handleCancelHabit} />
      )}
    </>
  );
};

export default Index;
