import { useLayoutEffect } from 'react';
import { colors } from '@/theme/colors';

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
} from 'react-native';

import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import type { RootStackParamList } from '@/navigation/types';
import { useSession } from '@/hooks/useSessions';
import StatusView from '@/components/StatusView';

type Props = NativeStackScreenProps<
  RootStackParamList,
  'SessionDetails'
>;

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

  useLayoutEffect(() => {
    navigation.setOptions({
      title: session?.subject ?? 'Session Details',
    });
  }, [navigation, session]);

  if (loading) {
    return (
      <StatusView
        status="loading"
        title="Loading session details..."
      />
    );
  }

  if (error) {
    return (
      <StatusView
        status="error"
        title="Unable to load session"
        message={error.message}
        onRetry={() => {
          void refresh();
        }}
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

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
    >
      <View style={styles.card}>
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

        <View style={styles.divider} />

        <Text style={styles.label}>Tutor</Text>
        <Text style={styles.value}>
          {session.tutor}
        </Text>

        <Text style={styles.label}>Schedule</Text>
        <Text style={styles.value}>
          {session.day} | {session.start_time} - {session.end_time}
        </Text>

        <Text style={styles.label}>Location</Text>
        <Text style={styles.value}>
          {session.room}
        </Text>

        <Text style={styles.label}>Available Seats</Text>
        <Text style={styles.seats}>
          {session.seats} seats available
        </Text>

        <View style={styles.divider} />

        <Text style={styles.label}>
          About this session
        </Text>

        <Text style={styles.description}>
          {session.description}
        </Text>
      </View>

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
      >
        <Text style={styles.buttonText}>
          Book Session
        </Text>
      </Pressable>
    </ScrollView>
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
  },

  card: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 20,
  },

  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },

  avatarText: {
    color: colors.white,
    fontSize: 28,
    fontWeight: 'bold',
  },

  title: {
    fontSize: 26,
    fontWeight: 'bold',
   color: colors.text,
  },

  category: {
    fontSize: 15,
    color: colors.textSecondary,
    marginTop: 4,
  },

  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: 20,
  },

  label: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textSecondary,
    marginBottom: 5,
  },

  value: {
    fontSize: 16,
    color: colors.text,
    marginBottom: 18,
  },

  seats: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.success,
  },

  description: {
    fontSize: 15,
    lineHeight: 23,
   color: colors.textSecondary,
  },

  button: {
    backgroundColor: colors.primaryDark,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginTop: 20,
  },

  buttonText: {
   color: colors.white,
    fontSize: 16,
    fontWeight: 'bold',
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