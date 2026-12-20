
import { useLayoutEffect, useState } from 'react';
import { colors } from '@/theme/colors';

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Alert,
  ActivityIndicator,
} from 'react-native';

import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import AsyncStorage from '@react-native-async-storage/async-storage';

import type { RootStackParamList } from '@/navigation/types';
import { useSession } from '@/hooks/useSessions';
import { useBookings } from '@/hooks/useBookings';

import {
  useCancelBooking,
  useCheckInBooking,
} from '@/hooks/useBookSession';

import {
  getCurrentLocation,
  scheduleSessionReminder,
  cancelSessionReminder,
} from '@/services/device';

import { distanceM } from '@/utils/distance';

import StatusView from '@/components/StatusView';

import type {
  Booking,
  TutorSession,
} from '@/types/tutoring';

type Props = NativeStackScreenProps<
  RootStackParamList,
  'SessionDetails'
>;

const CHECK_IN_RADIUS = 200;
const REMINDER_MINUTES = 15;

function getReminderKey(booking: Booking): string {
  return `tutorhub-reminder-${booking.user_id}-${booking.id}`;
}

function getReminderDate(session: TutorSession): Date {
  const days = [
    'Sun',
    'Mon',
    'Tue',
    'Wed',
    'Thu',
    'Fri',
    'Sat',
  ];

  const targetDay = days.indexOf(session.day);

  const [hours, minutes] = session.start_time
    .split(':')
    .map(Number);

  if (
    targetDay < 0 ||
    !Number.isInteger(hours) ||
    !Number.isInteger(minutes) ||
    hours < 0 ||
    hours > 23 ||
    minutes < 0 ||
    minutes > 59
  ) {
    throw new Error('Invalid session schedule.');
  }

  const now = new Date();
  const sessionDate = new Date(now);

  const daysUntil =
    (targetDay - now.getDay() + 7) % 7;

  sessionDate.setDate(now.getDate() + daysUntil);

  sessionDate.setHours(hours, minutes, 0, 0);

  if (sessionDate.getTime() <= now.getTime()) {
    sessionDate.setDate(sessionDate.getDate() + 7);
  }

  const reminderDate = new Date(
    sessionDate.getTime() -
      REMINDER_MINUTES * 60 * 1000
  );

  if (reminderDate.getTime() <= now.getTime()) {
    throw new Error(
      'This session starts in less than 15 minutes.'
    );
  }

  return reminderDate;
}

async function removeBookingReminder(
  booking: Booking
): Promise<void> {
  const key = getReminderKey(booking);

  const notificationId = await AsyncStorage.getItem(key);

  if (notificationId) {
    await cancelSessionReminder(notificationId);
    await AsyncStorage.removeItem(key);
  }
}

export default function SessionDetailsScreen({
  route,
  navigation,
}: Props) {
  const { sessionId } = route.params;

  const {
    session,
    loading,
    error,
    refresh,
  } = useSession(sessionId);

  const {
    bookings,
    loading: bookingsLoading,
    error: bookingsError,
    refresh: refreshBookings,
  } = useBookings();

  const cancelMutation = useCancelBooking();
  const checkInMutation = useCheckInBooking();

  const [checkingIn, setCheckingIn] = useState(false);
  const [reminding, setReminding] = useState(false);

  const booking = bookings.find(
    (item) => item.session_id === sessionId
  );

  const isBusy =
    checkingIn ||
    reminding ||
    cancelMutation.isPending ||
    checkInMutation.isPending;

  useLayoutEffect(() => {
    navigation.setOptions({
      title: session?.subject ?? 'Session Details',
    });
  }, [navigation, session]);

  const handleRefresh = () => {
    void refresh();
    void refreshBookings();
  };

  const handleCheckIn = async () => {
    if (!booking || !session || isBusy || booking.checked_in) {
      return;
    }

    setCheckingIn(true);

    try {
      const location = await getCurrentLocation();

      if (
        location.accuracy === null ||
        location.accuracy > 100
      ) {
        Alert.alert(
          'Location Accuracy Too Low',
          'Please enable precise location and try again in an open area.'
        );
        return;
      }

      const distance = distanceM(
        location.latitude,
        location.longitude,
        session.lat,
        session.lng
      );

      if (!Number.isFinite(distance)) {
        throw new Error(
          'Unable to calculate your distance from the tutoring room.'
        );
      }

      if (distance > CHECK_IN_RADIUS) {
        Alert.alert(
          'Check-in Denied',
          `You are approximately ${Math.ceil(distance)} meters away from the tutoring room. You must be within 200 meters to check in.`
        );
        return;
      }

      await checkInMutation.mutateAsync(booking.id);

      Alert.alert(
        'Check-in Successful',
        `You have successfully checked in for ${session.subject}. Your estimated distance is ${Math.round(distance)} meters.`
      );
    } catch (checkInError) {
      Alert.alert(
        'Check-in Failed',
        checkInError instanceof Error
          ? checkInError.message
          : 'Unable to check in. Please try again.'
      );
    } finally {
      setCheckingIn(false);
    }
  };

  const createReminder = async (
    isTest: boolean
  ) => {
    if (!booking || !session) {
      return;
    }

    setReminding(true);

    try {
      const reminderDate = isTest
        ? new Date(Date.now() + 10000)
        : getReminderDate(session);

      const notificationId =
        await scheduleSessionReminder(
          session.subject,
          session.room,
          reminderDate
        );

      const key = getReminderKey(booking);

      try {
        await removeBookingReminder(booking);

        await AsyncStorage.setItem(
          key,
          notificationId
        );
      } catch (storageError) {
        await cancelSessionReminder(notificationId);
        throw storageError;
      }

      Alert.alert(
        'Reminder Set',
        isTest
          ? 'Your test notification will appear in approximately 10 seconds.'
          : `You will receive a reminder for ${session.subject} on ${reminderDate.toLocaleString()}.`
      );
    } catch (reminderError) {
      Alert.alert(
        'Reminder Failed',
        reminderError instanceof Error
          ? reminderError.message
          : 'Unable to schedule your reminder.'
      );
    } finally {
      setReminding(false);
    }
  };

  const handleReminder = async () => {
    if (!booking || !session || isBusy || booking.checked_in) {
      return;
    }

    try {
      const existingReminder = await AsyncStorage.getItem(
        getReminderKey(booking)
      );

      // Second tap cancels the existing reminder.
      if (existingReminder) {
        await removeBookingReminder(booking);

        Alert.alert(
          'Reminder Cancelled',
          `Your reminder for ${session.subject} has been cancelled.`
        );

        return;
      }

      Alert.alert(
        'Set Reminder',
        `Choose a reminder for ${session.subject}.`,
        [
          {
            text: 'Cancel',
            style: 'cancel',
          },
          {
            text: 'Test (10 seconds)',
            onPress: () => {
              void createReminder(true);
            },
          },
          {
            text: 'Before Session',
            onPress: () => {
              void createReminder(false);
            },
          },
        ]
      );
    } catch (reminderError) {
      Alert.alert(
        'Reminder Failed',
        reminderError instanceof Error
          ? reminderError.message
          : 'Unable to manage your reminder.'
      );
    }
  };

  const handleCancel = () => {
    if (!booking || isBusy) {
      return;
    }

    Alert.alert(
      'Cancel Booking',
      `Are you sure you want to cancel your booking for ${
        session?.subject ?? 'this session'
      }?`,
      [
        {
          text: 'Keep Booking',
          style: 'cancel',
        },
        {
          text: 'Cancel Booking',
          style: 'destructive',
          onPress: async () => {
            try {
              await cancelMutation.mutateAsync(booking.id);

              try {
                await removeBookingReminder(booking);
              } catch {
                Alert.alert(
                  'Booking Cancelled',
                  'Your booking was cancelled, but the scheduled reminder could not be removed.'
                );
                return;
              }

              Alert.alert(
                'Booking Cancelled',
                'Your booking has been successfully cancelled.'
              );

              void refreshBookings();
            } catch (cancelError) {
              Alert.alert(
                'Cancellation Failed',
                cancelError instanceof Error
                  ? cancelError.message
                  : 'Unable to cancel your booking. Please try again.'
              );
            }
          },
        },
      ]
    );
  };

  if (loading || bookingsLoading) {
    return (
      <StatusView
        status="loading"
        title="Loading session details..."
      />
    );
  }

  if (error || bookingsError) {
    return (
      <StatusView
        status="error"
        title="Unable to load session"
        message={
          error?.message ??
          bookingsError?.message
        }
        onRetry={handleRefresh}
      />
    );
  }

  if (!session) {
    return (
      <View style={styles.statusContainer}>
        <Text style={styles.errorTitle}>
          Session not found.
        </Text>

        <Pressable
          style={styles.retryButton}
          accessibilityRole="button"
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.buttonText}>
            Go Back
          </Text>
        </Pressable>
      </View>
    );
  }

  const isBooked = !!booking;

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* Session Header */}
      <View style={styles.heroCard}>
        <View
          style={[
            styles.avatar,
            { backgroundColor: session.color },
          ]}
        >
          <Text style={styles.avatarText}>
            {session.subject.charAt(0)}
          </Text>
        </View>

        <Text style={styles.title}>
          {session.subject}
        </Text>

        <Text style={styles.category}>
          {session.category}
        </Text>

        {isBooked && (
          <View style={styles.bookedBadge}>
            <View style={styles.statusDot} />
            <Text style={styles.bookedBadgeText}>
              {booking.checked_in ? 'Checked In' : 'Booked'}
            </Text>
          </View>
        )}
      </View>

      {/* Session Information */}
      <View style={styles.infoCard}>
        <Text style={styles.sectionTitle}>
          Session Information
        </Text>

        <View style={styles.infoRow}>
          <View style={styles.infoIcon}>
            <Text style={styles.infoIconText}>T</Text>
          </View>

          <View style={styles.infoDetails}>
            <Text style={styles.label}>Tutor</Text>
            <Text style={styles.value}>
              {session.tutor}
            </Text>
          </View>
        </View>

        <View style={styles.infoDivider} />

        <View style={styles.infoRow}>
          <View style={styles.infoIcon}>
            <Text style={styles.infoIconText}>D</Text>
          </View>

          <View style={styles.infoDetails}>
            <Text style={styles.label}>Schedule</Text>
            <Text style={styles.value}>
              {session.day} | {session.start_time} - {session.end_time}
            </Text>
          </View>
        </View>

        <View style={styles.infoDivider} />

        <View style={styles.infoRow}>
          <View style={styles.infoIcon}>
            <Text style={styles.infoIconText}>L</Text>
          </View>

          <View style={styles.infoDetails}>
            <Text style={styles.label}>Location</Text>
            <Text style={styles.value}>
              {session.room}
            </Text>
          </View>
        </View>

        <View style={styles.infoDivider} />

        <View style={styles.infoRow}>
          <View style={styles.infoIcon}>
            <Text style={styles.infoIconText}>S</Text>
          </View>

          <View style={styles.infoDetails}>
            <Text style={styles.label}>Available Seats</Text>
            <Text style={styles.seats}>
              {session.seats} seats available
            </Text>
          </View>
        </View>
      </View>

      {/* Description */}
      <View style={styles.descriptionCard}>
        <Text style={styles.sectionTitle}>
          About This Session
        </Text>

        <Text style={styles.description}>
          {session.description}
        </Text>
      </View>

      {/* Booking Actions */}
      {!isBooked ? (
        <Pressable
          style={({ pressed }) => [
            styles.button,
            pressed && styles.pressed,
          ]}
          onPress={() =>
            navigation.navigate('BookSession', {
              sessionId: session.id,
            })
          }
          accessibilityRole="button"
        >
          <Text style={styles.buttonText}>
            Book Session
          </Text>
        </Pressable>
      ) : (
        <View style={styles.actionsContainer}>
          <Text style={styles.sectionTitle}>
            Booking Actions
          </Text>

          <Pressable
            style={({ pressed }) => [
              styles.checkInButton,
              (pressed || isBusy || booking.checked_in) &&
                styles.disabledButton,
            ]}
            onPress={handleCheckIn}
            disabled={isBusy || booking.checked_in}
            accessibilityRole="button"
          >
            {checkingIn ? (
              <ActivityIndicator
                size="small"
                color={colors.white}
              />
            ) : (
              <Text style={styles.buttonText}>
                {booking.checked_in
                  ? 'Already Checked In'
                  : 'Check In'}
              </Text>
            )}
          </Pressable>

          {!booking.checked_in && (
            <Pressable
              style={({ pressed }) => [
                styles.reminderButton,
                (pressed || isBusy) && styles.disabledButton,
              ]}
              onPress={handleReminder}
              disabled={isBusy}
              accessibilityRole="button"
            >
              {reminding ? (
                <ActivityIndicator
                  size="small"
                  color={colors.white}
                />
              ) : (
                <Text style={styles.buttonText}>
                  Remind Me
                </Text>
              )}
            </Pressable>
          )}

          <Pressable
            style={({ pressed }) => [
              styles.cancelButton,
              (pressed || isBusy) && styles.disabledButton,
            ]}
            onPress={handleCancel}
            disabled={isBusy}
            accessibilityRole="button"
          >
            {cancelMutation.isPending ? (
              <ActivityIndicator
                size="small"
                color={colors.error}
              />
            ) : (
              <Text style={styles.cancelText}>
                Cancel Booking
              </Text>
            )}
          </Pressable>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },

  content: {
    padding: 20,
    paddingBottom: 40,
  },

  heroCard: {
    backgroundColor: colors.primaryDark,
    borderRadius: 24,
    paddingVertical: 30,
    paddingHorizontal: 22,
    alignItems: 'center',
    marginBottom: 18,
  },

  avatar: {
    width: 78,
    height: 78,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
    borderWidth: 3,
    borderColor: 'rgba(255,255,255,0.35)',
  },

  avatarText: {
    color: colors.white,
    fontSize: 34,
    fontWeight: 'bold',
  },

  title: {
    fontSize: 25,
    fontWeight: '800',
    color: colors.white,
    textAlign: 'center',
  },

  category: {
    fontSize: 14,
    color: colors.primaryLight,
    marginTop: 7,
    fontWeight: '500',
  },

  bookedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 30,
    marginTop: 18,
    gap: 7,
  },

  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.success,
  },

  bookedBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.primaryDark,
  },

  infoCard: {
    backgroundColor: colors.surface,
    borderRadius: 20,
    padding: 20,
    marginBottom: 18,
    borderWidth: 1,
    borderColor: colors.border,
  },

  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: colors.text,
    marginBottom: 18,
  },

  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 5,
  },

  infoIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },

  infoIconText: {
    color: colors.primaryDark,
    fontSize: 17,
    fontWeight: '800',
  },

  infoDetails: {
    flex: 1,
  },

  label: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textSecondary,
    marginBottom: 5,
  },

  value: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.text,
  },

  infoDivider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: 13,
    marginLeft: 56,
  },

  seats: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.success,
  },

  descriptionCard: {
    backgroundColor: colors.surface,
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 5,
  },

  description: {
    fontSize: 14,
    lineHeight: 23,
    color: colors.textSecondary,
  },

  button: {
    backgroundColor: colors.primary,
    borderRadius: 15,
    padding: 18,
    alignItems: 'center',
    marginTop: 18,
  },

  buttonText: {
    color: colors.white,
    fontSize: 15,
    fontWeight: '800',
  },

  actionsContainer: {
    marginTop: 22,
    gap: 12,
  },

  checkInButton: {
    backgroundColor: colors.success,
    borderRadius: 15,
    padding: 17,
    alignItems: 'center',
  },

  reminderButton: {
    backgroundColor: colors.primary,
    borderRadius: 15,
    padding: 17,
    alignItems: 'center',
  },

  cancelButton: {
    borderWidth: 1,
    borderColor: '#FECACA',
    backgroundColor: '#FEF2F2',
    borderRadius: 15,
    padding: 17,
    alignItems: 'center',
  },

  cancelText: {
    color: colors.error,
    fontSize: 15,
    fontWeight: '800',
  },

  disabledButton: {
    opacity: 0.6,
  },

  pressed: {
    opacity: 0.75,
  },

  statusContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background,
    padding: 24,
  },

  errorTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.text,
    textAlign: 'center',
  },

  retryButton: {
    backgroundColor: colors.primaryDark,
    paddingHorizontal: 28,
    paddingVertical: 12,
    borderRadius: 10,
    marginTop: 20,
  },
});
