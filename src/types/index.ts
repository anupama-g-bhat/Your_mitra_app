export interface User {
  name: string;
  topGoal: string;
  interests: string[];
  freeTimeBlocks: string[];
}

export interface Habit {
  id: string;
  from: string; // Bad habit
  to: string; // Desired habit
  timeOfDay: string;
  mode: 'friendly' | 'strict' | 'gentle';
  reminderMessage: string;
  createdAt: Date;
  currentStreak: number;
  isActive: boolean;
}

export interface CheckIn {
  id: string;
  habitId: string;
  date: string;
  completed: boolean;
  skippedReason?: string;
}

export interface OnboardingData {
  step: number;
  name?: string;
  topGoal?: string;
  interests?: string[];
  freeTimeBlocks?: string[];
  isCompleted: boolean;
}