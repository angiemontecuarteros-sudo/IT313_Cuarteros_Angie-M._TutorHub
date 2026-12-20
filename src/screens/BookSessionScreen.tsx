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
        <Text style={styles.title}>
          Book a Session
        </Text>

        <View style={styles.sessionCard}>
          <Text style={styles.label}>
            Selected Session
          </Text>

          <Text style={styles.subject}>
            {session.subject}
          </Text>

          <Text style={styles.description}>
            {session.tutor}
          </Text>

          <Text style={styles.description}>
            {session.day} | {session.start_time} - {session.end_time}
          </Text>

          <Text style={styles.description}>
            {session.room}
          </Text>
        </View>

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

        <View style={styles.formCard}>
          <Text style={styles.formTitle}>
            Booking Information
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
              <Text style={styles.buttonText}>
                {conflictingSession
                  ? 'Book anyway'
                  : 'Confirm Booking'}
              </Text>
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
    padding: 16,
    paddingBottom: 32,
    flexGrow: 1,
  },

title: {
  fontSize: 26,
  fontWeight: 'bold',
  color: '#115E59',
  marginBottom: 20,
},

  sessionCard: {
   backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
  },

  label: {
    fontSize: 14,
    color: '#64748B',
    marginBottom: 8,
  },

  subject: {
    fontSize: 22,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 8,
  },

  description: {
    fontSize: 14,
    color: colors.textSecondary,
    lineHeight: 22,
  },

  conflictCard: {
    backgroundColor: '#FFFBEB',
    borderWidth: 1,
    borderColor: '#FCD34D',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },

  conflictHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },

  conflictTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#92400E',
  },

  conflictMessage: {
    fontSize: 14,
    color: '#92400E',
    lineHeight: 21,
  },

  conflictSchedule: {
    fontSize: 14,
    fontWeight: '600',
    color: '#92400E',
    marginVertical: 8,
  },

  formCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
  },

formTitle: {
  fontSize: 20,
  fontWeight: 'bold',
  color: '#115E59',
  marginBottom: 20,
},

  button: {
    backgroundColor: colors.primaryDark,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },

  buttonText: {
   color: colors.white,
    fontSize: 16,
    fontWeight: 'bold',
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
    marginTop: 8,
  },

  cancelText: {
    color: '#64748B',
    fontSize: 15,
    fontWeight: '600',
  },

  statusContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F1F5F9',
    padding: 24,
  },

  errorTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#0F172A',
    textAlign: 'center',
  },

  retryButton: {
    backgroundColor: '#0F172A',
    paddingHorizontal: 28,
    paddingVertical: 12,
    borderRadius: 10,
    marginTop: 20,
  },
});