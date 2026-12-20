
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
          <View>
            {/* Burgundy Hero */}
            <View style={styles.hero}>
              <View style={styles.heroContent}>
                <Text style={styles.heroBrand}>
                  TutorHub
                </Text>

                <Text style={styles.heroTitle}>
                  Find your tutor
                </Text>

                <Text style={styles.heroSubtitle}>
                  Campus peer tutoring
                </Text>
              </View>

              {/* Search Bar */}
              <View style={styles.searchContainer}>
                <Ionicons
                  name="search-outline"
                  size={19}
                  color={colors.textSecondary}
                />

                <TextInput
                  style={styles.searchInput}
                  placeholder="Search subject or tutor"
                  placeholderTextColor={colors.textSecondary}
                  value={query}
                  onChangeText={setQuery}
                  autoCorrect={false}
                  autoCapitalize="none"
                />

                {query.length > 0 && (
                  <Pressable
                    onPress={() => setQuery('')}
                    accessibilityRole="button"
                    accessibilityLabel="Clear search"
                  >
                    <Ionicons
                      name="close-circle"
                      size={19}
                      color={colors.textSecondary}
                    />
                  </Pressable>
                )}
              </View>
            </View>

            {/* Refresh and Booking Messages */}
            <View style={styles.statusMessages}>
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
            </View>

            {/* Categories */}
            <View style={styles.categorySection}>
              <Text style={styles.sectionLabel}>
                Explore Categories
              </Text>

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

                {/* Favorites */}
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
                    size={15}
                    color={
                      showFavorites
                        ? colors.white
                        : colors.primary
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
            </View>

            {/* Available Sessions Header */}
            <View style={styles.filterSummary}>
              <View>
                <Text style={styles.sectionTitle}>
                  {showFavorites
                    ? 'Favorite Sessions'
                    : 'Available Sessions'}
                </Text>

                <Text style={styles.count}>
                  {filteredSessions.length} sessions found
                </Text>
              </View>

              <Pressable
                onPress={handleClearFilters}
                accessibilityRole="button"
                accessibilityLabel="Clear search and category filters"
                style={styles.clearButton}
              >
                <Text style={styles.clearButtonText}>
                  Clear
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
  },

  listContent: {
    paddingBottom: 28,
  },

  // Burgundy Hero Header
  hero: {
    backgroundColor: colors.primaryDark,
    paddingHorizontal: 20,
    paddingTop: 28,
    paddingBottom: 30,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },

  heroContent: {
    marginBottom: 18,
  },

  heroBrand: {
    fontSize: 25,
    fontWeight: '800',
    color: colors.white,
    letterSpacing: 0.4,
  },

  heroTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.white,
    marginTop: 2,
  },

  heroSubtitle: {
    fontSize: 12,
    color: colors.primaryLight,
    marginTop: 5,
    letterSpacing: 0.5,
  },

  // Search
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 14,
    paddingHorizontal: 14,
    minHeight: 48,
    gap: 10,
  },

  searchInput: {
    flex: 1,
    fontSize: 13,
    color: colors.text,
    paddingVertical: 12,
  },

  // Status Messages
  statusMessages: {
    paddingHorizontal: 20,
  },

  refreshError: {
    color: colors.error,
    fontSize: 12,
    marginTop: 12,
  },

  bookingStatus: {
    color: colors.textSecondary,
    fontSize: 12,
    marginTop: 12,
  },

  // Categories
  categorySection: {
    paddingHorizontal: 20,
    marginTop: 22,
  },

  sectionLabel: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.text,
    marginBottom: 12,
  },

  chipContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 9,
  },

  chip: {
    backgroundColor: colors.primaryLight,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.primaryLight,
  },

  activeChip: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },

  chipText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.primaryDark,
  },

  activeChipText: {
    color: colors.white,
  },

  favoriteChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.surface,
    borderColor: colors.border,
  },

  activeFavoriteChip: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },

  // Available Sessions
  filterSummary: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginTop: 25,
    marginBottom: 14,
  },

  sectionTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: colors.text,
  },

  count: {
    fontSize: 11,
    color: colors.textSecondary,
    marginTop: 4,
  },

  clearButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: colors.primaryLight,
  },

  clearButtonText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.primaryDark,
  },
});
