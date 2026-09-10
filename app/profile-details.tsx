import { useColorScheme } from "@/hooks/use-color-scheme";
import { MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect, useMemo } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { ProfileImageDisplay } from '../components/ProfileImageDisplay';
import { Colors } from '../constants/Colors';
import { ThemeTokens } from '../constants/ThemeTokens';
import { useAuth } from '../context/AuthContext';

export default function ProfileDetailsScreen() {
  const router = useRouter();
  const { user, profile, isLoggedIn, signOut } = useAuth();
  
  const theme = useColorScheme() ?? 'dark';
  const colors = Colors[theme];
  const styles = useMemo(() => getStyles(colors), [colors]);

  const getBmiColor = (category: string): string => {
    switch (category) {
      case 'Underweight': return '#3B82F6';
      case 'Normal': return colors.success;
      case 'Overweight': return colors.warning;
      case 'Obese': return colors.error;
      default: return colors.textSecondary;
    }
  };

  useEffect(() => {
    if (!isLoggedIn) {
      router.replace('/login');
    }
  }, [isLoggedIn, router]);

  const handleLogout = () => {
    signOut();
    router.replace('/(tabs)');
  };

  const handleEditProfile = () => {
    router.push('/complete-profile');
  };

  const macros = user?.macros;

  const renderDataRow = (label: string, value: string | number, icon: keyof typeof MaterialIcons.glyphMap) => (
    <View style={styles.dataRow}>
      <View style={styles.dataRowLeft}>
        <View style={styles.iconBox}>
          <MaterialIcons name={icon} size={18} color={colors.primary} />
        </View>
        <Text style={styles.dataLabel}>{label}</Text>
      </View>
      <Text style={styles.dataValue}>{value}</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.contentContainer} showsVerticalScrollIndicator={false}>
        
        {/* Header Profile Section */}
        <Animated.View entering={FadeInDown.duration(400).springify()} style={styles.profileHeader}>
          <View style={styles.profileImageWrap}>
            <ProfileImageDisplay size={100} profileImageUrl={user?.profile_image_url} />
          </View>
          <Text style={styles.userName}>{user?.name || 'User'}</Text>
          <Text style={styles.userEmail}>{user?.email || 'No email provided'}</Text>
        </Animated.View>

        {/* Physical Profile */}
        <Animated.View entering={FadeInDown.delay(100).springify()}>
          <Text style={styles.sectionTitle}>Physical Profile</Text>
          <Card style={styles.card}>
            {renderDataRow('Age', profile?.age ? `${profile.age} yrs` : '—', 'cake')}
            <View style={styles.divider} />
            {renderDataRow('Gender', profile?.gender || '—', 'person')}
            <View style={styles.divider} />
            {renderDataRow('Height', profile?.height ? `${profile.height} cm` : '—', 'height')}
            <View style={styles.divider} />
            {renderDataRow('Weight', profile?.weight ? `${profile.weight} kg` : '—', 'monitor-weight')}
          </Card>
        </Animated.View>

        {/* Goals & Activity */}
        <Animated.View entering={FadeInDown.delay(200).springify()}>
          <Text style={styles.sectionTitle}>Goals & Activity</Text>
          <Card style={styles.card}>
            {renderDataRow('Goal', profile?.goal || '—', 'track-changes')}
            <View style={styles.divider} />
            {renderDataRow('Activity Level', profile?.activityLevel || '—', 'directions-run')}
          </Card>
        </Animated.View>

        {/* Body Metrics Section */}
        {macros && macros.bmi > 0 && (
          <Animated.View entering={FadeInDown.delay(300).springify()}>
            <Text style={styles.sectionTitle}>Health Metrics</Text>
            <Card style={styles.card}>
              <View style={styles.metricRow}>
                <View style={styles.metricLeft}>
                  <View style={[styles.iconBox, { backgroundColor: getBmiColor(macros.bmiCategory) + '20' }]}>
                    <MaterialIcons name="monitor-weight" size={18} color={getBmiColor(macros.bmiCategory)} />
                  </View>
                  <Text style={styles.dataLabel}>BMI</Text>
                </View>
                <View style={styles.metricRight}>
                  <Text style={styles.metricValue}>{macros.bmi}</Text>
                  <View style={[styles.metricBadge, { backgroundColor: getBmiColor(macros.bmiCategory) + '20' }]}>
                    <Text style={[styles.metricBadgeText, { color: getBmiColor(macros.bmiCategory) }]}>
                      {macros.bmiCategory}
                    </Text>
                  </View>
                </View>
              </View>

              <View style={styles.divider} />

              <View style={styles.metricRow}>
                <View style={styles.metricLeft}>
                  <View style={[styles.iconBox, { backgroundColor: colors.error + '20' }]}>
                    <MaterialIcons name="favorite" size={18} color={colors.error} />
                  </View>
                  <Text style={styles.dataLabel}>BMR</Text>
                </View>
                <Text style={styles.metricValue}>{macros.bmr} <Text style={styles.metricSubValue}>kcal/day</Text></Text>
              </View>
            </Card>
          </Animated.View>
        )}

        {/* Recommended Daily Intake */}
        <Animated.View entering={FadeInDown.delay(400).springify()}>
          <Text style={styles.sectionTitle}>Daily Targets</Text>
          <Card style={styles.card}>
            <View style={styles.macroGrid}>
              <View style={styles.macroBox}>
                <Text style={styles.macroBoxLabel}>Calories</Text>
                <Text style={[styles.macroBoxValue, { color: colors.primary }]}>{macros?.calories ?? '—'}</Text>
              </View>
              <View style={styles.macroBox}>
                <Text style={styles.macroBoxLabel}>Protein</Text>
                <Text style={[styles.macroBoxValue, { color: colors.protein }]}>{macros?.protein ?? '—'}g</Text>
              </View>
              <View style={styles.macroBox}>
                <Text style={styles.macroBoxLabel}>Carbs</Text>
                <Text style={[styles.macroBoxValue, { color: colors.carbs }]}>{macros?.carbs ?? '—'}g</Text>
              </View>
              <View style={styles.macroBox}>
                <Text style={styles.macroBoxLabel}>Fat</Text>
                <Text style={[styles.macroBoxValue, { color: colors.fat }]}>{macros?.fat ?? '—'}g</Text>
              </View>
            </View>
          </Card>
        </Animated.View>

        {/* Actions */}
        <Animated.View entering={FadeInDown.delay(500).springify()} style={styles.actionsContainer}>
          <Button title="Edit Profile" onPress={handleEditProfile} style={styles.actionButton} />
          <Button title="Log Out" onPress={handleLogout} variant="outline" style={styles.actionButton} />
        </Animated.View>

      </ScrollView>
    </View>
  );
}

const getStyles = (colors: any) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  contentContainer: {
    padding: ThemeTokens.spacing.lg,
    paddingTop: 60,
    paddingBottom: 40,
  },
  profileHeader: {
    alignItems: 'center',
    marginBottom: ThemeTokens.spacing.xl,
  },
  profileImageWrap: {
    padding: 4,
    borderRadius: 99,
    borderWidth: 2,
    borderColor: colors.primary,
    marginBottom: 16,
  },
  userName: {
    fontSize: ThemeTokens.typography.headline,
    fontWeight: '800',
    color: colors.text,
    marginBottom: 4,
  },
  userEmail: {
    fontSize: ThemeTokens.typography.body,
    color: colors.textSecondary,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 12,
    marginTop: 8,
    marginLeft: 4,
  },
  card: {
    padding: ThemeTokens.spacing.md,
    marginBottom: ThemeTokens.spacing.lg,
  },
  dataRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  dataRowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconBox: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.primaryMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dataLabel: {
    fontSize: 15,
    fontWeight: '500',
    color: colors.text,
  },
  dataValue: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.text,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: 4,
  },
  metricRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  metricLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  metricRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  metricValue: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.text,
  },
  metricSubValue: {
    fontSize: 12,
    fontWeight: '500',
    color: colors.textSecondary,
  },
  metricBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: ThemeTokens.radius.full,
  },
  metricBadgeText: {
    fontSize: 12,
    fontWeight: '700',
  },
  macroGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  macroBox: {
    flex: 1,
    minWidth: '40%',
    backgroundColor: colors.cardHighlight,
    padding: 16,
    borderRadius: ThemeTokens.radius.md,
    alignItems: 'center',
  },
  macroBoxLabel: {
    fontSize: 13,
    color: colors.textSecondary,
    fontWeight: '500',
    marginBottom: 4,
  },
  macroBoxValue: {
    fontSize: 24,
    fontWeight: '800',
    color: colors.text,
  },
  actionsContainer: {
    marginTop: 16,
    gap: 12,
  },
  actionButton: {
    width: '100%',
  },
});
