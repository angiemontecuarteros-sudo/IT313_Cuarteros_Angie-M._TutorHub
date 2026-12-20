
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
  Alert,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { AuthStackParamList } from '@/navigation/types';

import { signUp } from '@/services/authApi';

type Props = NativeStackScreenProps<
  AuthStackParamList,
  'Register'
>;

type FormErrors = {
  email?: string;
  password?: string;
  confirmPassword?: string;
};

export default function RegisterScreen({
  navigation,
}: Props) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const [authError, setAuthError] = useState('');

  const handleRegister = async () => {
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

    if (!confirmPassword) {
      newErrors.confirmPassword =
        'Please confirm your password.';
    } else if (password !== confirmPassword) {
      newErrors.confirmPassword =
        'Passwords do not match.';
    }

    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) {
      return;
    }

    Keyboard.dismiss();
    setLoading(true);

    try {
      const data = await signUp(email, password);

      if (!data.session) {
        Alert.alert(
          'Check Your Email',
          'Please check your email for a confirmation link before signing in.',
          [
            {
              text: 'OK',
              onPress: () => navigation.navigate('Login'),
            },
          ],
          { cancelable: false }
        );
      }
    } catch (error) {
      setAuthError(
        error instanceof Error
          ? error.message
          : 'Unable to register. Please try again.'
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
        {/* TutorHub Branding */}
        <View style={styles.header}>
          <View style={styles.logo}>
            <Ionicons
              name="school"
              size={38}
              color={colors.white}
            />
          </View>

          <Text style={styles.appName}>
            TutorHub
          </Text>

          <Text style={styles.subtitle}>
            Learn. Connect. Succeed.
          </Text>
        </View>

        {/* Registration Card */}
        <View style={styles.card}>
          <Text style={styles.title}>
            Join TutorHub
          </Text>

          <Text style={styles.description}>
            Create your student account.
          </Text>

          {/* Authentication Error */}
          {authError ? (
            <View style={styles.errorBox}>
              <Ionicons
                name="alert-circle-outline"
                size={18}
                color={colors.error}
              />

              <Text style={styles.errorText}>
                {authError}
              </Text>
            </View>
          ) : null}

          {/* Email */}
          <Text style={styles.label}>
            Email
          </Text>

          <TextInput
            style={[
              styles.input,
              errors.email && styles.invalidInput,
            ]}
            placeholder="student@example.com"
            placeholderTextColor={colors.textSecondary}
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

          {/* Password */}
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
              placeholderTextColor={colors.textSecondary}
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPassword}
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="new-password"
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
                  ? 'Hide passwords'
                  : 'Show passwords'
              }
            >
              <Ionicons
                name={
                  showPassword
                    ? 'eye-off-outline'
                    : 'eye-outline'
                }
                size={20}
                color={colors.textSecondary}
              />
            </Pressable>
          </View>

          {errors.password ? (
            <Text style={styles.fieldError}>
              {errors.password}
            </Text>
          ) : null}

          {/* Confirm Password */}
          <Text style={styles.label}>
            Confirm Password
          </Text>

          <TextInput
            style={[
              styles.input,
              errors.confirmPassword &&
                styles.invalidInput,
            ]}
            placeholder="Re-enter your password"
            placeholderTextColor={colors.textSecondary}
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            secureTextEntry={!showPassword}
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="new-password"
            editable={!loading}
            accessibilityLabel="Confirm password"
          />

          {errors.confirmPassword ? (
            <Text style={styles.fieldError}>
              {errors.confirmPassword}
            </Text>
          ) : null}

          {/* Create Account */}
          <Pressable
            style={({ pressed }) => [
              styles.button,
              (pressed || loading) &&
                styles.disabledButton,
            ]}
            onPress={handleRegister}
            disabled={loading}
            accessibilityRole="button"
          >
            {loading ? (
              <ActivityIndicator
                size="small"
                color={colors.white}
              />
            ) : (
              <Text style={styles.buttonText}>
                Create Account
              </Text>
            )}
          </Pressable>

          {/* Login Navigation */}
          <View style={styles.loginContainer}>
            <Text style={styles.loginText}>
              Already registered?
            </Text>

            <Pressable
              onPress={() =>
                navigation.navigate('Login')
              }
              disabled={loading}
              accessibilityRole="button"
            >
              <Text style={styles.loginLink}>
                Sign In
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
    paddingHorizontal: 20,
    paddingVertical: 30,
  },

  // Branding
  header: {
    alignItems: 'center',
    marginBottom: 16,
  },

  logo: {
    width: 64,
    height: 64,
    borderRadius: 18,
    backgroundColor: colors.primaryDark,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },

  appName: {
    fontSize: 28,
    fontWeight: '800',
    color: colors.text,
    letterSpacing: 0.5,
  },

  subtitle: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 3,
    letterSpacing: 1,
  },

  // Registration Card
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 20,
    padding: 16,
  },

  title: {
    fontSize: 22,
    fontWeight: '800',
    color: colors.text,
  },

  description: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 5,
    marginBottom: 4,
  },

  // Form Fields
  label: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.text,
    marginTop: 13,
    marginBottom: 7,
  },

  input: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: 13,
    paddingVertical: 11,
    fontSize: 13,
    color: colors.text,
  },

  passwordContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
  },

  passwordInput: {
    flex: 1,
    paddingHorizontal: 13,
    paddingVertical: 11,
    fontSize: 13,
    color: colors.text,
  },

  eyeButton: {
    padding: 11,
  },

  invalidInput: {
    borderColor: colors.error,
  },

  fieldError: {
    fontSize: 11,
    color: colors.error,
    marginTop: 5,
  },

  // Authentication Error
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FEF2F2',
    borderRadius: 10,
    padding: 11,
    marginTop: 12,
  },

  errorText: {
    flex: 1,
    color: colors.error,
    fontSize: 12,
    lineHeight: 18,
  },

  // Create Account Button
  button: {
    backgroundColor: colors.primary,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 22,
    minHeight: 48,
  },

  buttonText: {
    color: colors.white,
    fontSize: 14,
    fontWeight: '800',
  },

  disabledButton: {
    opacity: 0.6,
  },

  // Login Link
  loginContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 5,
    marginTop: 18,
    marginBottom: 2,
  },

  loginText: {
    fontSize: 12,
    color: colors.textSecondary,
  },

  loginLink: {
    fontSize: 12,
    fontWeight: '800',
    color: colors.primaryDark,
  },
});
