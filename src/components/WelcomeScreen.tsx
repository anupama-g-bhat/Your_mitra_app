import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Heart, Star, Target, Clock } from 'lucide-react';
import type { OnboardingData } from '@/types';

interface WelcomeScreenProps {
  onComplete: (data: OnboardingData) => void;
}

const interests = [
  'Reading', 'Fitness', 'Music', 'Art', 'Cooking', 'Meditation',
  'Writing', 'Dancing', 'Photography', 'Learning', 'Nature', 'Travel'
];

const timeBlocks = [
  'Early Morning (5-7 AM)', 'Morning (7-9 AM)', 'Mid-Morning (9-11 AM)',
  'Afternoon (12-2 PM)', 'Evening (5-7 PM)', 'Night (8-10 PM)', 'Late Night (10 PM+)'
];

export default function WelcomeScreen({ onComplete }: WelcomeScreenProps) {
  const [step, setStep] = useState(1);
  const [data, setData] = useState<Partial<OnboardingData>>({
    name: '',
    topGoal: '',
    interests: [],
    freeTimeBlocks: []
  });

  const handleNext = () => {
    if (step < 4) {
      setStep(step + 1);
    } else {
      onComplete({
        ...data,
        step: 4,
        isCompleted: true
      } as OnboardingData);
    }
  };

  const toggleInterest = (interest: string) => {
    const currentInterests = data.interests || [];
    const newInterests = currentInterests.includes(interest)
      ? currentInterests.filter(i => i !== interest)
      : [...currentInterests, interest];
    setData({ ...data, interests: newInterests });
  };

  const toggleTimeBlock = (timeBlock: string) => {
    const currentBlocks = data.freeTimeBlocks || [];
    const newBlocks = currentBlocks.includes(timeBlock)
      ? currentBlocks.filter(t => t !== timeBlock)
      : [...currentBlocks, timeBlock];
    setData({ ...data, freeTimeBlocks: newBlocks });
  };

  const canProceed = () => {
    switch (step) {
      case 1: return data.name && data.name.trim().length > 0;
      case 2: return data.topGoal && data.topGoal.trim().length > 0;
      case 3: return data.interests && data.interests.length > 0;
      case 4: return data.freeTimeBlocks && data.freeTimeBlocks.length > 0;
      default: return false;
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <Card className="w-full max-w-lg shadow-xl border-0 bg-card">
        <CardHeader className="text-center pb-6">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary-soft">
            <Heart className="h-6 w-6 text-primary" />
          </div>
          <CardTitle className="text-2xl font-bold text-foreground">
            {step === 1 && "Welcome to YourMitra"}
            {step === 2 && "What's Your Goal?"}
            {step === 3 && "What Interests You?"}
            {step === 4 && "When Are You Free?"}
          </CardTitle>
          <p className="text-muted-foreground">
            {step === 1 && "A friend indeed — for your better self"}
            {step === 2 && "Let's understand what you want to change"}
            {step === 3 && "This helps me suggest meaningful activities"}
            {step === 4 && "When should I check in with you?"}
          </p>
        </CardHeader>

        <CardContent className="space-y-6">
          {step === 1 && (
            <div className="space-y-4">
              <div className="flex items-center space-x-2 text-primary">
                <Star className="h-4 w-4" />
                <span className="text-sm">Hi! What should I call you on this journey?</span>
              </div>
              <div className="space-y-2">
                <Label htmlFor="name">Your Name</Label>
                <Input
                  id="name"
                  placeholder="Enter your name..."
                  value={data.name}
                  onChange={(e) => setData({ ...data, name: e.target.value })}
                  className="rounded-xl border-border/50 focus:border-primary"
                />
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div className="flex items-center space-x-2 text-primary">
                <Target className="h-4 w-4" />
                <span className="text-sm">What's one big thing you want to change in your life?</span>
              </div>
              <div className="space-y-2">
                <Label htmlFor="goal">Your Top Goal</Label>
                <Textarea
                  id="goal"
                  placeholder="e.g., I want to stop scrolling late at night and sleep better..."
                  value={data.topGoal}
                  onChange={(e) => setData({ ...data, topGoal: e.target.value })}
                  className="rounded-xl border-border/50 focus:border-primary resize-none"
                  rows={4}
                />
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <div className="text-sm text-muted-foreground">
                Select what interests you (this helps me suggest activities to replace habits):
              </div>
              <div className="grid grid-cols-3 gap-2">
                {interests.map((interest) => (
                  <Badge
                    key={interest}
                    variant={data.interests?.includes(interest) ? "default" : "secondary"}
                    className={`cursor-pointer text-center py-2 px-3 transition-all rounded-lg ${
                      data.interests?.includes(interest)
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-secondary hover:bg-secondary/80'
                    }`}
                    onClick={() => toggleInterest(interest)}
                  >
                    {interest}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-4">
              <div className="flex items-center space-x-2 text-primary">
                <Clock className="h-4 w-4" />
                <span className="text-sm">When are you usually free? (Select all that apply)</span>
              </div>
              <div className="space-y-2">
                {timeBlocks.map((timeBlock) => (
                  <Badge
                    key={timeBlock}
                    variant={data.freeTimeBlocks?.includes(timeBlock) ? "default" : "secondary"}
                    className={`cursor-pointer w-full text-center py-3 px-4 transition-all rounded-lg ${
                      data.freeTimeBlocks?.includes(timeBlock)
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-secondary hover:bg-secondary/80'
                    }`}
                    onClick={() => toggleTimeBlock(timeBlock)}
                  >
                    {timeBlock}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          <div className="flex justify-between pt-4">
            <Button
              variant="ghost"
              onClick={() => setStep(Math.max(1, step - 1))}
              disabled={step === 1}
              className="rounded-xl"
            >
              Back
            </Button>
            <Button
              onClick={handleNext}
              disabled={!canProceed()}
              variant="warm"
              className="rounded-xl px-8"
            >
              {step === 4 ? "Let's Start!" : "Next"}
            </Button>
          </div>

          <div className="flex justify-center space-x-2 pt-2">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className={`h-2 w-8 rounded-full transition-all ${
                  i === step ? 'bg-primary' : i < step ? 'bg-primary/60' : 'bg-muted'
                }`}
              />
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}