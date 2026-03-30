export type DayOfWeek =
  | 'monday'
  | 'tuesday'
  | 'wednesday'
  | 'thursday'
  | 'friday'
  | 'saturday'
  | 'sunday';

export interface ReminderTime {
  hour: number;   // 0-23
  minute: number; // 0, 15, 30, 45
}

export interface NotificationPreferences {
  enabled: boolean;
  reminderTime: ReminderTime;
  activeDays: DayOfWeek[];
}

export interface UpdateNotificationPayload {
  enabled?: boolean;
  reminderTime?: ReminderTime;
  activeDays?: DayOfWeek[];
}