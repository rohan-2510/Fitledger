import { useColorScheme } from "@/hooks/use-color-scheme";
import { useResponsive } from "@/hooks/use-responsive";
import { db } from '@/utils/firebase';
import { MaterialIcons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { doc, getDoc } from 'firebase/firestore';
import React, { useEffect, useMemo, useState } from 'react';
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Card } from '../../components/Card';
import { ProfileImageDisplay } from '../../components/ProfileImageDisplay';
import { ProfileModal } from '../../components/ProfileModal';
import { ProgressBar } from '../../components/ProgressBar';
import { ResponsiveContainer } from '../../components/ResponsiveContainer';
import { ThemeToggle } from '../../components/ThemeToggle';
import { Colors } from '../../constants/Colors';
import { ThemeTokens } from '../../constants/ThemeTokens';
import { useAuth } from '../../context/AuthContext';
import { generateHealthInsights, HealthInsight } from '../../hooks/use-health-insights';

interface ExpenseItem {
  id: number;
  description: string;
  category: string;
  amount: number;
  date: string;
}

const fitnessTips = [
  "💪 Stay hydrated! Drink at least 8 glasses of water daily.",
  "🥚 Protein-rich meals help with satiety and muscle maintenance.",
  "😴 Get 7-9 hours of quality sleep for optimal performance.",
  "🥗 Eat colorful vegetables for essential vitamins and minerals.",
  "🎯 Set specific, measurable health goals for better results.",
  "🍇 Add antioxidant-rich fruits to reduce inflammation.",
  "📱 Track your progress to stay motivated and accountable.",
  "🥜 Healthy fats like nuts support hormone production.",
  "🥤 Replace sugary drinks with water or herbal tea.",
  "🌱 Plant-based proteins can be just as effective as animal proteins.",
  "🥦 Fiber-rich foods improve digestion and keep you feeling full.",
  "🍳 Don't skip breakfast — it kickstarts your metabolism.",
  "🧂 Watch your sodium intake for better heart health.",
  "🥛 Calcium-rich foods support strong bones and teeth.",
  "🍎 Eating whole fruits is better than drinking fruit juice.",
];

export default function DashboardScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { user, isLoggedIn, signOut, dashboardRefreshKey } = useAuth();
  const [showSuccess, setShowSuccess] = useState(false);
  const [isProfileModalVisible, setIsProfileModalVisible] = useState(false);
  const [dailyCalories, setDailyCalories] = useState<number>(0);
  const [dailyExpenses, setDailyExpenses] = useState<number>(0);
  const [dailyTip, setDailyTip] = useState<string>('');

  const theme = useColorScheme() ?? 'dark';
  const colors = Colors[theme];
  const styles = useMemo(() => getStyles(colors), [colors]);
  const { isWide, showSidebar } = useResponsive();
  const webClickable = Platform.OS === 'web' ? ({ cursor: 'pointer', userSelect: 'none' } as const) : undefined;

  const getInsightColor = (priority: string): string => {
    switch (priority) {
      case 'high': return colors.error;
      case 'medium': return colors.warning;
      case 'low': return colors.success;
      default: return colors.gray;
    }
  };

  const getBmiColor = (category: string): string => {
    switch (category) {
      case 'Underweight': return colors.info;
      case 'Normal': return colors.success;
      case 'Overweight': return colors.warning;
      case 'Obese': return colors.error;
      default: return colors.textSecondary;
    }
  };

  useEffect(() => {
    if (params.profileSaved) {
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 2000);
    }
  }, [params.profileSaved]);

  useEffect(() => {
    const today = new Date();
    const dayOfYear = Math.floor((today.getTime() - new Date(today.getFullYear(), 0, 0).getTime()) / (1000 * 60 * 60 * 24));
    const tipIndex = dayOfYear % fitnessTips.length;
    setDailyTip(fitnessTips[tipIndex]);
  }, []);

  useEffect(() => {
    const fetchDashboardData = async () => {
      if (!isLoggedIn) {
        setDailyCalories(0);
        setDailyExpenses(0);
        return;
      }
      const today = new Date().toISOString().split('T')[0];
      try {
        if (user?.id) {
          const nutritionDocRef = doc(db, "nutrition", user.id);
          const nutritionDocSnap = await getDoc(nutritionDocRef);
          if (nutritionDocSnap.exists()) {
            const data = nutritionDocSnap.data();
            const mealsArray = Array.isArray(data.meals) ? data.meals : [];
            const todayMeals = mealsArray.filter((meal: any) => meal.date === today);
            const totalDailyCalories = todayMeals.reduce((sum: number, meal: any) => sum + (meal.food?.calories || 0), 0);
            setDailyCalories(totalDailyCalories);
          } else {
            setDailyCalories(0);
          }
        }
      } catch (error) {
        setDailyCalories(0);
      }

      try {
        const expenseDocRef = doc(db, "expense", user?.id || '');
        const expenseDocSnap = await getDoc(expenseDocRef);
        if (expenseDocSnap.exists()) {
          const data = expenseDocSnap.data();
          const expensesArray = Array.isArray(data.expenses) ? data.expenses : [];
          const todayExpenses = expensesArray.filter((expense: any) => expense.date === today);
          const totalDailyExpenses = todayExpenses.reduce((sum: number, item: any) => sum + Number(item.amount), 0);
          setDailyExpenses(totalDailyExpenses);
        } else {
          setDailyExpenses(0);
        }
      } catch (error) {
        setDailyExpenses(0);
      }
    };
    fetchDashboardData();
  }, [isLoggedIn, dashboardRefreshKey, user?.id]);

  const healthInsights = useMemo(() => {
    return generateHealthInsights({ user, dailyCaloriesIntake: dailyCalories });
  }, [user, dailyCalories]);

  const requiredCalories = user?.macros?.calories || 0;
  const remainingCalories = requiredCalories - dailyCalories;
  const isOverTarget = dailyCalories > requiredCalories && requiredCalories > 0;

  const handleLogin = () => { setIsProfileModalVisible(false); router.push('/login' as never); };
  const handleCreateAccount = () => { setIsProfileModalVisible(false); router.push('/register' as never); };

  const heroCardNode = (
    <Animated.View entering={FadeInDown.delay(100).springify()} style={isWide ? styles.desktopHeroCol : undefined}>
      <Card style={[styles.heroCard, isWide && styles.desktopHeroCard]}>
        <View style={styles.heroHeader}>
          <View style={styles.heroIconBox}>
            <MaterialIcons name="local-fire-department" size={24} color={colors.primary} />
          </View>
          <TouchableOpacity onPress={() => router.push('/(tabs)/nutrition')} style={[styles.heroAction, webClickable]}>
            <Text style={styles.heroActionText}>Log Meal</Text>
            <MaterialIcons name="add" size={16} color={colors.onPrimary} />
          </TouchableOpacity>
        </View>

        <View style={styles.heroMain}>
          {requiredCalories > 0 ? (
            <>
              <Text style={styles.heroLabel}>{isOverTarget ? 'Over Target By' : 'Calories Remaining'}</Text>
              <Text style={[styles.heroValue, isOverTarget && { color: colors.error }]}>
                {Math.abs(Math.round(remainingCalories))}
              </Text>

              <View style={styles.progressWrapper}>
                <ProgressBar
                  progress={requiredCalories > 0 ? dailyCalories / requiredCalories : 0}
                  color={isOverTarget ? colors.error : colors.primary}
                  height={12}
                />
              </View>

              <View style={styles.heroFooter}>
                <Text style={styles.heroFooterText}>Intake: <Text style={styles.heroFooterValue}>{Math.round(dailyCalories)}</Text></Text>
                <Text style={styles.heroFooterText}>Target: <Text style={styles.heroFooterValue}>{Math.round(requiredCalories)}</Text></Text>
              </View>
            </>
          ) : (
            <View style={styles.emptyState}>
              <Text style={styles.heroLabel}>No Goal Set</Text>
              <Text style={styles.emptyStateText}>Complete your profile to get a personalized calorie target.</Text>
              <TouchableOpacity style={[styles.outlinePill, webClickable]} onPress={() => setIsProfileModalVisible(true)}>
                <Text style={styles.outlinePillText}>Set Goal</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </Card>
    </Animated.View>
  );

  const statsNodes = (
    <Animated.View entering={FadeInDown.delay(200).springify()} style={isWide ? styles.desktopStatsCol : styles.statsRow}>
      <TouchableOpacity activeOpacity={0.8} style={[styles.flex1, webClickable]} onPress={() => router.push('/(tabs)/expense')}>
        <Card style={[styles.miniCard, isWide && styles.desktopMiniCard]}>
          <View style={[styles.miniIconBox, { backgroundColor: colors.success + '20' }]}>
            <MaterialIcons name="account-balance-wallet" size={20} color={colors.success} />
          </View>
          <Text style={styles.miniCardLabel}>{"Today's Spend"}</Text>
          <Text style={styles.miniCardValue}>₹{dailyExpenses.toLocaleString()}</Text>
        </Card>
      </TouchableOpacity>

      {isLoggedIn && user?.macros?.bmi ? (
        <Card style={[styles.miniCard, styles.flex1, isWide && styles.desktopMiniCard]}>
          <View style={[styles.miniIconBox, { backgroundColor: colors.info + '20' }]}>
            <MaterialIcons name="monitor-weight" size={20} color={colors.info} />
          </View>
          <Text style={styles.miniCardLabel}>Your BMI</Text>
          <View style={styles.bmiValueRow}>
            <Text style={styles.miniCardValue}>{user.macros.bmi}</Text>
            <View style={[styles.miniBadge, { backgroundColor: getBmiColor(user.macros.bmiCategory) + '20' }]}>
              <Text style={[styles.miniBadgeText, { color: getBmiColor(user.macros.bmiCategory) }]}>{user.macros.bmiCategory}</Text>
            </View>
          </View>
        </Card>
      ) : (
        <Card style={[styles.miniCard, styles.flex1, isWide && styles.desktopMiniCard]}>
          <View style={[styles.miniIconBox, { backgroundColor: colors.gray + '20' }]}>
            <MaterialIcons name="person" size={20} color={colors.gray} />
          </View>
          <Text style={styles.miniCardLabel}>Your BMI</Text>
          <Text style={[styles.miniCardValue, { color: colors.textSecondary, fontSize: 16 }]}>Setup Profile</Text>
        </Card>
      )}
    </Animated.View>
  );

  const insightsNode = isLoggedIn && healthInsights.length > 0 ? (
    <Animated.View entering={FadeInDown.delay(300).springify()} style={[styles.section, isWide && styles.desktopLeftCol]}>
      <Text style={styles.sectionTitle}>Smart Insights</Text>
      {healthInsights.slice(0, 3).map((insight: HealthInsight) => (
        <TouchableOpacity
          key={insight.id}
          style={[styles.insightItem, webClickable]}
          onPress={() => { if (insight.type === 'nutrition') router.push('/(tabs)/nutrition'); }}
          activeOpacity={0.7}
        >
          <View style={[styles.insightIcon, { backgroundColor: getInsightColor(insight.priority) + '15' }]}>
            <MaterialIcons name={insight.icon as any} size={20} color={getInsightColor(insight.priority)} />
          </View>
          <View style={styles.insightTextWrap}>
            <Text style={styles.insightTitle}>{insight.title}</Text>
            <Text style={styles.insightDesc}>{insight.message}</Text>
          </View>
        </TouchableOpacity>
      ))}
    </Animated.View>
  ) : null;

  const tipNode = (
    <Animated.View entering={FadeInDown.delay(400).springify()} style={[styles.section, isWide && styles.desktopRightCol]}>
      <Text style={styles.sectionTitle}>Daily Wellness Tip</Text>
      <Card style={styles.tipCard}>
        <Text style={styles.tipText}>{dailyTip}</Text>
        <TouchableOpacity style={[styles.tipRefresh, webClickable]} onPress={() => setDailyTip(fitnessTips[Math.floor(Math.random() * fitnessTips.length)])}>
          <MaterialIcons name="refresh" size={16} color={colors.textSecondary} />
          <Text style={styles.tipRefreshText}>Refresh</Text>
        </TouchableOpacity>
      </Card>
    </Animated.View>
  );

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          showSidebar && styles.desktopScrollContent,
        ]}
        showsVerticalScrollIndicator={false}
      >
        <ResponsiveContainer>
          <Animated.View entering={FadeInDown.duration(400).springify()} style={styles.header}>
            <View style={styles.headerTextContainer}>
              <Text style={styles.dateText}>{new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</Text>
              <Text style={styles.greeting}>Hi, {user?.name?.split(' ')[0] || user?.username || 'Guest'} 👋</Text>
            </View>
            {!showSidebar && (
              <View style={styles.headerActions}>
                <ThemeToggle size={20} />
                <View style={styles.profileImageWrap}>
                  <ProfileImageDisplay size={44} onPress={() => setIsProfileModalVisible(true)} profileImageUrl={user?.profile_image_url} />
                </View>
              </View>
            )}
          </Animated.View>

          {showSuccess && (
            <Animated.View entering={FadeInDown} style={styles.successToast}>
              <MaterialIcons name="check-circle" size={20} color={colors.onPrimary} />
              <Text style={styles.successToastText}>Profile updated successfully</Text>
            </Animated.View>
          )}

          {isWide ? (
            <>
              <View style={styles.desktopTopGrid}>
                {heroCardNode}
                {statsNodes}
              </View>
              <View style={styles.desktopBottomGrid}>
                {insightsNode}
                {tipNode}
              </View>
            </>
          ) : (
            <>
              {heroCardNode}
              {statsNodes}
              {insightsNode}
              {tipNode}
            </>
          )}

          <View style={[styles.bottomPadding, showSidebar && { height: 48 }]} />
        </ResponsiveContainer>
      </ScrollView>

      <ProfileModal
        isVisible={isProfileModalVisible}
        onClose={() => setIsProfileModalVisible(false)}
        onLogin={handleLogin}
        onCreateAccount={handleCreateAccount}
        isLoggedIn={isLoggedIn}
        user={user}
        onSignOut={signOut}
        key={isLoggedIn ? `profile-modal-${user?.id}` : 'profile-modal-logged-out'}
      />
    </View>
  );
}

const getStyles = (colors: any) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    paddingHorizontal: ThemeTokens.spacing.lg,
    paddingTop: 48,
  },
  desktopScrollContent: {
    paddingHorizontal: ThemeTokens.spacing.xl,
    paddingTop: ThemeTokens.spacing.xl,
  },
  desktopTopGrid: {
    flexDirection: 'row',
    gap: ThemeTokens.spacing.lg,
    marginBottom: ThemeTokens.spacing.lg,
    alignItems: 'stretch',
  },
  desktopHeroCol: {
    flex: 1.35,
  },
  desktopHeroCard: {
    flex: 1,
    marginBottom: 0,
    justifyContent: 'space-between',
  },
  desktopStatsCol: {
    flex: 1,
    gap: ThemeTokens.spacing.md,
  },
  desktopMiniCard: {
    flex: 1,
    justifyContent: 'center',
  },
  desktopBottomGrid: {
    flexDirection: 'row',
    gap: ThemeTokens.spacing.lg,
    alignItems: 'flex-start',
  },
  desktopLeftCol: {
    flex: 1.35,
  },
  desktopRightCol: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: ThemeTokens.spacing.lg,
  },
  headerTextContainer: {
    flex: 1,
  },
  dateText: {
    ...ThemeTokens.textStyles.caption,
    color: colors.textSecondary,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 4,
  },
  greeting: {
    ...ThemeTokens.textStyles.screenTitle,
    color: colors.text,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  profileImageWrap: {
    padding: 2,
    borderRadius: 99,
    borderWidth: 1.5,
    borderColor: colors.border,
  },
  successToast: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primary,
    padding: ThemeTokens.spacing.sm,
    borderRadius: ThemeTokens.radius.md,
    marginBottom: ThemeTokens.spacing.lg,
    gap: 8,
  },
  successToastText: {
    color: colors.onPrimary,
    fontWeight: '600',
  },
  heroCard: {
    padding: ThemeTokens.spacing.lg,
    backgroundColor: colors.card,
  },
  heroHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: ThemeTokens.spacing.md,
  },
  heroIconBox: {
    width: 40,
    height: 40,
    borderRadius: ThemeTokens.radius.md,
    backgroundColor: colors.primaryMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroAction: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primary,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: ThemeTokens.radius.sm,
    gap: 4,
  },
  heroActionText: {
    color: colors.onPrimary,
    fontWeight: '600',
    fontSize: 13,
  },
  heroMain: {
    alignItems: 'flex-start',
  },
  heroLabel: {
    ...ThemeTokens.textStyles.secondary,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  heroValue: {
    ...ThemeTokens.textStyles.stat,
    fontSize: 40,
    color: colors.text,
    marginVertical: 4,
  },
  progressWrapper: {
    width: '100%',
    marginTop: ThemeTokens.spacing.md,
    marginBottom: ThemeTokens.spacing.md,
  },
  heroFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginTop: 4,
  },
  heroFooterText: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  heroFooterValue: {
    fontWeight: '700',
    color: colors.text,
  },
  emptyState: {
    alignItems: 'flex-start',
    paddingVertical: ThemeTokens.spacing.sm,
  },
  emptyStateText: {
    color: colors.textSecondary,
    marginTop: 8,
    marginBottom: 16,
    lineHeight: 22,
  },
  outlinePill: {
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: ThemeTokens.radius.full,
  },
  outlinePillText: {
    color: colors.text,
    fontWeight: '600',
  },
  statsRow: {
    flexDirection: 'row',
    gap: ThemeTokens.spacing.md,
    marginBottom: ThemeTokens.spacing.lg,
  },
  flex1: {
    flex: 1,
  },
  miniCard: {
    padding: ThemeTokens.spacing.md,
    alignItems: 'flex-start',
    marginBottom: 0,
  },
  miniIconBox: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  miniCardLabel: {
    fontSize: 13,
    color: colors.textSecondary,
    marginBottom: 4,
  },
  miniCardValue: {
    fontSize: 20,
    fontWeight: '800',
    color: colors.text,
  },
  bmiValueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  miniBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  miniBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  section: {
    marginBottom: ThemeTokens.spacing.xl,
  },
  sectionTitle: {
    ...ThemeTokens.textStyles.sectionTitle,
    color: colors.text,
    marginBottom: ThemeTokens.spacing.sm,
  },
  insightItem: {
    flexDirection: 'row',
    backgroundColor: colors.card,
    padding: ThemeTokens.spacing.md,
    borderRadius: ThemeTokens.radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: ThemeTokens.spacing.sm,
  },
  insightIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  insightTextWrap: {
    flex: 1,
  },
  insightTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 2,
  },
  insightDesc: {
    fontSize: 13,
    color: colors.textSecondary,
    lineHeight: 18,
  },
  tipCard: {
    backgroundColor: colors.card,
    padding: ThemeTokens.spacing.lg,
  },
  tipText: {
    fontSize: 16,
    color: colors.text,
    lineHeight: 24,
    marginBottom: ThemeTokens.spacing.md,
    fontWeight: '500',
  },
  tipRefresh: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  tipRefreshText: {
    fontSize: 13,
    color: colors.textSecondary,
    fontWeight: '600',
  },
  bottomPadding: {
    height: 88,
  },
});
