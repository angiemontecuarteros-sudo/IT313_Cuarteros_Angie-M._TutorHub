import { useState } from 'react';
import { colors } from '@/theme/colors';

import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Pressable,
  Alert,
  ActivityIndicator,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { useBookings } from '@/hooks/useBookings';
import { useSessions } from '@/hooks/useSessions';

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

  sessionDate.setDate(
    now.getDate() + daysUntil
  );

  sessionDate.setHours(
    hours,
    minutes,
    0,
    0
  );

  if (sessionDate.getTime() <= now.getTime()) {
    sessionDate.setDate(
      sessionDate.getDate() + 7
    );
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

  const notificationId =
    await AsyncStorage.getItem(key);

  if (notificationId) {
    await cancelSessionReminder(notificationId);
    await AsyncStorage.removeItem(key);
  }
}

export default function MyBookingsScreen() {
  const {
    bookings,
    loading,
    error,
    refreshing,
    refresh,
  } = useBookings();

  const {
    sessions,
    loading: sessionsLoading,
    error: sessionsError,
    refreshing: sessionsRefreshing,
    refresh: refreshSessions,
  } = useSessions();

  const cancelMutation = useCancelBooking();
  const checkInMutation = useCheckInBooking();

  const [checkingInId, setCheckingInId] =
    useState<number | null>(null);

  const [remindingId, setRemindingId] =
    useState<number | null>(null);

  const isBusy =
    cancelMutation.isPending ||
    checkInMutation.isPending ||
    checkingInId !== null ||
    remindingId !== null;

  const handleRefresh = () => {
    void refresh();
    void refreshSessions();
  };

  const handleCheckIn = async (booking: Booking) => {
    if (isBusy || booking.checked_in) {
      return;
    }

    const session = sessions.find(
      (item) => item.id === booking.session_id
    );

    if (!session) {
      Alert.alert(
        'Check-in Unavailable',
        'Tutoring session information is unavailable.'
      );

      return;
    }

    setCheckingInId(booking.id);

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

      await checkInMutation.mutateAsync(
        booking.id
      );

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
      setCheckingInId(null);
    }
  };

  const createReminder = async (
    booking: Booking,
    session: TutorSession,
    isTest: boolean
  ) => {
    setRemindingId(booking.id);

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
        await cancelSessionReminder(
          notificationId
        );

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
      setRemindingId(null);
    }
  };

  const handleReminder = (booking: Booking) => {
    if (isBusy || booking.checked_in) {
      return;
    }

    const session = sessions.find(
      (item) => item.id === booking.session_id
    );

    if (!session) {
      Alert.alert(
        'Reminder Unavailable',
        'Tutoring session information is unavailable.'
      );

      return;
    }

    Alert.alert(
      'Set Reminder',
      `Choose a reminder for ${session.subject}. Setting a new reminder replaces the previous one.`,
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Test (10 seconds)',
          onPress: () => {
            void createReminder(
              booking,
              session,
              true
            );
          },
        },
        {
          text: 'Before Session',
          onPress: () => {
            void createReminder(
              booking,
              session,
              false
            );
          },
        },
      ]
    );
  };

  const handleCancel = (booking: Booking) => {
    if (isBusy) {
      return;
    }

    const session = sessions.find(
      (item) => item.id === booking.session_id
    );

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
              await cancelMutation.mutateAsync(
                booking.id
              );

              try {
                await removeBookingReminder(
                  booking
                );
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

  if (loading || sessionsLoading) {
    return (
      <StatusView
        status="loading"
        title="Loading your bookings..."
      />
    );
  }

  if (error || sessionsError) {
    return (
      <StatusView
        status="error"
        title="Unable to load bookings"
        message={
          error?.message ??
          sessionsError?.message
        }
        onRetry={handleRefresh}
      />
    );
  }

  const renderBooking = ({
    item,
  }: {
    item: Booking;
  }) => {
    const session = sessions.find(
      (entry) => entry.id === item.session_id
    );

    const isCancelling =
      cancelMutation.isPending &&
      cancelMutation.variables === item.id;

    const isCheckingIn =
      checkingInId === item.id;

    const isReminding =
      remindingId === item.id;

    return (
      <View style={styles.bookingCard}>
        <View style={styles.cardHeader}>
          <View
            style={[
              styles.sessionIcon,
              {
                backgroundColor:
                  session?.color ?? colors.primaryDark,
              },
            ]}
          >
            <Ionicons
              name="book-outline"
              size={24}
             color={colors.white}
            />
          </View>

          <View style={styles.sessionInfo}>
            <Text style={styles.subject}>
              {session?.subject ?? 'Tutoring Session'}
            </Text>

            <Text style={styles.category}>
              {session?.category ?? 'Session'}
            </Text>
          </View>

          <View
            style={[
              styles.badge,
              item.checked_in &&
                styles.checkedInBadge,
            ]}
          >
            <Text style={styles.badgeText}>
              {item.checked_in
                ? 'Checked In'
                : 'Booked'}
            </Text>
          </View>
        </View>

        <View style={styles.divider} />

        <View style={styles.infoRow}>
          <Ionicons
            name="person-outline"
            size={19}
           color={colors.textSecondary}
          />

          <Text style={styles.infoText}>
            {session?.tutor ?? 'Tutor unavailable'}
          </Text>
        </View>

        <View style={styles.infoRow}>
          <Ionicons
            name="time-outline"
            size={19}
            color={colors.textSecondary}
          />

          <Text style={styles.infoText}>
            {session
              ? `${session.day} | ${session.start_time} - ${session.end_time}`
              : 'Schedule unavailable'}
          </Text>
        </View>

        <View style={styles.infoRow}>
          <Ionicons
            name="location-outline"
            size={19}
           color={colors.textSecondary}
          />

          <Text style={styles.infoText}>
            {session?.room ?? 'Room unavailable'}
          </Text>
        </View>

        <View style={styles.infoRow}>
          <Ionicons
            name="card-outline"
            size={19}
           color={colors.textSecondary}
          />

          <Text style={styles.infoText}>
            Student ID: {item.student_id}
          </Text>
        </View>

        <View style={styles.topicContainer}>
          <Text style={styles.topicLabel}>
            Tutoring Topic
          </Text>

          <Text style={styles.topicText}>
            {item.topic}
          </Text>
        </View>

        {item.checked_in ? (
          <View style={styles.checkedInContainer}>
            <Ionicons
              name="checkmark-circle"
              size={22}
             color={colors.success}
            />

            <Text style={styles.checkedInText}>
              Successfully Checked In
            </Text>
          </View>
        ) : (
          <>
            <Pressable
              style={({ pressed }) => [
                styles.checkInButton,
                (pressed || isBusy || !session) &&
                  styles.disabledButton,
              ]}
              onPress={() => handleCheckIn(item)}
              disabled={isBusy || !session}
              accessibilityRole="button"
              accessibilityLabel={`Check in for ${
                session?.subject ?? 'session'
              }`}
              accessibilityState={{
                disabled: isBusy || !session,
                busy: isCheckingIn,
              }}
            >
              {isCheckingIn ? (
                <ActivityIndicator
                  size="small"
                  color={colors.white}
                />
              ) : (
                <Ionicons
                  name="location-outline"
                  size={20}
                 color={colors.white}
                />
              )}

              <Text style={styles.checkInText}>
                {isCheckingIn
                  ? 'Checking location...'
                  : 'Check In'}
              </Text>
            </Pressable>

            <Text style={styles.checkInHint}>
              You must be within 200 meters of the
              tutoring room.
            </Text>

            <Pressable
              style={({ pressed }) => [
                styles.reminderButton,
                (pressed || isBusy || !session) &&
                  styles.disabledButton,
              ]}
              onPress={() => handleReminder(item)}
              disabled={isBusy || !session}
              accessibilityRole="button"
              accessibilityLabel={`Set reminder for ${
                session?.subject ?? 'session'
              }`}
              accessibilityState={{
                disabled: isBusy || !session,
                busy: isReminding,
              }}
            >
              {isReminding ? (
                <ActivityIndicator
                  size="small"
                  color={colors.white}
                />
              ) : (
                <Ionicons
                  name="notifications-outline"
                  size={20}
                  color={colors.white}
                />
              )}

              <Text style={styles.reminderText}>
                {isReminding
                  ? 'Setting reminder...'
                  : 'Remind Me'}
              </Text>
            </Pressable>

            <Text style={styles.reminderHint}>
              Receive a notification before your
              tutoring session.
            </Text>
          </>
        )}

        <Pressable
          style={({ pressed }) => [
            styles.cancelButton,
            (pressed || isBusy) &&
              styles.disabledButton,
          ]}
          onPress={() => handleCancel(item)}
          disabled={isBusy}
          accessibilityRole="button"
          accessibilityLabel={`Cancel booking for ${
            session?.subject ?? 'session'
          }`}
          accessibilityState={{
            disabled: isBusy,
            busy: isCancelling,
          }}
        >
          {isCancelling ? (
            <ActivityIndicator
              size="small"
             color={colors.error}
            />
          ) : (
            <Ionicons
              name="close-circle-outline"
              size={20}
              color={colors.error}
            />
          )}

          <Text style={styles.cancelText}>
            {isCancelling
              ? 'Cancelling...'
              : 'Cancel Booking'}
          </Text>
        </Pressable>
      </View>
    );
  };

  return (
    <FlatList
      style={styles.list}
      contentContainerStyle={[
        styles.listContent,
        bookings.length === 0 &&
          styles.emptyListContent,
      ]}
      data={bookings}
      keyExtractor={(item) => item.id.toString()}
      renderItem={renderBooking}
      refreshing={
        refreshing || sessionsRefreshing
      }
      onRefresh={handleRefresh}
      showsVerticalScrollIndicator={false}
      ListHeaderComponent={
        bookings.length > 0 ? (
          <View style={styles.header}>
            <Text style={styles.headerTitle}>
              My Bookings
            </Text>

            <Text style={styles.headerSubtitle}>
              {bookings.length}{' '}
              {bookings.length === 1
                ? 'booked session'
                : 'booked sessions'}
            </Text>
          </View>
        ) : undefined
      }
      ListEmptyComponent={
        <View style={styles.container}>
          <View style={styles.iconContainer}>
            <Ionicons
              name="calendar-outline"
              size={48}
              color={colors.textSecondary}
            />
          </View>

          <Text style={styles.title}>
            No bookings yet
          </Text>

          <Text style={styles.description}>
            Your booked tutoring sessions will appear here.
          </Text>
        </View>
      }
    />
  );
}

const styles = StyleSheet.create({
  list: {
    flex: 1,
    backgroundColor: colors.background,
  },

  listContent: {
    padding: 16,
    paddingBottom: 32,
  },

  emptyListContent: {
    flexGrow: 1,
  },

  container: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },

  iconContainer: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },

  title: {
    fontSize: 22,
    fontWeight: 'bold',
   color: colors.text,
    marginBottom: 8,
  },

  description: {
    fontSize: 15,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
  },

  header: {
    marginBottom: 20,
  },

  headerTitle: {
    fontSize: 26,
    fontWeight: 'bold',
    color: colors.text,
  },

  headerSubtitle: {
    fontSize: 14,
   color: colors.textSecondary,
    marginTop: 4,
  },

  bookingCard: {
   backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 18,
    marginBottom: 16,
  },

  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },

  sessionIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },

  sessionInfo: {
    flex: 1,
  },

  subject: {
    fontSize: 18,
    fontWeight: 'bold',
   color: colors.text,
  },

  category: {
    fontSize: 13,
    color: colors.textSecondary,
    marginTop: 4,
  },

  badge: {
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
  },

  checkedInBadge: {
    backgroundColor: '#BBF7D0',
  },

  badgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#166534',
  },

  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: 16,
  },

  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 12,
  },

  infoText: {
    flex: 1,
    fontSize: 14,
    color: colors.textSecondary,
  },

  topicContainer: {
    backgroundColor: colors.background,
    borderRadius: 12,
    padding: 14,
    marginTop: 4,
    marginBottom: 16,
  },

  topicLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textSecondary,
    marginBottom: 6,
  },

  topicText: {
    fontSize: 15,
    color: colors.text,
    lineHeight: 22,
  },

  checkInButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: colors.success,
    borderRadius: 12,
    padding: 13,
  },

  checkInText: {
    fontSize: 14,
    fontWeight: '600',
   color: colors.white,
  },

  checkInHint: {
    fontSize: 12,
   color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 18,
    marginTop: 8,
    marginBottom: 14,
  },

  checkedInContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#DCFCE7',
    borderRadius: 12,
    padding: 13,
    marginBottom: 14,
  },

  checkedInText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#166534',
  },

  reminderButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: colors.primaryDark,
   borderRadius: 12,
    padding: 13,
  },

  reminderText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.white,
  },

  reminderHint: {
    fontSize: 12,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 18,
    marginTop: 8,
    marginBottom: 14,
  },

  cancelButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: '#FECACA',
    backgroundColor: '#FEF2F2',
   borderRadius: 12,
    padding: 13,
  },

  cancelText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.error,
  },

  disabledButton: {
    opacity: 0.6,
  },
});