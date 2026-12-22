
import { memo } from 'react';
import { colors } from '@/theme/colors';

import {
  View,
  Text,
  Pressable,
  StyleSheet,
  Platform,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import type { TutorSession } from '@/types/tutoring';

type SessionCardProps = {
  session: TutorSession;
  booked: boolean;
  conflict?: boolean;
  favorite?: boolean;
  onToggleFavorite?: () => void;
  onPress: () => void;
};

function SessionCard({
  session,
  booked,
  conflict = false,
  favorite = false,
  onToggleFavorite,
  onPress,
}: SessionCardProps) {
  return (
    <View style={styles.card}>
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        style={({ pressed }) => [
          styles.cardBody,
          pressed && styles.pressed,
        ]}
      >
        {/* Subject Icon */}
        <View style={styles.iconContainer}>
          <Ionicons
            name="book-outline"
            size={23}
            color={colors.white}
          />
        </View>

        {/* Session Information */}
        <View style={styles.content}>
          <View style={styles.titleRow}>
            <Text
              style={styles.subject}
              numberOfLines={2}
            >
              {session.subject}
            </Text>

            {booked && (
              <View style={styles.bookedBadge}>
                <Ionicons
                  name="checkmark-circle"
                  size={12}
                  color="#166534"
                />

                <Text style={styles.bookedText}>
                  Booked
                </Text>
              </View>
            )}
          </View>

          <Text style={styles.category}>
            {session.category}
          </Text>

          {/* Schedule */}
          <View style={styles.scheduleContainer}>
            <Ionicons
              name="calendar-outline"
              size={14}
              color={colors.primary}
            />

            <Text style={styles.schedule}>
              {session.day}
            </Text>
          </View>

          <View style={styles.scheduleContainer}>
            <Ionicons
              name="time-outline"
              size={14}
              color={colors.primary}
            />

            <Text style={styles.schedule}>
              {session.start_time} - {session.end_time}
            </Text>
          </View>

          {/* Conflict Status */}
          {conflict && (
            <View style={styles.conflictBadge}>
              <Ionicons
                name="alert-circle-outline"
                size={13}
                color="#B91C1C"
              />

              <Text style={styles.conflictText}>
                Schedule Conflict
              </Text>
            </View>
          )}

          {/* Description */}
          <Text
            style={styles.description}
            numberOfLines={2}
          >
            {session.description}
          </Text>

          <View style={styles.viewDetails}>
            <Text style={styles.viewDetailsText}>
              View Details
            </Text>

            <Ionicons
              name="arrow-forward"
              size={13}
              color={colors.primary}
            />
          </View>
        </View>
      </Pressable>

      {/* Favorite Button */}
      {onToggleFavorite && (
        <Pressable
          onPress={onToggleFavorite}
          accessibilityRole="button"
          accessibilityLabel={
            favorite
              ? `Remove ${session.subject} from favorites`
              : `Add ${session.subject} to favorites`
          }
          accessibilityState={{
            selected: favorite,
          }}
          hitSlop={8}
          style={({ pressed }) => [
            styles.favoriteButton,
            pressed && styles.pressed,
          ]}
        >
          <Ionicons
            name={
              favorite
                ? 'heart'
                : 'heart-outline'
            }
            size={23}
            color={
              favorite
                ? colors.primary
                : colors.textSecondary
            }
          />
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: colors.surface,
    padding: 15,
    borderRadius: 18,
    marginHorizontal: 20,
    marginBottom: 13,
    gap: 10,
    borderWidth: 1,
    borderColor: colors.border,

    ...Platform.select({
      ios: {
        shadowColor: '#4C0519',
        shadowOffset: {
          width: 0,
          height: 3,
        },
        shadowOpacity: 0.07,
        shadowRadius: 8,
      },
      android: {
        elevation: 2,
      },
      default: {},
    }),
  },

  cardBody: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },

  pressed: {
    opacity: 0.75,
  },

  // Subject Icon
  iconContainer: {
    width: 46,
    height: 46,
    borderRadius: 14,
    backgroundColor: colors.primaryDark,
    justifyContent: 'center',
    alignItems: 'center',
  },

  content: {
    flex: 1,
  },

  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 7,
  },

  subject: {
    flexShrink: 1,
    fontSize: 15,
    fontWeight: '800',
    color: colors.text,
  },

  category: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.primary,
    marginTop: 4,
    marginBottom: 10,
  },

  // Schedule
  scheduleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    marginBottom: 5,
  },

  schedule: {
    fontSize: 11,
    color: colors.textSecondary,
    fontWeight: '500',
  },

  // Booked Badge
  bookedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 20,
  },

  bookedText: {
    color: '#166534',
    fontSize: 10,
    fontWeight: '800',
  },

  // Conflict Badge
  conflictBadge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#FEF2F2',
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 8,
    marginTop: 6,
  },

  conflictText: {
    color: '#B91C1C',
    fontSize: 10,
    fontWeight: '700',
  },

  // Description
  description: {
    fontSize: 11,
    color: colors.textSecondary,
    marginTop: 8,
    lineHeight: 17,
  },

  // View Details
  viewDetails: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 11,
  },

  viewDetailsText: {
    fontSize: 11,
    fontWeight: '800',
    color: colors.primary,
  },

  // Favorite
  favoriteButton: {
    padding: 5,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default memo(SessionCard);
