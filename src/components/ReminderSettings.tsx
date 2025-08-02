import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Bell, Settings } from 'lucide-react';
import type { Habit } from '@/types';

interface ReminderSettingsProps {
  habits: Habit[];
  onUpdateReminders: (habitId: string, settings: ReminderSettings) => void;
}

export interface ReminderSettings {
  enabled: boolean;
  times: string[]; // Array of time strings like ["09:00", "14:00"]
  sound: boolean;
  vibration: boolean;
}

export default function ReminderSettings({ habits, onUpdateReminders }: ReminderSettingsProps) {
  const [reminderSettings, setReminderSettings] = useState<{ [habitId: string]: ReminderSettings }>({});

  useEffect(() => {
    // Initialize reminder settings for all habits
    const initialSettings: { [habitId: string]: ReminderSettings } = {};
    habits.forEach(habit => {
      const saved = localStorage.getItem(`reminder_${habit.id}`);
      if (saved) {
        initialSettings[habit.id] = JSON.parse(saved);
      } else {
        // Default settings based on time of day
        const defaultTime = getDefaultTimeForPeriod(habit.timeOfDay);
        initialSettings[habit.id] = {
          enabled: false,
          times: [defaultTime],
          sound: true,
          vibration: true
        };
      }
    });
    setReminderSettings(initialSettings);
  }, [habits]);

  const getDefaultTimeForPeriod = (timeOfDay: string): string => {
    switch (timeOfDay.toLowerCase()) {
      case 'morning': return '08:00';
      case 'afternoon': return '14:00';
      case 'evening': return '18:00';
      case 'night': return '21:00';
      default: return '09:00';
    }
  };

  const updateReminderSetting = (habitId: string, key: keyof ReminderSettings, value: any) => {
    const newSettings = {
      ...reminderSettings,
      [habitId]: {
        ...reminderSettings[habitId],
        [key]: value
      }
    };
    setReminderSettings(newSettings);
    localStorage.setItem(`reminder_${habitId}`, JSON.stringify(newSettings[habitId]));
    onUpdateReminders(habitId, newSettings[habitId]);
  };

  const addReminderTime = (habitId: string) => {
    const current = reminderSettings[habitId];
    if (current && current.times.length < 3) {
      const newTimes = [...current.times, '12:00'];
      updateReminderSetting(habitId, 'times', newTimes);
    }
  };

  const removeReminderTime = (habitId: string, index: number) => {
    const current = reminderSettings[habitId];
    if (current && current.times.length > 1) {
      const newTimes = current.times.filter((_, i) => i !== index);
      updateReminderSetting(habitId, 'times', newTimes);
    }
  };

  const updateReminderTime = (habitId: string, index: number, time: string) => {
    const current = reminderSettings[habitId];
    if (current) {
      const newTimes = [...current.times];
      newTimes[index] = time;
      updateReminderSetting(habitId, 'times', newTimes);
    }
  };

  return (
    <Card className="border-0 shadow-md">
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <Bell className="h-5 w-5 text-primary" />
          <span>Reminder Settings</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {habits.filter(h => h.isActive).map(habit => (
          <div key={habit.id} className="space-y-4 p-4 bg-muted rounded-xl">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-medium">{habit.to}</h4>
                <p className="text-sm text-muted-foreground">{habit.timeOfDay}</p>
              </div>
              <Switch
                checked={reminderSettings[habit.id]?.enabled || false}
                onCheckedChange={(checked) => updateReminderSetting(habit.id, 'enabled', checked)}
              />
            </div>

            {reminderSettings[habit.id]?.enabled && (
              <div className="space-y-3 ml-4 border-l-2 border-primary/20 pl-4">
                <div className="space-y-2">
                  <Label className="text-sm font-medium">Reminder Times</Label>
                  {reminderSettings[habit.id]?.times.map((time, index) => (
                    <div key={index} className="flex items-center space-x-2">
                      <Select
                        value={time}
                        onValueChange={(value) => updateReminderTime(habit.id, index, value)}
                      >
                        <SelectTrigger className="w-32">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {Array.from({ length: 24 }, (_, hour) => (
                            <SelectItem key={hour} value={`${hour.toString().padStart(2, '0')}:00`}>
                              {`${hour.toString().padStart(2, '0')}:00`}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      {reminderSettings[habit.id]?.times.length > 1 && (
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => removeReminderTime(habit.id, index)}
                        >
                          ×
                        </Button>
                      )}
                    </div>
                  ))}
                  {reminderSettings[habit.id]?.times.length < 3 && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => addReminderTime(habit.id)}
                      className="text-xs"
                    >
                      + Add Time
                    </Button>
                  )}
                </div>

                <div className="flex items-center space-x-4">
                  <div className="flex items-center space-x-2">
                    <Switch
                      checked={reminderSettings[habit.id]?.sound || false}
                      onCheckedChange={(checked) => updateReminderSetting(habit.id, 'sound', checked)}
                    />
                    <Label className="text-sm">Sound</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Switch
                      checked={reminderSettings[habit.id]?.vibration || false}
                      onCheckedChange={(checked) => updateReminderSetting(habit.id, 'vibration', checked)}
                    />
                    <Label className="text-sm">Vibration</Label>
                  </div>
                </div>
              </div>
            )}
          </div>
        ))}
      </CardContent>
    </Card>
  );
}