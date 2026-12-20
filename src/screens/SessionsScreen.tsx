import { colors } from '@/theme/colors';
import { useState, useMemo, useCallback } from 'react';

import type { CompositeScreenProps } from '@react-navigation/native';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import type {
  RootStackParamList,
  BottomTabParamList,
} from '@/navigation/types';

import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  Pressable,
  type ListRenderItem,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import SessionCard from '@/components/SessionCard';
import StatusView from '@/components/StatusView';

import { useSessions } from '@/hooks/useSessions';
import { useBookings } from '@/hooks/useBookings';
import { useAuth } from '@/context/AuthContext';

import { useFilterStore } from '@/store/useFilterStore';
import { useFavoritesStore } from '@/store/useFavoritesStore';

import type {
  Category,
  TutorSession,
} from '@/types/tutoring';

import { filterSessions } from '@/utils/filterSessions';
import { hasConflict } from '@/utils/hasConflict';

type Props = CompositeScreenProps<
  BottomTabScreenProps<BottomTabParamList, 'Sessions'>,
  NativeStackScreenProps<RootStackParamList>
>;

const categories: (Category | 'All')[] = [
  'All',
  'Programming',
  'Math',
  'Science',
  'Languages',
  'Business',
];

const EMPTY_FAVORITES: number[] = [];

const keyExtractor = (item: TutorSession) =>
  item.id.toString();

export default function SessionsScreen({ navigation }: Props) {
  const { session: authSession } = useAuth();

  const userId = authSession?.user.id;

  const [showFavorites, setShowFavorites] = useState(false);

  const {
    sessions,
    loading,
    error,
    refreshing,
    refresh,
  } = useSessions();

  const {
    bookings,
    loading: bookingsLoading,
    error: bookingsError,
    refreshing: bookingsRefreshing,
    refresh: refreshBookings,
  } = useBookings();

  const query = useFilterStore((state) => state.query);

  const category = useFilterStore((state) => state.category);

  const setQuery = useFilterStore((state) => state.setQuery);

  const setCategory = useFilterStore((state) => state.setCategory);

  const clearFilters = useFilterStore(
    (state) => state.clearFilters
  );

  const favoriteIds = useFavoritesStore((state) =>
    userId
      ? state.favorites[userId] ?? EMPTY_FAVORITES
      : EMPTY_FAVORITES
  );

  const toggleFavorite = useFavoritesStore(
    (state) => state.toggleFavorite
  );

  const favoriteSessionIds = useMemo(
    () => new Set(favoriteIds),
    [favoriteIds]
  );

const filteredSessions = useMemo(
  () => {
    const subjectOrder = [
      'Data Structures',
      'Calculus 1',
      'Web Development',
      'General Physics',
      'Technical Writing',
      'Accounting Basics',
      'Discrete Math',
      'Database Systems',
      'Introduction to Python',
    ];

    return filterSessions(sessions, query, category)
      .filter(
        (session) =>
          !showFavorites ||
          favoriteSessionIds.has(session.id)
      )
      .sort((a, b) => {
        const rank = (subject: string) => {
          const index = subjectOrder.indexOf(subject);
          return index === -1 ? subjectOrder.length : index;
        };

        return rank(a.subject) - rank(b.subject);
      });
  },
  [
    sessions,
    query,
    category,
    showFavorites,
    favoriteSessionIds,
  ]
);

  const bookedSessionIds = useMemo(
    () =>
      new Set(
        bookings.map((booking) => booking.session_id)
      ),
    [bookings]
  );

  const bookedSessions = useMemo(
    () =>
      sessions.filter(
        (session) => bookedSessionIds.has(session.id)
      ),
    [sessions, bookedSessionIds]
  );

  const handleRefresh = useCallback(() => {
    void refresh();
    void refreshBookings();
  }, [refresh, refreshBookings]);

  const handleToggleFavorite = useCallback(
    (sessionId: number) => {
      if (!userId) {
        return;
      }

      toggleFavorite(userId, sessionId);
    },
    [userId, toggleFavorite]
  );

  const handleClearFilters = useCallback(() => {
    clearFilters();
    setShowFavorites(false);
  }, [clearFilters]);

  const handleShowFavorites = useCallback(() => {
    setShowFavorites((previous) => !previous);
  }, []);

  const handleOpenSession = useCallback(
    (sessionId: number) => {
      navigation.navigate('SessionDetails', {
        sessionId,
      });
    },
    [navigation]
  );

  const sessionCallbacks = useMemo(() => {
    const callbacks = new Map<
      number,
      {
        onPress: () => void;
        onToggleFavorite: (() => void) | undefined;
      }
    >();

    sessions.forEach((session) => {
      callbacks.set(session.id, {
        onPress: () => handleOpenSession(session.id),

        onToggleFavorite: userId
          ? () => handleToggleFavorite(session.id)
          : undefined,
      });
    });

    return callbacks;
  }, [
    sessions,
    userId,
    handleOpenSession,
    handleToggleFavorite,
  ]);

  const renderSession: ListRenderItem<TutorSession> =
    useCallback(
      ({ item }) => {
        const callbacks = sessionCallbacks.get(item.id);

        if (!callbacks) {
          return null;
        }

        return (
          <SessionCard
            session={item}
            booked={bookedSessionIds.has(item.id)}
            conflict={
              hasConflict(item, bookedSessions) !== null
            }
            favorite={
              favoriteSessionIds.has(item.id)
            }
            onToggleFavorite={
              callbacks.onToggleFavorite
            }
            onPress={callbacks.onPress}
          />
        );
      },
      [
        sessionCallbacks,
        bookedSessionIds,
        bookedSessions,
        favoriteSessionIds,
      ]
    );

  if (loading) {
    return (
      <StatusView
        status="loading"
        title="Loading tutoring sessions..."
      />
    );
  }

  if (error && sessions.length === 0) {
    return (
      <StatusView
        status="error"
        title="Unable to load sessions"
        message="Please check your internet connection and try again."
        retrying={refreshing}
        onRetry={handleRefresh}
      />
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={filteredSessions}
        keyExtractor={keyExtractor}
        keyboardShouldPersistTaps="handled"
        renderItem={renderSession}
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={styles.title}>
              TutorHub
            </Text>

            <Text style={styles.subtitle}>
              Campus Peer Tutoring
            </Text>

            {error && (
              <Text style={styles.refreshError}>
                Unable to refresh sessions. Pull down to try again.
              </Text>
            )}

            {bookingsLoading && (
              <Text style={styles.bookingStatus}>
                Loading your booking status...
              </Text>
            )}

            {bookingsError && (
              <Text style={styles.refreshError}>
                Unable to refresh booking status. Pull down to try again.
              </Text>
            )}

            <TextInput
              style={styles.searchInput}
              placeholder="Search subject or tutor..."
              placeholderTextColor="#94A3B8"
              value={query}
              onChangeText={setQuery}
              autoCorrect={false}
              autoCapitalize="none"
            />

            <View style={styles.chipContainer}>
              {categories.map((item) => (
                <Pressable
                  key={item}
                  onPress={() => setCategory(item)}
                  accessibilityRole="button"
                  accessibilityState={{
                    selected: category === item,
                  }}
                  style={[
                    styles.chip,
                    category === item &&
                      styles.activeChip,
                  ]}
                >
                  <Text
                    style={[
                      styles.chipText,
                      category === item &&
                        styles.activeChipText,
                    ]}
                  >
                    {item}
                  </Text>
                </Pressable>
              ))}

              <Pressable
                onPress={handleShowFavorites}
                accessibilityRole="button"
                accessibilityLabel="Show favorite sessions"
                accessibilityState={{
                  selected: showFavorites,
                }}
                style={[
                  styles.chip,
                  styles.favoriteChip,
                  showFavorites &&
                    styles.activeFavoriteChip,
                ]}
              >
                <Ionicons
                  name={
                    showFavorites
                      ? 'heart'
                      : 'heart-outline'
                  }
                  size={16}
                  color={
                    showFavorites
                      ? '#FFFFFF'
                      : '#DC2626'
                  }
                />

                <Text
                  style={[
                    styles.chipText,
                    showFavorites &&
                      styles.activeChipText,
                  ]}
                >
                  Favorites ({favoriteIds.length})
                </Text>
              </Pressable>
            </View>

            <View style={styles.filterSummary}>
              <Text style={styles.count}>
                {filteredSessions.length}{' '}
                {showFavorites
                  ? 'favorite sessions'
                  : 'sessions available'}
              </Text>

              <Pressable
                onPress={handleClearFilters}
                accessibilityRole="button"
                accessibilityLabel="Clear search and category filters"
                style={styles.clearButton}
              >
                <Text style={styles.clearButtonText}>
                  Clear Filters
                </Text>
              </Pressable>
            </View>
          </View>
        }
        ListEmptyComponent={
          <StatusView
            status="empty"
            title={
              sessions.length === 0
                ? 'No tutoring sessions available.'
                : showFavorites && favoriteIds.length === 0
                  ? 'No favorite sessions yet. Tap a heart to save a session.'
                  : showFavorites
                    ? 'No favorite sessions match your filters.'
                    : 'No sessions match your search.'
            }
          />
        }
        refreshing={
          refreshing || bookingsRefreshing
        }
        onRefresh={handleRefresh}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
      />
    </View>
  );
}

const styles = StyleSheet.create({
container: {
  flex: 1,
  backgroundColor: colors.background,
  paddingTop: 16,
},

  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 24,
  },


  header: {
    marginBottom: 16,
  },

title: {
  fontSize: 28,
  fontWeight: 'bold',
  color: '#0D9488',
},

subtitle: {
  fontSize: 15,
  color: '#115E59',
  marginTop: 4,
},


  searchInput: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: colors.text,
    marginTop: 20,
  },

  chipContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 14,
  },

chip: {
  backgroundColor: colors.surface,
  borderWidth: 1,
  borderColor: colors.border,
  paddingHorizontal: 14,
  paddingVertical: 8,
  borderRadius: 20,
},

activeChip: {
  backgroundColor: colors.primaryDark,
  borderColor: colors.primaryDark,
},
chipText: {
  fontSize: 13,
  color: colors.text,
  fontWeight: '500',
},

  activeChipText: {
    color: '#FFFFFF',
  },

  favoriteChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderColor: '#FECACA',
  },

  activeFavoriteChip: {
    backgroundColor: '#DC2626',
    borderColor: '#DC2626',
  },

  filterSummary: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 20,
    gap: 8,
  },

  count: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
  },

  clearButton: {
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 8,
  },

  clearButtonText: {
    fontSize: 13,
    fontWeight: '600',
   color: colors.primaryDark,
  },

  refreshError: {
    color: '#DC2626',
    fontSize: 13,
    marginTop: 12,
  },

  bookingStatus: {
    color: colors.textSecondary,
    fontSize: 13,
    marginTop: 12,
  },
});