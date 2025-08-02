import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { X, MessageCircle } from 'lucide-react';
import type { Habit } from '@/types';

interface NotDoneReasonProps {
  habit: Habit;
  onConfirm: (reason: string) => void;
  onCancel: () => void;
}

export default function NotDoneReason({ habit, onConfirm, onCancel }: NotDoneReasonProps) {
  const [selectedReason, setSelectedReason] = useState('');
  const [customReason, setCustomReason] = useState('');

  const commonReasons = [
    "Forgot about it",
    "Too busy today", 
    "Didn't feel motivated",
    "Had other priorities",
    "Unexpected circumstances",
    "Feeling unwell",
    "Custom reason"
  ];

  const handleConfirm = () => {
    const finalReason = selectedReason === 'Custom reason' 
      ? customReason.trim() || 'No specific reason' 
      : selectedReason || 'No reason provided';
    onConfirm(finalReason);
  };

  const getFeedbackMessage = () => {
    switch (habit.mode) {
      case 'friendly':
        return "That's okay! Tomorrow is a fresh start. What can we learn from today? 🌟";
      case 'strict': 
        return "Let's be honest about what happened. Use this insight to do better tomorrow! 💪";
      case 'gentle':
        return "It's perfectly human to have off days. Be kind to yourself and try again tomorrow 🌸";
      default:
        return "Understanding why helps us grow. Tomorrow is a new opportunity! 🌱";
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <Card className="w-full max-w-md border-0 shadow-xl">
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center space-x-2">
              <MessageCircle className="h-5 w-5 text-warning" />
              <span>Not Done Today</span>
            </CardTitle>
            <Button variant="ghost" size="sm" onClick={onCancel}>
              <X className="h-4 w-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <h3 className="font-medium text-foreground">{habit.to}</h3>
            <p className="text-sm text-muted-foreground italic">
              {getFeedbackMessage()}
            </p>
          </div>

          <div className="space-y-3">
            <Label className="text-sm font-medium">What happened today?</Label>
            <RadioGroup value={selectedReason} onValueChange={setSelectedReason}>
              {commonReasons.map((reason) => (
                <div key={reason} className="flex items-center space-x-2">
                  <RadioGroupItem value={reason} id={reason} />
                  <Label htmlFor={reason} className="text-sm cursor-pointer">
                    {reason}
                  </Label>
                </div>
              ))}
            </RadioGroup>
          </div>

          {selectedReason === 'Custom reason' && (
            <div className="space-y-2">
              <Label htmlFor="custom" className="text-sm font-medium">
                Tell us more (optional)
              </Label>
              <Textarea
                id="custom"
                placeholder="What made it difficult today?"
                value={customReason}
                onChange={(e) => setCustomReason(e.target.value)}
                className="rounded-xl resize-none"
                rows={3}
              />
            </div>
          )}

          <div className="flex space-x-3 pt-4">
            <Button
              variant="outline"
              onClick={onCancel}
              className="flex-1 rounded-xl"
            >
              Cancel
            </Button>
            <Button
              onClick={handleConfirm}
              disabled={!selectedReason}
              className="flex-1 rounded-xl"
            >
              Confirm
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}