import { useColorScheme } from "@/hooks/use-color-scheme";
import { useResponsive } from "@/hooks/use-responsive";
import { db } from '@/utils/firebase';
import { MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';
import React, { useEffect, useMemo, useState } from 'react';
import { Alert, Keyboard, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { ProfileImageDisplay } from '../../components/ProfileImageDisplay';
import { ProfileModal } from '../../components/ProfileModal';
import { ResponsiveContainer } from '../../components/ResponsiveContainer';
import { ThemeToggle } from '../../components/ThemeToggle';
import { Colors } from '../../constants/Colors';
import { ThemeTokens } from '../../constants/ThemeTokens';
import { useAuth } from '../../context/AuthContext';
import { useFoodSearch } from '../../hooks/use-food-search';


interface FoodItem {
  id: string;
  name: string;
  calories: number;
  protein?: number;
  carbs?: number;
  fat?: number;
  source?: 'USDA' | 'Gemini';
  mealEntryId?: string; 
}

interface Meal {
  id: string;
  name: string;
  foods: FoodItem[];
  time?: string;
  date?: string;
}

type MealSection = 'Breakfast' | 'Lunch' | 'Dinner' | 'Snacks';

const MEAL_ICONS: Record<MealSection, keyof typeof MaterialIcons.glyphMap> = {
  Breakfast: 'free-breakfast',
  Lunch: 'lunch-dining',
  Dinner: 'dinner-dining',
  Snacks: 'bakery-dining'
};

const NutritionScreen: React.FC = () => {
  const router = useRouter();
  const { user, isLoggedIn, signOut, triggerDashboardRefresh } = useAuth();
  const { searchFoods: searchFoodsAPI, isLoading: isFoodSearchLoading, error: foodSearchError } = useFoodSearch();
  const [meals, setMeals] = useState<Meal[]>([
    { id: '1', name: 'Breakfast', foods: [] },
    { id: '2', name: 'Lunch', foods: [] },
    { id: '3', name: 'Dinner', foods: [] },
    { id: '4', name: 'Snacks', foods: [] },
  ]);

  const [modalVisible, setModalVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [quantity, setQuantity] = useState('100');
  const [searchResults, setSearchResults] = useState<FoodItem[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState('');
  const [isProfileModalVisible, setIsProfileModalVisible] = useState(false);
  const [selectedSection, setSelectedSection] = useState<MealSection>('Breakfast');
  const [selectedDate, setSelectedDate] = useState(new Date());

  const MEAL_SECTIONS: MealSection[] = ['Breakfast', 'Lunch', 'Dinner', 'Snacks'];

  const theme = useColorScheme() ?? 'dark';
  const colors = Colors[theme];
  const styles = useMemo(() => getStyles(colors), [colors]);
  const { isWide, showSidebar } = useResponsive();
  const webClickable = Platform.OS === 'web' ? ({ cursor: 'pointer', userSelect: 'none' } as const) : undefined;

  useEffect(() => {
    if (user?.id && isLoggedIn) {
      loadMeals();
    } else {
      setMeals([
        { id: '1', name: 'Breakfast', foods: [] },
        { id: '2', name: 'Lunch', foods: [] },
        { id: '3', name: 'Dinner', foods: [] },
        { id: '4', name: 'Snacks', foods: [] },
      ]);
    }
  }, [user?.id, isLoggedIn, selectedDate]);

  useEffect(() => {
    if (!isLoggedIn) {
      setSelectedDate(new Date());
      setMeals([
        { id: '1', name: 'Breakfast', foods: [] },
        { id: '2', name: 'Lunch', foods: [] },
        { id: '3', name: 'Dinner', foods: [] },
        { id: '4', name: 'Snacks', foods: [] },
      ]);
      setSearchQuery('');
      setQuantity('100');
      setSearchResults([]);
      setSearchError('');
      setIsSearching(false);
    }
  }, [isLoggedIn]);

  const formatDisplayDate = (date: Date): string => {
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
    });
  };

  const changeDate = (days: number) => {
    const newDate = new Date(selectedDate);
    newDate.setDate(newDate.getDate() + days);
    setSelectedDate(newDate);
  };

  const loadMeals = async () => {
    if (!user?.id) return;

    try {
      const selectedDateStr = selectedDate.toISOString().split('T')[0];
      const nutritionDocRef = doc(db, "nutrition", user.id);
      const nutritionDocSnap = await getDoc(nutritionDocRef);

      if (nutritionDocSnap.exists()) {
        const data = nutritionDocSnap.data();
        const mealsArray = Array.isArray(data.meals) ? data.meals : [];

        const selectedDateMeals = mealsArray.filter((meal: any) => meal.date === selectedDateStr);

        const mealStructure: Meal[] = [
          { id: '1', name: 'Breakfast', foods: [] },
          { id: '2', name: 'Lunch', foods: [] },
          { id: '3', name: 'Dinner', foods: [] },
          { id: '4', name: 'Snacks', foods: [] },
        ];

        selectedDateMeals.forEach((meal: any) => {
          const mealIndex = mealStructure.findIndex(m => m.name === meal.meal_name);
          if (mealIndex !== -1 && meal.food) {
            const foodItem: FoodItem = {
              id: meal.food.id || '',
              name: meal.food.name || '',
              calories: meal.food.calories || 0,
              protein: meal.food.protein || 0,
              carbs: meal.food.carbs || 0,
              fat: meal.food.fat || 0,
              source: meal.food.source,
              mealEntryId: meal.id,
            };
            mealStructure[mealIndex].foods.push(foodItem);
          }
        });

        setMeals(mealStructure);
      } else {
        setMeals([
          { id: '1', name: 'Breakfast', foods: [] },
          { id: '2', name: 'Lunch', foods: [] },
          { id: '3', name: 'Dinner', foods: [] },
          { id: '4', name: 'Snacks', foods: [] },
        ]);
      }
    } catch (error: any) {
      console.error('Error loading meals:', error);
      Alert.alert('Error', 'Failed to load meals. Please try again.');
    }
  };

  const handleLogin = () => { setIsProfileModalVisible(false); router.push('/login' as never); };
  const handleCreateAccount = () => { setIsProfileModalVisible(false); router.push('/register' as never); };

  const total = meals.reduce(
    (acc, meal) => {
      const mealTotal = meal.foods.reduce(
        (mealAcc, food) => ({
          calories: mealAcc.calories + (food.calories || 0),
          protein: mealAcc.protein + (food.protein || 0),
          carbs: mealAcc.carbs + (food.carbs || 0),
          fat: mealAcc.fat + (food.fat || 0),
        }),
        { calories: 0, protein: 0, carbs: 0, fat: 0 }
      );

      return {
        calories: acc.calories + mealTotal.calories,
        protein: acc.protein + mealTotal.protein,
        carbs: acc.carbs + mealTotal.carbs,
        fat: acc.fat + mealTotal.fat,
      };
    },
    { calories: 0, protein: 0, carbs: 0, fat: 0 }
  );

  const performSearch = async (query: string) => {
    if (!query.trim()) {
      setSearchResults([]);
      setSearchError('');
      return;
    }
    setSearchError('');
    setIsSearching(true);
    try {
      const results = await searchFoodsAPI(query);
      if (results && results.length > 0) {
        setSearchResults(results);
        setSearchError('');
      } else {
        setSearchError('No results found. Try a different search term.');
        setSearchResults([]);
      }
    } catch (error) {
      setSearchError(foodSearchError || 'Failed to search foods.');
      setSearchResults([]);
    } finally {
      setIsSearching(false);
    }
  };

  const searchFoods = async () => { await performSearch(searchQuery); };

  const handleSearchQueryChange = (text: string) => {
    setSearchQuery(text);
    if (!text.trim()) { setSearchResults([]); setSearchError(''); }
  };

  const deleteFoodFromMeal = async (mealName: string, mealEntryId: string, foodName: string) => {
    if (!user?.id) return;
    try {
      const nutritionDocRef = doc(db, "nutrition", user.id);
      const nutritionDocSnap = await getDoc(nutritionDocRef);

      if (nutritionDocSnap.exists()) {
        const data = nutritionDocSnap.data();
        const mealsArray = Array.isArray(data.meals) ? data.meals : [];
        const updatedMeals = mealsArray.filter((meal: any) => meal.id !== mealEntryId);
        await updateDoc(nutritionDocRef, { meals: updatedMeals });
        await loadMeals();
        triggerDashboardRefresh();
      }
    } catch (error: any) {
      console.error('Error deleting food:', error);
      Alert.alert('Error', 'Failed to delete food.');
    }
  };

  const addFoodToMeal = async (food: FoodItem) => {
    if (!user?.id) { Alert.alert('Error', 'Please log in to save meals.'); return; }
    const quantityNum = parseFloat(quantity) || 100;
    const multiplier = quantityNum / 100;

    try {
      const today = new Date().toISOString().split('T')[0];
      const mealLogData = {
        id: `${user.id}_${Date.now()}`,
        meal_name: selectedSection,
        food: {
          id: food.id,
          name: `${food.name} (${quantityNum}g)`,
          calories: Math.round((food.calories || 0) * multiplier),
          protein: Math.round((food.protein || 0) * multiplier),
          carbs: Math.round((food.carbs || 0) * multiplier),
          fat: Math.round((food.fat || 0) * multiplier),
          source: food.source,
        },
        date: today,
        timestamp: new Date().toISOString(),
      };

      const nutritionDocRef = doc(db, "nutrition", user.id);
      const nutritionDocSnap = await getDoc(nutritionDocRef);

      if (nutritionDocSnap.exists()) {
        const prevData = nutritionDocSnap.data();
        const updatedMeals = Array.isArray(prevData.meals) ? [...prevData.meals, mealLogData] : [mealLogData];
        await updateDoc(nutritionDocRef, { meals: updatedMeals });
      } else {
        await setDoc(nutritionDocRef, { meals: [mealLogData] });
      }

      await loadMeals();
      setModalVisible(false);
      setSearchQuery('');
      setQuantity('100');
      setSearchResults([]);
      triggerDashboardRefresh();
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to add food.');
    }
  };

  const renderMacroPill = (label: string, value: number, goal: number, color: string) => {
    const percentage = goal > 0 ? Math.min((value / goal) * 100, 100) : 0;
    return (
      <View style={styles.macroPill}>
        <View style={styles.macroPillHeader}>
          <Text style={[styles.macroPillLabel, { color }]}>{label}</Text>
          <Text style={styles.macroPillValue}>{Math.round(value)}<Text style={styles.macroPillGoal}>/{goal}g</Text></Text>
        </View>
        <View style={styles.macroPillTrack}>
          <View style={[styles.macroPillFill, { width: `${percentage}%`, backgroundColor: color }]} />
        </View>
      </View>
    );
  };

  const renderMealItem = ({ item }: { item: Meal }) => {
    const mealTotal = item.foods.reduce(
      (acc, food) => ({ calories: acc.calories + (food.calories || 0) }),
      { calories: 0 }
    );

    return (
      <Card style={styles.mealCard}>
        <View style={styles.mealHeader}>
          <View style={styles.mealHeaderLeft}>
            <View style={[styles.mealIconBox, { backgroundColor: colors.primaryMuted }]}>
              <MaterialIcons name={MEAL_ICONS[item.name as MealSection]} size={20} color={colors.primary} />
            </View>
            <Text style={styles.mealName}>{item.name}</Text>
          </View>
          <Text style={[styles.mealCalories, { color: colors.primary }]}>{mealTotal.calories} cal</Text>
        </View>

        {item.foods.length > 0 ? (
          <View style={styles.foodList}>
            {item.foods.map((food, index) => (
              <View key={`food-${food.id}-${index}`} style={styles.foodItemRow}>
                <View style={styles.foodItemInfo}>
                  <Text style={styles.foodItemName} numberOfLines={1}>{food.name}</Text>
                  <Text style={styles.foodItemMeta}>{food.calories} cal</Text>
                </View>
                <TouchableOpacity onPress={() => deleteFoodFromMeal(item.name, food.mealEntryId || food.id, food.name)} style={styles.deleteButton}>
                  <MaterialIcons name="close" size={16} color={colors.textSecondary} />
                </TouchableOpacity>
              </View>
            ))}
          </View>
        ) : (
          <View style={styles.emptyMeal}>
            <Text style={styles.emptyMealText}>No foods logged yet</Text>
          </View>
        )}
      </Card>
    );
  };

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={[styles.scrollContent, showSidebar && styles.desktopScrollContent]}
        showsVerticalScrollIndicator={false}
      >
        <ResponsiveContainer>
          {/* Header Section */}
          <Animated.View entering={FadeInDown.duration(400).springify()} style={styles.header}>
            <View style={styles.headerTextContainer}>
              <Text style={styles.title}>Nutrition Diary</Text>
              <Text style={styles.subtitle}>Track your daily macros</Text>
            </View>
            {showSidebar ? (
              <Button
                variant="primary"
                onPress={() => setModalVisible(true)}
                icon={<MaterialIcons name="add" size={20} color={colors.onPrimary} />}
                title="Add Food"
                size="sm"
              />
            ) : (
              <View style={styles.headerActions}>
                <ThemeToggle size={20} />
                <View style={styles.profileImageWrap}>
                  <ProfileImageDisplay size={44} onPress={() => setIsProfileModalVisible(true)} profileImageUrl={user?.profile_image_url} />
                </View>
              </View>
            )}
          </Animated.View>

          {/* Date Selector */}
          <Animated.View entering={FadeInDown.delay(100).springify()}>
            <View style={styles.dateSelector}>
              <TouchableOpacity onPress={() => changeDate(-1)} style={[styles.dateButton, webClickable]}>
                <MaterialIcons name="chevron-left" size={24} color={colors.text} />
              </TouchableOpacity>
              <Text style={styles.dateText}>
                {selectedDate.toDateString() === new Date().toDateString() ? 'Today, ' : ''}
                {formatDisplayDate(selectedDate)}
              </Text>
              <TouchableOpacity onPress={() => changeDate(1)} style={[styles.dateButton, webClickable]}>
                <MaterialIcons name="chevron-right" size={24} color={colors.text} />
              </TouchableOpacity>
            </View>
          </Animated.View>

          {/* Daily Summary */}
          <Animated.View entering={FadeInDown.delay(200).springify()}>
            <Card style={styles.summaryCard}>
              <View style={styles.caloriesHeader}>
                <View>
                  <Text style={styles.caloriesLabel}>Calories Consumed</Text>
                  <Text style={styles.caloriesValue}>
                    {Math.round(total.calories)} <Text style={styles.caloriesGoal}>/ {user?.macros?.calories || 0}</Text>
                  </Text>
                </View>
                <View style={[styles.progressCircle, { backgroundColor: total.calories > (user?.macros?.calories || 0) ? colors.error + '20' : colors.primary + '20' }]}>
                  <MaterialIcons name="local-dining" size={24} color={total.calories > (user?.macros?.calories || 0) ? colors.error : colors.primary} />
                </View>
              </View>

              <View style={styles.mainProgressTrack}>
                <View
                  style={[
                    styles.mainProgressFill,
                    {
                      width: `${Math.min((total.calories / (user?.macros?.calories || 1)) * 100, 100)}%`,
                      backgroundColor: total.calories > (user?.macros?.calories || 0) ? colors.error : colors.primary
                    }
                  ]}
                />
              </View>

              <View style={styles.macrosRow}>
                {renderMacroPill('Protein', total.protein, user?.macros?.protein || 0, colors.protein)}
                {renderMacroPill('Carbs', total.carbs, user?.macros?.carbs || 0, colors.carbs)}
                {renderMacroPill('Fat', total.fat, user?.macros?.fat || 0, colors.fat)}
              </View>

              {(total.protein > 0 || total.carbs > 0 || total.fat > 0) && (() => {
                const proteinKcal = total.protein * 4;
                const carbsKcal = total.carbs * 4;
                const fatKcal = total.fat * 9;
                const macroKcalSum = proteinKcal + carbsKcal + fatKcal || 1;
                const pPct = Math.round((proteinKcal / macroKcalSum) * 100);
                const cPct = Math.round((carbsKcal / macroKcalSum) * 100);
                const fPct = Math.max(0, 100 - pPct - cPct);
                return (
                  <View style={styles.macroSplitSection}>
                    <View style={styles.macroSplitHeader}>
                      <Text style={styles.macroSplitLabel}>Macro Calorie Split</Text>
                      <Text style={styles.macroSplitLegend}>
                        P {pPct}% · C {cPct}% · F {fPct}%
                      </Text>
                    </View>
                    <View style={styles.macroSplitTrack}>
                      {pPct > 0 && <View style={[styles.macroSplitSegment, { width: `${pPct}%`, backgroundColor: colors.protein }]} />}
                      {cPct > 0 && <View style={[styles.macroSplitSegment, { width: `${cPct}%`, backgroundColor: colors.carbs }]} />}
                      {fPct > 0 && <View style={[styles.macroSplitSegment, { width: `${fPct}%`, backgroundColor: colors.fat }]} />}
                    </View>
                  </View>
                );
              })()}
            </Card>
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(300).springify()}>
            <View style={styles.mealListHeader}>
              <Text style={styles.sectionTitle}>Meals</Text>
            </View>
            <View style={[styles.mealList, isWide && styles.desktopMealGrid]}>
              {meals.map((meal) => (
                <View key={meal.id} style={isWide ? styles.desktopMealGridItem : undefined}>
                  {renderMealItem({ item: meal })}
                </View>
              ))}
            </View>
          </Animated.View>

          <View style={[styles.bottomPadding, showSidebar && { height: 48 }]} />
        </ResponsiveContainer>
      </ScrollView>

      {/* Floating Action Button (mobile / native) */}
      {!showSidebar && (
        <Animated.View entering={FadeInDown.delay(500).springify()} style={styles.fabContainer}>
          <Button
            variant="primary"
            onPress={() => setModalVisible(true)}
            style={styles.fabButton}
            icon={<MaterialIcons name="add" size={22} color={colors.onPrimary} />}
            title="Add Food"
          />
        </Animated.View>
      )}

      {/* Modern Modal */}
      <Modal visible={modalVisible} animationType={isWide ? 'fade' : 'slide'} transparent={true} onRequestClose={() => setModalVisible(false)}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.keyboardAvoidingView}
        >
          <View style={[styles.modalOverlay, isWide && styles.desktopModalOverlay]}>
            <Pressable
              style={StyleSheet.absoluteFill}
              onPress={() => { Keyboard.dismiss(); setModalVisible(false); }}
            />
            <View style={[styles.modalContent, isWide && styles.desktopModalContent]}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Log Meal</Text>
                <TouchableOpacity onPress={() => setModalVisible(false)} style={[styles.closeIcon, webClickable]}>
                  <MaterialIcons name="close" size={24} color={colors.textSecondary} />
                </TouchableOpacity>
              </View>
              
              <ScrollView 
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
                keyboardDismissMode="on-drag"
                contentContainerStyle={styles.modalScrollContent}
              >
                <Text style={styles.inputLabel}>Which meal?</Text>
              <View style={styles.sectionButtonsContainer}>
                {MEAL_SECTIONS.map((section) => (
                  <TouchableOpacity
                    key={section}
                    style={[styles.sectionPill, selectedSection === section && styles.sectionPillActive]}
                    onPress={() => setSelectedSection(section)}
                  >
                    <Text style={[styles.sectionPillText, selectedSection === section && styles.sectionPillTextActive]}>{section}</Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.inputLabel}>Quantity (grams)</Text>
              <TextInput
                style={styles.input}
                placeholder="100"
                value={quantity}
                onChangeText={setQuantity}
                keyboardType="numeric"
                placeholderTextColor={colors.placeholder}
              />

              <Text style={styles.inputLabel}>Search Food</Text>
              <View style={styles.searchContainer}>
                <View style={styles.searchInputWrap}>
                  <MaterialIcons name="search" size={20} color={colors.placeholder} style={styles.searchIcon} />
                  <TextInput
                    style={styles.searchInput}
                    placeholder="E.g. chicken breast, rice..."
                    value={searchQuery}
                    onChangeText={handleSearchQueryChange}
                    onSubmitEditing={searchFoods}
                    placeholderTextColor={colors.placeholder}
                  />
                </View>
                <Button
                  title={isSearching || isFoodSearchLoading ? '...' : 'Find'}
                  onPress={searchFoods}
                  variant="primary"
                  style={styles.searchButton}
                  disabled={isSearching || isFoodSearchLoading}
                />
              </View>

              {searchError || foodSearchError ? <Text style={styles.errorText}>{searchError || foodSearchError}</Text> : null}
              {isSearching || isFoodSearchLoading ? <Text style={styles.loadingText}>Searching database...</Text> : null}

              <View style={styles.searchResults}>
                {searchResults.map((item) => (
                  <TouchableOpacity key={item.id} style={styles.searchResultItem} onPress={() => addFoodToMeal(item)}>
                    <View style={styles.searchResultInfo}>
                      <Text style={styles.searchResultName}>{item.name}</Text>
                      <View style={styles.searchResultMacros}>
                        <Text style={styles.searchResultMacroText}>P: {item.protein}g</Text>
                        <Text style={styles.searchResultMacroText}>C: {item.carbs}g</Text>
                        <Text style={styles.searchResultMacroText}>F: {item.fat}g</Text>
                      </View>
                    </View>
                    <View style={styles.searchResultAction}>
                      <Text style={styles.searchResultCalories}>{item.calories} cal</Text>
                      <MaterialIcons name="add-circle" size={24} color={colors.primary} />
                    </View>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>
          </View>
        </View>
        </KeyboardAvoidingView>
      </Modal>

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
};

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
  desktopMealGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: ThemeTokens.spacing.md,
  },
  desktopMealGridItem: {
    flexBasis: '48%',
    flexGrow: 1,
    minWidth: 300,
  },
  desktopModalOverlay: {
    justifyContent: 'center',
    alignItems: 'center',
    padding: ThemeTokens.spacing.lg,
  },
  desktopModalContent: {
    maxWidth: 560,
    width: '100%',
    borderRadius: ThemeTokens.radius.xl,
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
  title: {
    ...ThemeTokens.textStyles.screenTitle,
    color: colors.text,
  },
  subtitle: {
    fontSize: ThemeTokens.typography.body,
    color: colors.textSecondary,
    marginTop: 4,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  profileImageWrap: {
    padding: 2,
    borderRadius: 99,
    borderWidth: 2,
    borderColor: colors.border,
  },
  dateSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.cardHighlight,
    borderRadius: ThemeTokens.radius.full,
    paddingVertical: 6,
    paddingHorizontal: 16,
    marginBottom: ThemeTokens.spacing.lg,
    alignSelf: 'flex-start',
  },
  dateButton: {
    padding: 4,
  },
  dateText: {
    fontSize: ThemeTokens.typography.body,
    fontWeight: '600',
    color: colors.text,
    marginHorizontal: 12,
  },
  summaryCard: {
    padding: ThemeTokens.spacing.lg,
    marginBottom: ThemeTokens.spacing.xl,
  },
  caloriesHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  caloriesLabel: {
    fontSize: 14,
    color: colors.textSecondary,
    fontWeight: '500',
    marginBottom: 4,
  },
  caloriesValue: {
    ...ThemeTokens.textStyles.stat,
    fontSize: 32,
    color: colors.text,
  },
  caloriesGoal: {
    fontSize: 16,
    color: colors.textSecondary,
    fontWeight: '600',
  },
  progressCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mainProgressTrack: {
    height: 8,
    backgroundColor: colors.track,
    borderRadius: 4,
    marginBottom: 20,
    overflow: 'hidden',
  },
  mainProgressFill: {
    height: '100%',
    borderRadius: 4,
  },
  macrosRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  macroPill: {
    flex: 1,
    backgroundColor: colors.cardHighlight,
    padding: 12,
    borderRadius: ThemeTokens.radius.md,
  },
  macroPillHeader: {
    marginBottom: 8,
  },
  macroPillLabel: {
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    marginBottom: 2,
  },
  macroPillValue: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.text,
  },
  macroPillGoal: {
    fontSize: 11,
    color: colors.textSecondary,
  },
  macroPillTrack: {
    height: 4,
    backgroundColor: colors.track,
    borderRadius: 2,
    overflow: 'hidden',
  },
  macroPillFill: {
    height: '100%',
    borderRadius: 2,
  },
  macroSplitSection: {
    marginTop: ThemeTokens.spacing.md,
    paddingTop: ThemeTokens.spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  macroSplitHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  macroSplitLabel: {
    ...ThemeTokens.textStyles.caption,
    color: colors.textSecondary,
    fontWeight: '600',
  },
  macroSplitLegend: {
    ...ThemeTokens.textStyles.caption,
    color: colors.textSecondary,
  },
  macroSplitTrack: {
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.track,
    flexDirection: 'row',
    overflow: 'hidden',
    gap: 2,
  },
  macroSplitSegment: {
    height: '100%',
    borderRadius: 2,
  },
  mealListHeader: {
    marginBottom: ThemeTokens.spacing.md,
  },
  sectionTitle: {
    ...ThemeTokens.textStyles.sectionTitle,
    color: colors.text,
  },
  mealList: {
    gap: ThemeTokens.spacing.md,
  },
  mealCard: {
    padding: ThemeTokens.spacing.md,
    marginBottom: 0,
  },
  mealHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  mealHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  mealIconBox: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mealName: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.text,
  },
  mealCalories: {
    fontSize: 15,
    fontWeight: '700',
  },
  foodList: {
    gap: 8,
  },
  foodItemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  foodItemInfo: {
    flex: 1,
    paddingRight: 12,
  },
  foodItemName: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.text,
    marginBottom: 2,
  },
  foodItemMeta: {
    fontSize: 13,
    color: colors.textSecondary,
  },
  deleteButton: {
    padding: 6,
  },
  emptyMeal: {
    paddingVertical: 12,
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  emptyMealText: {
    color: colors.textSecondary,
    fontSize: 13,
    fontStyle: 'italic',
  },
  fabContainer: {
    position: 'absolute',
    bottom: 92, // Above the compact bottom tab bar
    right: 20,
  },
  fabButton: {
    ...ThemeTokens.shadow.button,
  },
  bottomPadding: {
    height: 140, // Space for fab + tab bar
  },
  
  /* Modal Styles */
  keyboardAvoidingView: {
    flex: 1,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: colors.card,
    borderTopLeftRadius: ThemeTokens.radius.xl,
    borderTopRightRadius: ThemeTokens.radius.xl,
    padding: ThemeTokens.spacing.lg,
    paddingBottom: Platform.OS === 'ios' ? 34 : 20,
    maxHeight: '88%',
  },
  modalScrollContent: {
    paddingBottom: 24,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: ThemeTokens.typography.title,
    fontWeight: '700',
    color: colors.text,
  },
  closeIcon: {
    padding: 4,
    backgroundColor: colors.cardHighlight,
    borderRadius: 16,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 8,
    marginTop: 16,
  },
  sectionButtonsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  sectionPill: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: ThemeTokens.radius.full,
    backgroundColor: colors.cardHighlight,
    borderWidth: 1,
    borderColor: colors.border,
  },
  sectionPillActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  sectionPillText: {
    color: colors.textSecondary,
    fontWeight: '600',
  },
  sectionPillTextActive: {
    color: colors.onPrimary,
  },
  input: {
    backgroundColor: colors.cardHighlight,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: ThemeTokens.radius.md,
    padding: 16,
    color: colors.text,
    fontSize: 16,
  },
  searchContainer: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 8,
  },
  searchInputWrap: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.cardHighlight,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: ThemeTokens.radius.md,
    paddingHorizontal: 12,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 16,
    color: colors.text,
    fontSize: 16,
  },
  searchButton: {
    minWidth: 80,
    borderRadius: ThemeTokens.radius.md,
  },
  searchResults: {
    marginTop: 16,
    gap: 8,
  },
  searchResultItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: colors.cardHighlight,
    borderRadius: ThemeTokens.radius.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  searchResultInfo: {
    flex: 1,
  },
  searchResultName: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 4,
  },
  searchResultMacros: {
    flexDirection: 'row',
    gap: 8,
  },
  searchResultMacroText: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  searchResultAction: {
    alignItems: 'flex-end',
    gap: 4,
  },
  searchResultCalories: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.text,
  },
  errorText: {
    color: colors.error,
    marginTop: 8,
    textAlign: 'center',
  },
  loadingText: {
    color: colors.textSecondary,
    marginTop: 8,
    textAlign: 'center',
  },
});

export default NutritionScreen;
