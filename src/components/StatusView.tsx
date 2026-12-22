import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { colors } from '@/theme/colors';

type StatusViewProps = {
  status: 'loading' | 'error' | 'empty';
  title: string;
  message?: string;
  onRetry?: () => void;
  retrying?: boolean;
};

export default function StatusView({
  status,
  title,
  message,
  onRetry,
  retrying = false,
}: StatusViewProps) {
  return (
    <View style={styles.container}>
      {status === 'loading' && (
        <ActivityIndicator size="large" color={colors.primaryDark} />
      )}

      <Text style={styles.title}>{title}</Text>

      {message ? (
        <Text style={styles.message}>{message}</Text>
      ) : null}

      {status === 'error' && onRetry && (
        <Pressable
          style={({ pressed }) => [
            styles.retryButton,
            (pressed || retrying) && styles.disabledButton,
          ]}
          onPress={onRetry}
          disabled={retrying}
          accessibilityRole="button"
          accessibilityLabel="Retry"
        >
          <Text style={styles.retryText}>
            {retrying ? 'Retrying...' : 'Retry'}
          </Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    backgroundColor: colors.background,
  },

  title: {
    fontSize: 18,
    fontWeight: '700',
   color: colors.text,
    textAlign: 'center',
    marginTop: 12,
  },

  message: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 21,
  },

  retryButton: {
    backgroundColor: colors.primaryDark,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
    marginTop: 20,
  },

  retryText: {
    color: colors.white,
    fontSize: 15,
    fontWeight: '600',
  },

  disabledButton: {
    opacity: 0.6,
  },
});