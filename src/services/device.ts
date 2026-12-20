import * as ImagePicker from 'expo-image-picker';
import { File, Directory, Paths } from 'expo-file-system';
import * as Location from 'expo-location';
import * as Notifications from 'expo-notifications';
import { Alert, Linking } from 'react-native';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export async function pickProfilePhoto(): Promise<string | null> {
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsEditing: true,
    aspect: [1, 1],
    quality: 0.7,
  });

  if (result.canceled) {
    return null;
  }

  return result.assets[0]?.uri ?? null;
}

export async function takeProfilePhoto(): Promise<string | null> {
  const permission =
    await ImagePicker.requestCameraPermissionsAsync();

  if (!permission.granted) {
    if (!permission.canAskAgain) {
      Alert.alert(
        'Camera Permission Required',
        'Please enable camera access in your device settings.',
        [
          {
            text: 'Cancel',
            style: 'cancel',
          },
          {
            text: 'Open Settings',
            onPress: () => {
              void Linking.openSettings().catch(() => {
                Alert.alert(
                  'Settings Unavailable',
                  'Please open your device settings manually.'
                );
              });
            },
          },
        ]
      );

      return null;
    }

    throw new Error(
      'Camera permission is required to take a profile photo.'
    );
  }

  const result = await ImagePicker.launchCameraAsync({
    mediaTypes: ['images'],
    allowsEditing: true,
    aspect: [1, 1],
    quality: 0.7,
  });

  if (result.canceled) {
    return null;
  }

  return result.assets[0]?.uri ?? null;
}

export function saveProfilePhoto(
  uri: string,
  userId: string
): string {
  const directory = new Directory(
    Paths.document,
    'profile-photos'
  );

  if (!directory.exists) {
    directory.create({
      intermediates: true,
    });
  }

  const source = new File(uri);

  const extension = source.extension || '.jpg';

  const destination = new File(
    directory,
    `${userId}-${Date.now()}${extension}`
  );

  source.copy(destination);

  return destination.uri;
}

export async function getCurrentLocation(): Promise<{
  latitude: number;
  longitude: number;
  accuracy: number | null;
}> {
  const permission =
    await Location.requestForegroundPermissionsAsync();

  if (!permission.granted) {
    throw new Error(
      'Location permission is required to check in.'
    );
  }

  const servicesEnabled =
    await Location.hasServicesEnabledAsync();

  if (!servicesEnabled) {
    throw new Error(
      'Please enable location services on your device.'
    );
  }

  const location =
    await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.High,
    });

  console.log('GPS DEBUG:', {
    latitude: location.coords.latitude,
    longitude: location.coords.longitude,
    accuracy: location.coords.accuracy,
  });
  return {
    latitude: location.coords.latitude,
    longitude: location.coords.longitude,
    accuracy: location.coords.accuracy,
  };
}

export async function requestNotificationPermission(): Promise<void> {
  const existingPermission =
    await Notifications.getPermissionsAsync();

  if (existingPermission.granted) {
    return;
  }

  const permission =
    await Notifications.requestPermissionsAsync();

  if (!permission.granted) {
    throw new Error(
      'Notification permission is required. Please enable notifications in your device settings.'
    );
  }
}

export async function scheduleSessionReminder(
  subject: string,
  room: string,
  reminderDate: Date
): Promise<string> {
  const delay =
    reminderDate.getTime() - Date.now();

  if (!Number.isFinite(delay) || delay <= 0) {
    throw new Error(
      'The reminder must be scheduled for a future time.'
    );
  }

  await requestNotificationPermission();

  const scheduledDate = new Date(
    Math.max(
      reminderDate.getTime(),
      Date.now() + 1000
    )
  );

  const notificationId =
    await Notifications.scheduleNotificationAsync({
      content: {
        title: 'TutorHub Session Reminder',
        body: `Your ${subject} tutoring session is coming up at ${room}.`,
        sound: 'default',
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: scheduledDate,
      },
    });

  return notificationId;
}

export async function cancelSessionReminder(
  notificationId: string
): Promise<void> {
  await Notifications.cancelScheduledNotificationAsync(
    notificationId
  );
}

export async function isSessionReminderActive(
  notificationId: string
): Promise<boolean> {
  const notifications =
    await Notifications.getAllScheduledNotificationsAsync();

  return notifications.some(
    (notification) =>
      notification.identifier === notificationId
  );
}