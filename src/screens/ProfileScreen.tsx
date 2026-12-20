import { useState } from 'react';
import { colors } from '@/theme/colors';

import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Alert,
  ActivityIndicator,
  Image,
  ScrollView,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import { useAuth } from '@/context/AuthContext';
import { signOut } from '@/services/authApi';

import {
  pickProfilePhoto,
  takeProfilePhoto,
  saveProfilePhoto,
} from '@/services/device';

import { useProfileStore } from '@/store/useProfileStore';

export default function ProfileScreen() {
  const { session } = useAuth();

  const userId = session?.user.id;

  const [loggingOut, setLoggingOut] = useState(false);
  const [updatingPhoto, setUpdatingPhoto] = useState(false);

  const photoUri = useProfileStore((state) =>
    userId ? state.photos[userId] : undefined
  );

  const setPhoto = useProfileStore(
    (state) => state.setPhoto
  );

  const removePhoto = useProfileStore(
    (state) => state.removePhoto
  );

  const isBusy = loggingOut || updatingPhoto;

  const handlePhoto = async (
    source: 'gallery' | 'camera'
  ) => {
    if (!userId || isBusy) {
      return;
    }

    setUpdatingPhoto(true);

    try {
      const uri =
        source === 'gallery'
          ? await pickProfilePhoto()
          : await takeProfilePhoto();

      if (!uri) {
        return;
      }

      const savedUri = saveProfilePhoto(uri, userId);

      setPhoto(userId, savedUri);
    } catch (error) {
      Alert.alert(
        'Photo Update Failed',
        error instanceof Error
          ? error.message
          : 'Unable to update your profile photo.'
      );
    } finally {
      setUpdatingPhoto(false);
    }
  };

  const handleRemovePhoto = () => {
    if (!userId || isBusy) {
      return;
    }

    Alert.alert(
      'Remove Photo',
      'Are you sure you want to remove your profile photo?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: () => removePhoto(userId),
        },
      ]
    );
  };

  const handleLogout = () => {
    if (isBusy) {
      return;
    }

    Alert.alert(
      'Log out',
      'Are you sure you want to log out?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Log out',
          style: 'destructive',
          onPress: async () => {
            setLoggingOut(true);

            try {
              await signOut();
            } catch (error) {
              Alert.alert(
                'Logout Failed',
                error instanceof Error
                  ? error.message
                  : 'Unable to log out. Please try again.'
              );
            } finally {
              setLoggingOut(false);
            }
          },
        },
      ]
    );
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.card}>
        <View style={styles.avatar}>
          {photoUri ? (
            <Image
              source={{ uri: photoUri }}
              style={styles.avatarImage}
              accessibilityLabel="Student profile photo"
            />
          ) : (
            <Ionicons
              name="person"
              size={48}
             color={colors.white}
            />
          )}
        </View>

        <Text style={styles.name}>
          Student
        </Text>

        <Text style={styles.subtitle}>
          TutorHub Student Account
        </Text>

        <View style={styles.photoActions}>
          <Pressable
            style={({ pressed }) => [
              styles.photoButton,
              (pressed || isBusy) &&
                styles.disabledButton,
            ]}
            onPress={() => handlePhoto('gallery')}
            disabled={isBusy}
            accessibilityRole="button"
            accessibilityLabel="Choose profile photo from gallery"
          >
            <Ionicons
              name="image-outline"
              size={20}
              color={colors.primaryDark}
            />

            <Text style={styles.photoButtonText}>
              Choose Photo
            </Text>
          </Pressable>

          <Pressable
            style={({ pressed }) => [
              styles.photoButton,
              (pressed || isBusy) &&
                styles.disabledButton,
            ]}
            onPress={() => handlePhoto('camera')}
            disabled={isBusy}
            accessibilityRole="button"
            accessibilityLabel="Take profile photo using camera"
          >
            <Ionicons
              name="camera-outline"
              size={20}
              color={colors.primaryDark}
            />

            <Text style={styles.photoButtonText}>
              Take Photo
            </Text>
          </Pressable>
        </View>

        {updatingPhoto && (
          <View style={styles.photoLoading}>
            <ActivityIndicator
              size="small"
              color="#0F172A"
            />

            <Text style={styles.loadingText}>
              Updating photo...
            </Text>
          </View>
        )}

        {photoUri && (
          <Pressable
            style={({ pressed }) => [
              styles.removePhotoButton,
              (pressed || isBusy) &&
                styles.disabledButton,
            ]}
            onPress={handleRemovePhoto}
            disabled={isBusy}
            accessibilityRole="button"
            accessibilityLabel="Remove profile photo"
          >
            <Ionicons
              name="trash-outline"
              size={18}
              color={colors.error}
            />

            <Text style={styles.removePhotoText}>
              Remove Photo
            </Text>
          </Pressable>
        )}

        <View style={styles.divider} />

        <View style={styles.infoRow}>
          <Ionicons
            name="school-outline"
            size={24}
            color={colors.textSecondary}
          />

          <View style={styles.info}>
            <Text style={styles.label}>Role</Text>
            <Text style={styles.value}>Student</Text>
          </View>
        </View>

        <View style={styles.infoRow}>
          <Ionicons
            name="mail-outline"
            size={24}
            color={colors.textSecondary}
          />

          <View style={styles.info}>
            <Text style={styles.label}>Email</Text>

            <Text style={styles.value}>
              {session?.user.email ?? 'Not signed in'}
            </Text>
          </View>
        </View>

        <Pressable
          style={({ pressed }) => [
            styles.logoutButton,
            (pressed || isBusy) &&
              styles.disabledButton,
          ]}
          onPress={handleLogout}
          disabled={isBusy}
          accessibilityRole="button"
          accessibilityLabel="Log out"
        >
          {loggingOut ? (
            <ActivityIndicator
              size="small"
              color={colors.white}
            />
          ) : (
            <Ionicons
              name="log-out-outline"
              size={22}
              color={colors.white}
            />
          )}

          <Text style={styles.logoutText}>
            {loggingOut ? 'Logging out...' : 'Log out'}
          </Text>
        </Pressable>
      </View>

      <Text style={styles.footer}>
       TutorHub | Learn together. Grow together.
      </Text>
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
   borderRadius: 24,
    padding: 24,
    alignItems: 'center',
  },

  avatar: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: colors.primaryDark,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    overflow: 'hidden',
  },

  avatarImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },

  name: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.text,
  },

  subtitle: {
    fontSize: 14,
    color: colors.textSecondary,
    marginTop: 4,
  },

  photoActions: {
    width: '100%',
    flexDirection: 'row',
    gap: 10,
    marginTop: 20,
  },

  photoButton: {
    flex: 1,
   backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 6,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },

  photoButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.text,
  },

  photoLoading: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 14,
  },

  loadingText: {
    fontSize: 13,
    color: colors.textSecondary,
  },

  removePhotoButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    padding: 10,
    marginTop: 8,
  },

  removePhotoText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.error,
  },

  divider: {
    height: 1,
    backgroundColor: colors.border,
    width: '100%',
    marginVertical: 24,
  },

  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    marginBottom: 20,
    gap: 14,
  },

  info: {
    flex: 1,
  },

  label: {
    fontSize: 13,
    color: '#64748B',
    marginBottom: 4,
  },

  value: {
    fontSize: 16,
    fontWeight: '500',
    color: '#0F172A',
  },

  logoutButton: {
    backgroundColor: colors.error,
    borderRadius: 12,
    padding: 16,
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
    marginTop: 12,
  },

  logoutText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.white,
  },

  disabledButton: {
    opacity: 0.6,
  },

  footer: {
    fontSize: 13,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: 24,
  },
});