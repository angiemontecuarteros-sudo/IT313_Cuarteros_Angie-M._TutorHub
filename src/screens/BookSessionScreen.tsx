
import { useState } from 'react';
import { colors } from '@/theme/colors';

import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Keyboard,
  Alert,
  ActivityIndicator,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '@/navigation/types';

import {
  useSession,
  useSessions,
} from '@/hooks/useSessions';

import { useBookings } from '@/hooks/useBookings';
import { useBookSession } from '@/hooks/useBookSession';
import { hasConflict } from '@/utils/hasConflict';

import FormField from '@/components/FormField';
import StatusView from '@/components/StatusView';

type Props = NativeStackScreenProps<
  RootStackParamList,
  'BookSession'
>;

type FormErrors = {
  studentId?: string;
  topic?: string;
};

export default function BookSessionScreen({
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
    sessions,
    loading: sessionsLoading,
    error: sessionsError,
    refresh: refreshSessions,
  } = useSessions();

  const {
    bookings,
    loading: bookingsLoading,
    error: bookingsError,
    refresh: refreshBookings,
  } = useBookings();

  const bookingMutation = useBookSession();

  const [studentId, setStudentId] = useState('');
  const [topic, setTopic] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});

  const bookedSessionIds = new Set(
    bookings.map((booking) => booking.session_id)
  );

  const bookedSessions = sessions.filter(
    (item) => bookedSessionIds.has(item.id)
  );

  const conflictingSession = session
    ? hasConflict(session, bookedSessions)
    : null;

  const handleRefresh = () => {
    void refresh();
    void refreshSessions();
    void refreshBookings();
  };

  const handleSubmit = async () => {
    if (
      bookingMutation.isPending ||
      loading ||
      sessionsLoading ||
      bookingsLoading ||
      error ||
      sessionsError ||
      bookingsError
    ) {
      return;
    }

    const newErrors: FormErrors = {};

    if (!/^\d{10}$/.test(studentId)) {
      newErrors.studentId =
        'Student ID must be exactly 10 digits.';
    }

    if (topic.trim().length < 5) {
      newErrors.topic =
        'Topic must be at least 5 characters.';
    }

    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) {
      return;
    }

    if (!session) {
      return;
    }

    Keyboard.dismiss();

    try {
      await bookingMutation.mutateAsync({
        session_id: session.id,
        student_id: studentId.trim(),
        topic: topic.trim(),
      });

      Alert.alert(
        'Booking Successful',
        `Your booking for ${session.subject} has been confirmed.`,
        [
          {
            text: 'OK',
            onPress: () => navigation.goBack(),
          },
        ],
        { cancelable: false }
      );
    } catch (bookingError) {
      Alert.alert(
        'Booking Failed',
        bookingError instanceof Error
          ? bookingError.message
          : 'Unable to complete your booking. Please try again.'
      );
    }
  };

  if (loading || sessionsLoading || bookingsLoading) {
    return (
      <StatusView
        status="loading"
        title="Loading booking information..."
      />
    );
  }

  if (error || sessionsError || bookingsError) {
    return (
      <View style={styles.container}>
        <StatusView
          status="error"
          title="Unable to load booking information"
          message={
            error?.message ??
            sessionsError?.message ??
            bookingsError?.message
          }
          onRetry={handleRefresh}
        />

        <Pressable
          style={styles.cancelButton}
          accessibilityRole="button"
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.cancelText}>
            Cancel
          </Text>
        </Pressable>
      </View>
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

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={
        Platform.OS === 'ios' ? 'padding' : undefined
      }
    >
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Page Header */}
        <View style={styles.header}>
          <View style={styles.headerIcon}>
            <Ionicons
              name="calendar-outline"
              size={28}
              color={colors.white}
            />
          </View>

          <Text style={styles.title}>
            Book a Session
          </Text>

          <Text style={styles.subtitle}>
            Complete the information below to reserve your tutoring session.
          </Text>
        </View>

        {/* Selected Session */}
        <View style={styles.sessionCard}>
          <View style={styles.cardHeading}>
            <Ionicons
              name="book-outline"
              size={20}
              color={colors.primary}
            />

            <Text style={styles.cardHeadingText}>
              Selected Session
            </Text>
          </View>

          <Text style={styles.subject}>
            {session.subject}
          </Text>

          <View style={styles.sessionDetail}>
            <Ionicons
              name="person-outline"
              size={17}
              color={colors.textSecondary}
            />
            <Text style={styles.description}>
              {session.tutor}
            </Text>
          </View>

          <View style={styles.sessionDetail}>
            <Ionicons
              name="time-outline"
              size={17}
              color={colors.textSecondary}
            />
            <Text style={styles.description}>
              {session.day} | {session.start_time} - {session.end_time}
            </Text>
          </View>

          <View style={styles.sessionDetail}>
            <Ionicons
              name="location-outline"
              size={17}
              color={colors.textSecondary}
            />
            <Text style={styles.description}>
              {session.room}
            </Text>
          </View>
        </View>

        {/* Schedule Conflict */}
        {conflictingSession && (
          <View style={styles.conflictCard}>
            <View style={styles.conflictHeader}>
              <Ionicons
                name="warning-outline"
                size={22}
                color="#92400E"
              />

              <Text style={styles.conflictTitle}>
                Schedule Conflict
              </Text>
            </View>

            <Text style={styles.conflictMessage}>
              This session overlaps with your booking
              for {conflictingSession.subject}.
            </Text>

            <Text style={styles.conflictSchedule}>
              {conflictingSession.day} |{' '}
              {conflictingSession.start_time} -{' '}
              {conflictingSession.end_time}
            </Text>

            <Text style={styles.conflictMessage}>
              You can still continue with your booking.
            </Text>
          </View>
        )}

        {/* Booking Form */}
        <View style={styles.formCard}>
          <View style={styles.cardHeading}>
            <Ionicons
              name="document-text-outline"
              size={20}
              color={colors.primary}
            />

            <Text style={styles.formTitle}>
              Booking Information
            </Text>
          </View>

          <Text style={styles.formSubtitle}>
            Please provide your student details.
          </Text>

          <FormField
            label="Student ID"
            placeholder="Enter your 10-digit student ID"
            value={studentId}
            onChangeText={setStudentId}
            keyboardType="numeric"
            maxLength={10}
            error={errors.studentId}
            accessibilityLabel="Student ID"
          />

          <FormField
            label="Topic"
            placeholder="What topic do you need help with?"
            value={topic}
            onChangeText={setTopic}
            multiline
            error={errors.topic}
            accessibilityLabel="Tutoring topic"
          />

          <Pressable
            style={({ pressed }) => [
              styles.button,
              pressed && styles.pressed,
              bookingMutation.isPending &&
                styles.disabledButton,
            ]}
            onPress={handleSubmit}
            disabled={bookingMutation.isPending}
            accessibilityRole="button"
            accessibilityLabel={
              conflictingSession
                ? 'Book anyway'
                : 'Confirm Booking'
            }
            accessibilityState={{
              disabled: bookingMutation.isPending,
              busy: bookingMutation.isPending,
            }}
          >
            {bookingMutation.isPending ? (
              <View style={styles.loadingRow}>
                <ActivityIndicator
                  size="small"
                  color={colors.white}
                />

                <Text style={styles.buttonText}>
                  Booking...
                </Text>
              </View>
            ) : (
              <View style={styles.buttonContent}>
                <Text style={styles.buttonText}>
                  {conflictingSession
                    ? 'Book anyway'
                    : 'Confirm Booking'}
                </Text>

                <Ionicons
                  name="arrow-forward"
                  size={19}
                  color={colors.white}
                />
              </View>
            )}
          </Pressable>

          <Pressable
            style={[
              styles.cancelButton,
              bookingMutation.isPending &&
                styles.disabledButton,
            ]}
            onPress={() => navigation.goBack()}
            disabled={bookingMutation.isPending}
            accessibilityRole="button"
            accessibilityState={{
              disabled: bookingMutation.isPending,
            }}
          >
            <Text style={styles.cancelText}>
              Cancel
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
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
    flexGrow: 1,
  },

  header: {
    marginBottom: 22,
  },

  headerIcon: {
    width: 58,
    height: 58,
    borderRadius: 18,
    backgroundColor: colors.primaryDark,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },

  title: {
    fontSize: 27,
    fontWeight: '800',
    color: colors.text,
    marginBottom: 7,
  },

  subtitle: {
    fontSize: 14,
    lineHeight: 21,
    color: colors.textSecondary,
  },

  sessionCard: {
    backgroundColor: colors.surface,
    borderRadius: 20,
    padding: 20,
    marginBottom: 18,
    borderWidth: 1,
    borderColor: colors.border,
  },

  cardHeading: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    marginBottom: 16,
  },

  cardHeadingText: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.text,
  },

  subject: {
    fontSize: 21,
    fontWeight: '800',
    color: colors.primaryDark,
    marginBottom: 15,
  },

  sessionDetail: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 11,
  },

  description: {
    flex: 1,
    fontSize: 14,
    color: colors.textSecondary,
    lineHeight: 21,
  },

  conflictCard: {
    backgroundColor: '#FFFBEB',
    borderWidth: 1,
    borderColor: '#FCD34D',
    borderRadius: 16,
    padding: 17,
    marginBottom: 18,
  },

  conflictHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 10,
  },

  conflictTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#92400E',
  },

  conflictMessage: {
    fontSize: 14,
    color: '#92400E',
    lineHeight: 21,
  },

  conflictSchedule: {
    fontSize: 14,
    fontWeight: '700',
    color: '#92400E',
    marginVertical: 10,
  },

  formCard: {
    backgroundColor: colors.surface,
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: colors.border,
  },

  formTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: colors.text,
  },

  formSubtitle: {
    fontSize: 13,
    color: colors.textSecondary,
    marginBottom: 20,
    marginTop: -7,
  },

  button: {
    backgroundColor: colors.primary,
    padding: 17,
    borderRadius: 14,
    alignItems: 'center',
    marginTop: 12,
  },

  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },

  buttonText: {
    color: colors.white,
    fontSize: 15,
    fontWeight: '800',
  },

  pressed: {
    opacity: 0.75,
  },

  disabledButton: {
    opacity: 0.6,
  },

  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },

  cancelButton: {
    padding: 16,
    alignItems: 'center',
    marginTop: 7,
  },

  cancelText: {
    color: colors.textSecondary,
    fontSize: 15,
    fontWeight: '700',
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
