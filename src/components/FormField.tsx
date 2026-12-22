import {
  View,
  Text,
  TextInput,
  StyleSheet,
} from 'react-native';

import type { TextInputProps } from 'react-native';
import { colors } from '@/theme/colors';

type Props = TextInputProps & {
  label: string;
  error?: string;
};

export default function FormField({
  label,
  error,
  style,
  ...inputProps
}: Props) {
  return (
    <View style={styles.container}>
      <Text style={styles.label}>
        {label}
      </Text>

      <TextInput
        {...inputProps}
        placeholderTextColor={colors.textSecondary}
        style={[
          styles.input,
          inputProps.multiline && styles.multiline,
          !!error && styles.inputError,
          style,
        ]}
      />

      {!!error && (
        <Text style={styles.errorText}>
          {error}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 20,
  },

  label: {
    fontSize: 15,
    fontWeight: '600',
   color: colors.text,
    marginBottom: 8,
  },

  input: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
   color: colors.text,
  },

  multiline: {
    minHeight: 110,
    textAlignVertical: 'top',
  },

  inputError: {
    borderColor: colors.error,
  },

  errorText: {
    color: colors.error,
    fontSize: 13,
    marginTop: 6,
  },
});