import { memo } from 'react';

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
        <View
          style={[
            styles.circle,
            { backgroundColor: session.color },
          ]}
        >
          <Text style={styles.initial}>
            {session.subject.charAt(0)}
          </Text>
        </View>

        <View style={styles.content}>
          <View style={styles.titleRow}>
            <Text style={styles.subject}>
              {session.subject}
            </Text>

            {booked && (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>
                  Booked
                </Text>
              </View>
            )}
          </View>

          <Text style={styles.category}>
            {session.category}
          </Text>

          <Text style={styles.schedule}>
            {session.day} · {session.start_time} - {session.end_time}
          </Text>

          {conflict && (
            <View style={styles.conflictBadge}>
              <Text style={styles.conflictText}>
                Conflict
              </Text>
            </View>
          )}

          <Text
            style={styles.description}
            numberOfLines={2}
          >
            {session.description}
          </Text>
        </View>
      </Pressable>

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
            name={favorite ? 'heart' : 'heart-outline'}
            size={24}
            color={favorite ? '#DC2626' : '#94A3B8'}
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
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    gap: 8,

    ...Platform.select({
      ios: {
        shadowColor: '#000000',
        shadowOffset: {
          width: 0,
          height: 2,
        },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: {
        elevation: 3,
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
    opacity: 0.7,
  },

  circle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },

  initial: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: 'bold',
  },

  content: {
    flex: 1,
  },

  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },

  subject: {
    flex: 1,
    fontSize: 17,
    fontWeight: 'bold',
    color: '#0F172A',
  },

  category: {
    fontSize: 13,
    color: '#64748B',
    marginTop: 4,
  },

  schedule: {
    fontSize: 13,
    color: '#64748B',
    marginTop: 4,
  },

  description: {
    fontSize: 14,
    color: '#475569',
    marginTop: 8,
    lineHeight: 20,
  },

  badge: {
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },

  badgeText: {
    color: '#166534',
    fontSize: 11,
    fontWeight: 'bold',
  },

  conflictBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    marginTop: 8,
  },

  conflictText: {
    color: '#92400E',
    fontSize: 11,
    fontWeight: 'bold',
  },

  favoriteButton: {
    padding: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default memo(SessionCard);