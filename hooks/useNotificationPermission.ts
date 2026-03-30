import { useState, useEffect } from 'react';
import * as Notifications from 'expo-notifications';
import { Platform, Linking } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type PermissionStatus =
  | 'unknown'
  | 'granted'
  | 'denied'
  | 'blocked';

const PERMISSION_ASKED_KEY = 'gymapp_notification_permission_asked';

export const useNotificationPermission = () => {
  const [status, setStatus]         = useState<PermissionStatus>('unknown');
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    checkPermission();
  }, []);

  const checkPermission = async () => {
    setIsChecking(true);
    try {
      const { status: currentStatus } =
        await Notifications.getPermissionsAsync();

      if (currentStatus === 'granted') {
        setStatus('granted');
      } else if (currentStatus === 'denied') {
        const hasAsked = await AsyncStorage.getItem(PERMISSION_ASKED_KEY);
        setStatus(hasAsked ? 'blocked' : 'denied');
      } else {
        setStatus('unknown');
      }
    } catch {
      setStatus('unknown');
    } finally {
      setIsChecking(false);
    }
  };

  const requestPermission = async (): Promise<PermissionStatus> => {
    try {
      await AsyncStorage.setItem(PERMISSION_ASKED_KEY, 'true');

      const { status: newStatus } =
        await Notifications.requestPermissionsAsync({
          ios: {
            allowAlert: true,
            allowBadge: true,
            allowSound: true,
          },
        });

      if (newStatus === 'granted') {
        setStatus('granted');
        return 'granted';
      } else {
        setStatus('blocked');
        return 'blocked';
      }
    } catch {
      setStatus('denied');
      return 'denied';
    }
  };

  const openSettings = async () => {
    if (Platform.OS === 'ios') {
      await Linking.openURL('app-settings:');
    } else {
      await Linking.openSettings();
    }
  };

  return {
    status,
    isChecking,
    requestPermission,
    openSettings,
    recheckPermission: checkPermission,
  };
};