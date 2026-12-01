import { useColorScheme } from "@/hooks/use-color-scheme";
import { useResponsive } from "@/hooks/use-responsive";
import { useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Button } from '../components/Button';
import { ResponsiveContainer } from '../components/ResponsiveContainer';
import { Colors } from '../constants/Colors';
import { ThemeTokens } from '../constants/ThemeTokens';
import { useAuth } from '../context/AuthContext';

export default function RegisterScreen() {
  const router = useRouter();
  const { signUp } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const theme = useColorScheme() ?? 'dark';
  const colors = Colors[theme];
  const styles = useMemo(() => getStyles(colors), [colors]);
  const { isWide } = useResponsive();
  const webClickable = Platform.OS === 'web' ? ({ cursor: 'pointer', userSelect: 'none' } as const) : undefined;

  const handleRegister = async () => {
    if (!name || !email || !password || !confirmPassword) {
      setError('Please fill in all fields.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    if (password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }

    setError('');
    setLoading(true);

    try {
      const result = await signUp(email, password, name);
      if (result.success) {
        router.replace('/(tabs)');
      } else {
        setError(result.error || 'Registration failed. Please try again.');
      }
    } catch (err: any) {
      setError(err.message || 'An unexpected error occurred.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <ResponsiveContainer maxWidth={460}>
        <View style={isWide ? styles.webCard : undefined}>
          <Text style={styles.title}>Create Account</Text>
          <Text style={styles.subtitle}>Start tracking your fitness and finance goals</Text>

          <Text style={styles.label}>Full Name</Text>
          <TextInput
            style={styles.input}
            placeholder="John Doe"
            placeholderTextColor={colors.placeholder}
            value={name}
            onChangeText={setName}
          />

          <Text style={styles.label}>Email</Text>
          <TextInput
            style={styles.input}
            placeholder="you@example.com"
            placeholderTextColor={colors.placeholder}
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
          />

          <Text style={styles.label}>Password</Text>
          <TextInput
            style={styles.input}
            placeholder="Create a password"
            placeholderTextColor={colors.placeholder}
            secureTextEntry
            value={password}
            onChangeText={setPassword}
          />

          <Text style={styles.label}>Confirm Password</Text>
          <TextInput
            style={styles.input}
            placeholder="Re-enter password"
            placeholderTextColor={colors.placeholder}
            secureTextEntry
            value={confirmPassword}
            onChangeText={setConfirmPassword}
          />

          {error ? <Text style={styles.error}>{error}</Text> : null}

          <Button
            title={loading ? 'Creating account...' : 'Register'}
            onPress={handleRegister}
            disabled={loading}
            style={styles.primaryButton}
          />

          <TouchableOpacity style={[styles.secondaryAction, webClickable]} onPress={() => router.replace('/login')}>
            <Text style={styles.secondaryText}>Already have an account? <Text style={styles.linkText}>Login</Text></Text>
          </TouchableOpacity>

          <TouchableOpacity style={webClickable} onPress={() => router.replace('/(tabs)')}>
            <Text style={[styles.secondaryText, { marginTop: 24, textAlign: 'center' }]}>Skip for now</Text>
          </TouchableOpacity>
        </View>
      </ResponsiveContainer>
    </ScrollView>
  );
}

const getStyles = (colors: any) => StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: ThemeTokens.spacing.xl,
    justifyContent: 'center',
    backgroundColor: colors.background,
  },
  webCard: {
    backgroundColor: colors.card,
    borderRadius: ThemeTokens.radius.xl,
    padding: ThemeTokens.spacing.xl,
    borderWidth: 1,
    borderColor: colors.border,
    ...ThemeTokens.shadow.card,
  },
  title: {
    ...ThemeTokens.textStyles.screenTitle,
    color: colors.primary,
    marginBottom: ThemeTokens.spacing.xs,
  },
  subtitle: {
    ...ThemeTokens.textStyles.secondary,
    color: colors.textSecondary,
    marginBottom: ThemeTokens.spacing.xl,
  },
  label: {
    ...ThemeTokens.textStyles.label,
    color: colors.textSecondary,
    marginBottom: ThemeTokens.spacing.xs,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: ThemeTokens.radius.md,
    paddingHorizontal: ThemeTokens.spacing.md,
    minHeight: ThemeTokens.dimensions.inputHeight,
    marginBottom: ThemeTokens.spacing.md,
    backgroundColor: colors.cardHighlight,
    color: colors.text,
    fontSize: 15,
  },
  error: {
    marginBottom: ThemeTokens.spacing.md,
    color: colors.error,
  },
  primaryButton: {
    marginTop: ThemeTokens.spacing.sm,
  },
  secondaryAction: {
    marginTop: ThemeTokens.spacing.md,
    alignItems: 'center',
  },
  secondaryText: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  linkText: {
    fontWeight: '600',
    color: colors.primary,
  },
});
