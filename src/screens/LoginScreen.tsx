import { colors } from '@/theme/colors';
import { useState } from 'react';

import {
  View,
  Text,
  StyleSheet,
  TextInput,
  Pressable,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Keyboard,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { AuthStackParamList } from '@/navigation/types';

import { signIn } from '@/services/authApi';

type Props = NativeStackScreenProps<
  AuthStackParamList,
  'Login'
>;

type FormErrors = {
  email?: string;
  password?: string;
};

export default function LoginScreen({
  navigation,
}: Props) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const [authError, setAuthError] = useState('');

  const handleLogin = async () => {
    if (loading) {
      return;
    }

    const newErrors: FormErrors = {};

    setAuthError('');

    if (!email.trim()) {
      newErrors.email = 'Email is required.';
    } else if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
    ) {
      newErrors.email = 'Enter a valid email address.';
    }

    if (!password) {
      newErrors.password = 'Password is required.';
    } else if (password.length < 6) {
      newErrors.password =
        'Password must be at least 6 characters.';
    }

    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) {
      return;
    }

    Keyboard.dismiss();
    setLoading(true);

    try {
      await signIn(email, password);
    } catch (error) {
      setAuthError(
        error instanceof Error
          ? error.message
          : 'Unable to sign in. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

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
        <View style={styles.header}>
          <View style={styles.logo}>
            <Ionicons
              name="school"
              size={36}
              color="#FFFFFF"
            />
          </View>

          <Text style={styles.appName}>
            TutorHub
          </Text>

          <Text style={styles.subtitle}>
            Campus Peer Tutoring
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.title}>
            Welcome Back
          </Text>

          <Text style={styles.description}>
            Sign in to your student account.
          </Text>

          {authError ? (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>
                {authError}
              </Text>
            </View>
          ) : null}

          <Text style={styles.label}>
            Email
          </Text>

          <TextInput
            style={[
              styles.input,
              errors.email && styles.invalidInput,
            ]}
            placeholder="Enter your email"
            placeholderTextColor="#94A3B8"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="email"
            editable={!loading}
            accessibilityLabel="Email address"
          />

          {errors.email ? (
            <Text style={styles.fieldError}>
              {errors.email}
            </Text>
          ) : null}

          <Text style={styles.label}>
            Password
          </Text>

          <View
            style={[
              styles.passwordContainer,
              errors.password && styles.invalidInput,
            ]}
          >
            <TextInput
              style={styles.passwordInput}
              placeholder="Enter your password"
              placeholderTextColor="#94A3B8"
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPassword}
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="current-password"
              editable={!loading}
              accessibilityLabel="Password"
            />

            <Pressable
              style={styles.eyeButton}
              onPress={() =>
                setShowPassword(!showPassword)
              }
              accessibilityRole="button"
              accessibilityLabel={
                showPassword
                  ? 'Hide password'
                  : 'Show password'
              }
            >
              <Ionicons
                name={
                  showPassword
                    ? 'eye-off-outline'
                    : 'eye-outline'
                }
                size={22}
                color={colors.textSecondary}
              />
            </Pressable>
          </View>

          {errors.password ? (
            <Text style={styles.fieldError}>
              {errors.password}
            </Text>
          ) : null}

          <Pressable
            style={({ pressed }) => [
              styles.button,
              (pressed || loading) &&
                styles.disabledButton,
            ]}
            onPress={handleLogin}
            disabled={loading}
            accessibilityRole="button"
          >
            {loading ? (
              <ActivityIndicator
                size="small"
                color="#FFFFFF"
              />
            ) : (
              <Text style={styles.buttonText}>
                Sign In
              </Text>
            )}
          </Pressable>

          <View style={styles.registerContainer}>
            <Text style={styles.registerText}>
              Don't have an account?
            </Text>

            <Pressable
              onPress={() =>
                navigation.navigate('Register')
              }
              disabled={loading}
              accessibilityRole="button"
            >
              <Text style={styles.registerLink}>
                Register
              </Text>
            </Pressable>
          </View>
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
    flexGrow: 1,
    justifyContent: 'center',
    padding: 24,
    paddingBottom: 40,
  },

  header: {
    alignItems: 'center',
    marginBottom: 32,
  },

  logo: {
    width: 72,
    height: 72,
    borderRadius: 24,
    backgroundColor: colors.primaryDark,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },

  appName: {
    fontSize: 32,
    fontWeight: 'bold',
    color: colors.text,
  },

  subtitle: {
    fontSize: 15,
   color: colors.textSecondary,
    marginTop: 4,
  },

  card: {
    backgroundColor: colors.surface,
    borderRadius: 24,
    padding: 24,
  },

  title: {
    fontSize: 24,
    fontWeight: 'bold',
   color: colors.text,
  },

  description: {
    fontSize: 14,
    color: colors.textSecondary,
    marginTop: 6,
    marginBottom: 12,
  },

  label: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
    marginTop: 16,
    marginBottom: 8,
  },

  input: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 13,
    fontSize: 15,
    color: colors.text,
  },

  passwordContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
   borderColor: colors.border,
    borderRadius: 10,
  },

passwordInput: {
  flex: 1,
  paddingHorizontal: 14,
  paddingVertical: 13,
  fontSize: 15,
  color: colors.text,
},

  eyeButton: {
    padding: 12,
  },

  invalidInput: {
    borderColor: '#DC2626',
  },

  fieldError: {
    fontSize: 12,
    color: '#DC2626',
    marginTop: 6,
  },

  errorBox: {
    backgroundColor: '#FEF2F2',
    borderRadius: 8,
    padding: 12,
    marginTop: 12,
  },

  errorText: {
    color: '#DC2626',
    fontSize: 13,
    lineHeight: 20,
  },

  button: {
    backgroundColor: colors.primaryDark,
    borderRadius: 10,
    padding: 16,
    alignItems: 'center',
    marginTop: 24,
  },

  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },

  disabledButton: {
    opacity: 0.6,
  },

  registerContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 24,
  },

  registerText: {
    fontSize: 13,
    color: colors.textSecondary,
  },

  registerLink: {
    fontSize: 13,
    fontWeight: 'bold',
    color: colors.primaryDark,
  },
});