/**
 * notificationService.ts
 *
 * ─── FOR THE BACKEND TEAM ─────────────────────────────────────────────────────
 * Handles notification PREFERENCES only.
 * Actual notification scheduling is done locally on device
 * using expo-notifications — no FCM or push token needed.
 *
 * Endpoints:
 *   GET /api/users/me/notifications/preferences
 *   PUT /api/users/me/notifications/preferences
 *
 * Backend field names:
 *   remindersEnabled  Boolean
 *   reminderTime      String   "HH:mm"
 *   reminderDays      List<String>  ["MONDAY", "FRIDAY", ...]
 *
 * Example real implementation:
 *
 *   export const getNotificationPreferences = async (): Promise<NotificationPreferences> => {
 *     const token = await AsyncStorage.getItem('jwt_token');
 *     const res = await fetch(`${API_BASE_URL}/api/users/me/notifications/preferences`, {
 *       headers: { Authorization: `Bearer ${token}` },
 *     });
 *     if (!res.ok) throw new Error('Failed to fetch notification preferences');
 *     const data = await res.json();
 *     return mapNotificationResponse(data);
 *   };
 *
 *   export const saveNotificationPreferences = async (
 *     payload: UpdateNotificationPayload
 *   ): Promise<NotificationPreferences> => {
 *     const token = await AsyncStorage.getItem('jwt_token');
 *     const res = await fetch(`${API_BASE_URL}/api/users/me/notifications/preferences`, {
 *       method: 'PUT',
 *       headers: {
 *         Authorization: `Bearer ${token}`,
 *         'Content-Type': 'application/json',
 *       },
 *       body: JSON.stringify(mapNotificationPayload(payload)),
 *     });
 *     if (!res.ok) throw new Error('Failed to save notification preferences');
 *     const data = await res.json();
 *     return mapNotificationResponse(data);
 *   };
 * ─────────────────────────────────────────────────────────────────────────────
 */

import {
  NotificationPreferences,
  UpdateNotificationPayload,
} from '../types/notification';

// ─── MOCK ─────────────────────────────────────────────────────────────────────
let mockState: any = {
  remindersEnabled: false,
  reminderTime: '18:00', // 6:00 PM default (FR-NOTIFY-001)
  reminderDays: [
    'MONDAY', 'TUESDAY', 'WEDNESDAY',
    'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY',
  ],
};
// ─────────────────────────────────────────────────────────────────────────────

export const getNotificationPreferences =
  async (): Promise<NotificationPreferences> => {
    // TODO: replace with real API call
    await new Promise((r) => setTimeout(r, 400));
    return mapNotificationResponse(mockState);
  };

export const saveNotificationPreferences = async (
  payload: UpdateNotificationPayload
): Promise<NotificationPreferences> => {
  // TODO: replace with real API call
  await new Promise((r) => setTimeout(r, 300));
  const mapped = mapNotificationPayload(payload);
  mockState = { ...mockState, ...mapped };
  return mapNotificationResponse(mockState);
};

// ─── Mappers ──────────────────────────────────────────────────────────────────

const parseTime = (timeStr: string) => {
  const [h, m] = timeStr.split(':').map(Number);
  return { hour: h, minute: m };
};

const formatTimeString = (hour: number, minute: number): string =>
  `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;

// Backend → Frontend
const mapNotificationResponse = (data: any): NotificationPreferences => ({
  enabled: data.remindersEnabled,
  reminderTime: parseTime(data.reminderTime ?? '18:00'),
  activeDays: (data.reminderDays ?? []).map((d: string) => d.toLowerCase()),
});

// Frontend → Backend
const mapNotificationPayload = (payload: UpdateNotificationPayload) => ({
  ...(payload.enabled !== undefined && {
    remindersEnabled: payload.enabled,
  }),
  ...(payload.reminderTime && {
    reminderTime: formatTimeString(
      payload.reminderTime.hour,
      payload.reminderTime.minute
    ),
  }),
  ...(payload.activeDays && {
    reminderDays: payload.activeDays.map((d) => d.toUpperCase()),
  }),
});