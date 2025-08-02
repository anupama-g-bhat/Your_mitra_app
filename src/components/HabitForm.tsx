import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { X, Heart } from 'lucide-react';
import type { Habit } from '@/types';

interface HabitFormProps {
  onSave: (habit: Omit<Habit, 'id' | 'createdAt' | 'currentStreak' | 'isActive'>) => void;
  onCancel: () => void;
}

export default function HabitForm({ onSave, onCancel }: HabitFormProps) {
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [timeOfDay, setTimeOfDay] = useState('');
  const [mode, setMode] = useState<'friendly' | 'strict' | 'gentle'>('friendly');
  const [reminderMessage, setReminderMessage] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!from.trim() || !to.trim() || !timeOfDay || !reminderMessage.trim()) {
      return;
    }

    onSave({
      from: from.trim(),
      to: to.trim(),
      timeOfDay,
      mode,
      reminderMessage: reminderMessage.trim()
    });
  };

  const isValid = from.trim() && to.trim() && timeOfDay && reminderMessage.trim();

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <Card className="w-full max-w-md border-0 shadow-xl">
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center space-x-2">
              <Heart className="h-5 w-5 text-primary" />
              <span>Create Your Habit</span>
            </CardTitle>
            <Button variant="ghost" size="sm" onClick={onCancel}>
              <X className="h-4 w-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* What to change FROM */}
            <div className="space-y-2">
              <Label htmlFor="from" className="text-sm font-medium">
                What habit do you want to change?
              </Label>
              <Input
                id="from"
                placeholder="e.g., scrolling late at night"
                value={from}
                onChange={(e) => setFrom(e.target.value)}
                className="rounded-xl"
              />
            </div>

            {/* What to change TO */}
            <div className="space-y-2">
              <Label htmlFor="to" className="text-sm font-medium">
                What do you want to do instead?
              </Label>
              <Input
                id="to"
                placeholder="e.g., reading before bed"
                value={to}
                onChange={(e) => setTo(e.target.value)}
                className="rounded-xl"
              />
            </div>

            {/* Time of day */}
            <div className="space-y-2">
              <Label className="text-sm font-medium">When will you focus on this?</Label>
              <Select value={timeOfDay} onValueChange={setTimeOfDay}>
                <SelectTrigger className="rounded-xl">
                  <SelectValue placeholder="Choose time of day" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="morning">Morning</SelectItem>
                  <SelectItem value="afternoon">Afternoon</SelectItem>
                  <SelectItem value="evening">Evening</SelectItem>
                  <SelectItem value="night">Night</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Mode selection */}
            <div className="space-y-3">
              <Label className="text-sm font-medium">How should I remind you?</Label>
              <RadioGroup value={mode} onValueChange={(value) => setMode(value as any)}>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="friendly" id="friendly" />
                  <Label htmlFor="friendly" className="text-sm">
                    Friendly - Encouraging and supportive
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="gentle" id="gentle" />
                  <Label htmlFor="gentle" className="text-sm">
                    Gentle - Soft and understanding
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="strict" id="strict" />
                  <Label htmlFor="strict" className="text-sm">
                    Strict - Direct and accountability-focused
                  </Label>
                </div>
              </RadioGroup>
            </div>

            {/* Custom reminder message */}
            <div className="space-y-2">
              <Label htmlFor="reminder" className="text-sm font-medium">
                Personal reminder message
              </Label>
              <Input
                id="reminder"
                placeholder="e.g., Time to wind down and nurture your mind"
                value={reminderMessage}
                onChange={(e) => setReminderMessage(e.target.value)}
                className="rounded-xl"
              />
            </div>

            {/* Action buttons */}
            <div className="flex space-x-3 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={onCancel}
                className="flex-1 rounded-xl"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={!isValid}
                className="flex-1 rounded-xl"
              >
                Start 7-Day Challenge
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}