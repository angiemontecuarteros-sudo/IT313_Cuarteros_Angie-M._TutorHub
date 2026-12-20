
import { colors } from '@/theme/colors';

import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Pressable,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import type { RootStackParamList } from '@/navigation/types';

import { useBookings } from '@/hooks/useBookings';
import { useSessions } from '@/hooks/useSessions';

import StatusView from '@/components/StatusView';

import type { Booking } from '@/types/tutoring';

type NavigationProp =
  NativeStackNavigationProp<RootStackParamList>;

export default function MyBookingsScreen() {
  const navigation = useNavigation<NavigationProp>();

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

  const handleRefresh = () => {
    void refresh();
    void refreshSessions();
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

    return (
      <Pressable
        style={({ pressed }) => [
          styles.bookingCard,
          pressed && styles.pressedCard,
        ]}
        onPress={() =>
          navigation.navigate('SessionDetails', {
            sessionId: item.session_id,
          })
        }
        accessibilityRole="button"
        accessibilityLabel={`View booking details for ${
          session?.subject ?? 'tutoring session'
        }`}
      >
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
              item.checked_in && styles.checkedInBadge,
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

        {item.checked_in && (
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
        )}

        <View style={styles.viewDetailsContainer}>
          <Text style={styles.viewDetailsText}>
            View Session Details
          </Text>

          <Ionicons
            name="chevron-forward"
            size={18}
            color={colors.primaryDark}
          />
        </View>
      </Pressable>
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

  pressedCard: {
    opacity: 0.8,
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

  viewDetailsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },

  viewDetailsText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.primaryDark,
  },
});
