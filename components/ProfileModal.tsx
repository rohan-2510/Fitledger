import { useColorScheme } from "@/hooks/use-color-scheme";
import React from 'react';
import { Modal, Platform, Pressable, View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Colors } from '../constants/Colors';
import { ThemeTokens } from '../constants/ThemeTokens';
import { useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { User } from '../context/AuthContext';

interface ProfileModalProps {
  isVisible: boolean;
  onClose: () => void;
  onLogin: () => void;
  onCreateAccount: () => void;
  isLoggedIn: boolean; // Add this prop
  user: User | null; // Add this prop
  onSignOut: () => void; // Add this prop
}

export const ProfileModal: React.FC<ProfileModalProps> = ({
  isVisible,
  onClose,
  onLogin, // Keep for potential external logic
  onCreateAccount, // Keep for potential external logic
  isLoggedIn,
  user,
  onSignOut, // Destructure onSignOut
}) => {
  const router = useRouter();
  const theme = useColorScheme() ?? 'dark';
  const colors = Colors[theme];

  console.log('ProfileModal: isLoggedIn', isLoggedIn, 'user?.profileCompleted', user?.profileCompleted, 'user', user);

  const handleLoginPress = () => {
    onClose();
    router.push('/login' as never);
    onLogin();
  };

  const handleCreateAccountPress = () => {
    onClose();
    router.push('/register' as never);
    onCreateAccount();
  };

  const handleCompleteProfilePress = () => {
    onClose();
    router.push('/complete-profile' as never);
  };

  const handleViewProfilePress = () => {
    onClose();
    router.push('/profile-details' as never);
  };

  const handleSignOutPress = () => {
    onClose(); // Close modal first
    onSignOut(); // Call the signOut function passed from AuthContext
  };

  const webClickableStyle = Platform.OS === 'web' ? ({ cursor: 'pointer', userSelect: 'none' } as const) : undefined;

  return (
    <Modal
      visible={isVisible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={onClose}
          accessibilityLabel="Close profile options"
        />
        <View style={[styles.modalContent, Platform.OS === 'web' && styles.webModalContent, { backgroundColor: colors.card }]}>
          <View style={[styles.modalHeader, { borderBottomColor: colors.border }]}>
            <Text style={[styles.modalTitle, { color: colors.text }]}>Profile Options</Text>
            <TouchableOpacity
              onPress={onClose}
              style={[styles.closeIcon, { backgroundColor: colors.cardHighlight }, webClickableStyle]}
              accessibilityRole="button"
              accessibilityLabel="Close"
            >
              <MaterialIcons name="close" size={24} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>
          <View style={styles.modalBody}>
            {!isLoggedIn ? (
              // Not logged in: Show Login and Create Account
              <>
                {console.log('ProfileModal: Rendering Not Logged In buttons')}
                <TouchableOpacity onPress={handleLoginPress} style={[styles.modalButton, { backgroundColor: colors.primary }, webClickableStyle]} accessibilityRole="button">
                  <Text style={[styles.modalButtonText, { color: colors.onPrimary }]}>Login</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={handleCreateAccountPress} style={[styles.modalButton, { backgroundColor: colors.primary }, webClickableStyle]} accessibilityRole="button">
                  <Text style={[styles.modalButtonText, { color: colors.onPrimary }]}>Create Account</Text>
                </TouchableOpacity>
              </>
            ) : !user?.profileCompleted ? (
              // Logged in but profile not complete: Show Complete Profile
              <>
                {console.log('ProfileModal: Rendering Complete Profile button')}
                <TouchableOpacity onPress={handleCompleteProfilePress} style={[styles.modalButton, { backgroundColor: colors.primary }, webClickableStyle]} accessibilityRole="button">
                  <Text style={[styles.modalButtonText, { color: colors.onPrimary }]}>Complete Profile</Text>
                </TouchableOpacity>
              </>
            ) : (
              // Logged in and profile complete: Show View Profile
              <>
                {console.log('ProfileModal: Rendering View Profile button')}
                <TouchableOpacity onPress={handleViewProfilePress} style={[styles.modalButton, { backgroundColor: colors.primary }, webClickableStyle]} accessibilityRole="button">
                  <Text style={[styles.modalButtonText, { color: colors.onPrimary }]}>View Profile</Text>
                </TouchableOpacity>
              </>
            )}

            {isLoggedIn && (
              <TouchableOpacity onPress={handleSignOutPress} style={[styles.modalButton, { backgroundColor: colors.error }, webClickableStyle]} accessibilityRole="button">
                <Text style={[styles.modalButtonText, { color: '#FFFFFF' }]}>Sign Out</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
  },
  modalContent: {
    borderTopLeftRadius: ThemeTokens.radius.xl,
    borderTopRightRadius: ThemeTokens.radius.xl,
    padding: ThemeTokens.spacing.lg,
    paddingBottom: 40,
    maxHeight: '80%',
    width: '100%',
  },
  webModalContent: {
    maxWidth: 520,
    alignSelf: 'center',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
    borderBottomWidth: 1,
    paddingBottom: 16,
  },
  modalTitle: {
    fontSize: ThemeTokens.typography.title,
    fontWeight: '700',
  },
  closeIcon: {
    padding: 4,
    borderRadius: 16,
  },
  modalBody: {
    paddingTop: 8,
  },
  modalButton: {
    marginTop: ThemeTokens.spacing.md,
    padding: ThemeTokens.spacing.md,
    borderRadius: ThemeTokens.radius.md,
    alignItems: 'center',
  },
  modalButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
});
