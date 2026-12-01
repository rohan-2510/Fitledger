import { useColorScheme } from "@/hooks/use-color-scheme";
import { useResponsive } from "@/hooks/use-responsive";
import { db } from '@/utils/firebase';
import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';
import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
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

interface ExpenseData {
  id: string;
  description: string;
  category: string;
  amount: number;
  date: string; // ISO date string
  user_id: string;
}

interface Category {
  id: string;
  name: string;
  icon: keyof typeof MaterialIcons.glyphMap;
  color: string;
}

const BASE_EXPENSE_CATEGORIES: Omit<Category, 'color'>[] = [
  { id: 'food', name: 'Food', icon: 'restaurant' },
  { id: 'supplements', name: 'Supplements', icon: 'local-drink' },
  { id: 'equipment', name: 'Equipment', icon: 'fitness-center' },
  { id: 'clothing', name: 'Clothing', icon: 'checkroom' },
  { id: 'membership', name: 'Membership', icon: 'card-membership' },
  { id: 'services', name: 'Services', icon: 'room-service' },
  { id: 'other', name: 'Other', icon: 'add-circle' },
];

export default function ExpenseScreen() {
  const router = useRouter();
  const { user, isLoggedIn, signOut, triggerDashboardRefresh } = useAuth();
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState('all');
  const [expenses, setExpenses] = useState<ExpenseData[]>([]);
  const [allExpenses, setAllExpenses] = useState<ExpenseData[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [isProfileModalVisible, setIsProfileModalVisible] = useState(false);
  const [monthlyBudget, setMonthlyBudget] = useState(0);
  const [editBudgetModalVisible, setEditBudgetModalVisible] = useState(false);
  const [newBudget, setNewBudget] = useState('');
  const [selectedDate, setSelectedDate] = useState(new Date());

  // Form state
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [expenseDate, setExpenseDate] = useState(new Date());

  const theme = useColorScheme() ?? 'dark';
  const colors = Colors[theme];
  const styles = useMemo(() => getStyles(colors), [colors]);
  const expenseCategories: Category[] = useMemo(() => {
    const colorMap: Record<string, string> = {
      food: colors.error,
      supplements: colors.primary,
      equipment: colors.info,
      clothing: colors.warning,
      membership: colors.secondary,
      services: colors.success,
      other: colors.gray,
    };
    return BASE_EXPENSE_CATEGORIES.map((cat) => ({
      ...cat,
      color: colorMap[cat.id] || colors.gray,
    }));
  }, [colors]);
  const { isWide, isDesktop, isLargeDesktop, showSidebar } = useResponsive();
  const useTwoColumns = isDesktop || isLargeDesktop;
  const webClickable = Platform.OS === 'web' ? ({ cursor: 'pointer', userSelect: 'none' } as const) : undefined;

  useEffect(() => {
    if (user?.monthly_budget) {
      setMonthlyBudget(user.monthly_budget);
    }
  }, [user?.monthly_budget]);

  useEffect(() => {
    if (!isLoggedIn) {
      setSelectedDate(new Date());
      setSelectedCategoryFilter('all');
      setExpenses([]);
      setAllExpenses([]);
      setDescription('');
      setAmount('');
      setSelectedCategory(null);
      setExpenseDate(new Date());
      setModalVisible(false);
      setIsProfileModalVisible(false);
      setMonthlyBudget(0);
      setEditBudgetModalVisible(false);
      setNewBudget('');
    }
  }, [isLoggedIn]);

  useEffect(() => {
    if (user?.id && isLoggedIn) {
      loadExpenses();
    } else {
      setExpenses([]);
    }
  }, [user?.id, isLoggedIn, selectedDate]);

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

  const loadExpenses = async () => {
    if (!user?.id) return;
    setLoading(true);
    try {
      const expenseDocRef = doc(db, "expense", user.id);
      const expenseDocSnap = await getDoc(expenseDocRef);
      if (expenseDocSnap.exists()) {
        const data = expenseDocSnap.data();
        setMonthlyBudget(data.monthly_budget || 0);
        const expensesArray = Array.isArray(data.expenses) ? data.expenses : [];
        const expensesWithIds = expensesArray.map((expense: any, index: number) => {
          if (!expense.id) {
            return { ...expense, id: `${user.id}_${index}_fallback_${Date.now()}` };
          }
          return expense;
        });

        const hasNewIds = expensesWithIds.some((expense, index) => expense.id !== expensesArray[index]?.id);
        if (hasNewIds) await updateDoc(expenseDocRef, { expenses: expensesWithIds });

        const allExpensesData: ExpenseData[] = expensesWithIds.map((expense: any, index: number) => ({
          id: expense.id || `${user.id}_${index}`,
          ...expense,
        }));
        setAllExpenses(allExpensesData);

        const selectedDateStr = selectedDate.toISOString().split('T')[0];
        const filteredExpenses = expensesWithIds.filter((expense: any) => expense.date === selectedDateStr);
        setExpenses(filteredExpenses);
      } else {
        setExpenses([]);
        setAllExpenses([]);
      }
    } catch (error: any) {
      console.error('Error loading expenses:', error);
      Alert.alert('Error', 'Failed to load expenses.');
      setExpenses([]);
      setAllExpenses([]);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setDescription('');
    setAmount('');
    setSelectedCategory(null);
    setExpenseDate(new Date());
  };

  const openModal = () => {
    resetForm();
    setModalVisible(true);
  };

  const saveExpense = async () => {
    if (!user?.id) { Alert.alert('Error', 'Please log in to save expenses.'); return; }
    if (!description.trim() || !amount.trim() || !selectedCategory) { Alert.alert('Error', 'Please fill in all required fields.'); return; }
    const parsedAmount = parseFloat(amount);
    if (isNaN(parsedAmount) || parsedAmount <= 0) { Alert.alert('Error', 'Please enter a valid amount.'); return; }

    try {
      const expenseData = {
        id: `${user.id}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        description: description.trim(),
        amount: parsedAmount,
        category: selectedCategory,
        date: expenseDate.toISOString().split('T')[0],
      };

      const expenseDocRef = doc(db, "expense", user.id);
      const expenseDocSnap = await getDoc(expenseDocRef);

      if (expenseDocSnap.exists()) {
        const prevData = expenseDocSnap.data();
        const updatedExpenses = Array.isArray(prevData.expenses) ? [...prevData.expenses, expenseData] : [expenseData];
        await updateDoc(expenseDocRef, { expenses: updatedExpenses });
      } else {
        await setDoc(expenseDocRef, { expenses: [expenseData] });
      }

      setModalVisible(false);
      resetForm();
      await loadExpenses();
      triggerDashboardRefresh();
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to save expense.');
    }
  };

  const handleSaveBudget = async () => {
    const parsedBudget = parseFloat(newBudget);
    if (isNaN(parsedBudget) || parsedBudget <= 0) { Alert.alert('Error', 'Please enter a valid positive number for the budget.'); return; }
    try {
      const expenseDocRef = doc(db, "expense", user?.id || '');
      const expenseDocSnap = await getDoc(expenseDocRef);
      if (expenseDocSnap.exists()) {
        await updateDoc(expenseDocRef, { monthly_budget: parsedBudget });
      } else {
        await setDoc(expenseDocRef, { monthly_budget: parsedBudget, expenses: [] });
      }
      setMonthlyBudget(parsedBudget);
      setEditBudgetModalVisible(false);
      setNewBudget('');
      triggerDashboardRefresh();
    } catch (error: any) {
      Alert.alert('Error', 'Failed to save budget.');
    }
  };

  const deleteExpense = async (id: string) => {
    if (!user?.id) return;
    try {
      const expenseDocRef = doc(db, "expense", user.id);
      const expenseDocSnap = await getDoc(expenseDocRef);
      if (expenseDocSnap.exists()) {
        const prevData = expenseDocSnap.data();
        const expensesArray = Array.isArray(prevData.expenses) ? prevData.expenses : [];
        const updatedExpenses = expensesArray.filter((expense: any) => expense.id !== id);
        await updateDoc(expenseDocRef, { expenses: updatedExpenses });
        await loadExpenses();
      }
    } catch (error: any) {
      Alert.alert('Error', 'Failed to delete expense.');
    }
  };

  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();
  const monthlyExpenses = allExpenses.filter((expense) => {
    if (!expense.date) return false;
    const expenseDate = new Date(expense.date);
    return expenseDate.getMonth() === currentMonth && expenseDate.getFullYear() === currentYear;
  });

  const totalMonthlyExpenses = monthlyExpenses.reduce((sum, expense) => sum + (expense.amount || 0), 0);
  const monthlyBudgetUsed = monthlyBudget > 0 ? (totalMonthlyExpenses / monthlyBudget) * 100 : 0;
  const isOverBudget = monthlyBudgetUsed > 100;

  const totalExpenses = expenses.reduce((sum, expense) => sum + (expense.amount || 0), 0);

  const filteredExpenses = expenses.filter((expense) => {
    if (selectedCategoryFilter === 'all') return true;
    const categoryName = expenseCategories.find(cat => cat.id === selectedCategoryFilter)?.name;
    return expense.category?.toLowerCase() === categoryName?.toLowerCase();
  });

  const getCategoryColor = (category: string) => {
    const cat = expenseCategories.find((c) => c?.name?.toLowerCase() === category?.toLowerCase());
    return cat ? cat.color : colors.primary;
  };

  const getCategoryIcon = (category: string) => {
    const cat = expenseCategories.find((c) => c?.name?.toLowerCase() === category?.toLowerCase());
    return cat ? cat.icon : 'help-outline';
  };

  const handleLogin = () => { setIsProfileModalVisible(false); router.push('/login' as never); };
  const handleCreateAccount = () => { setIsProfileModalVisible(false); router.push('/register' as never); };

  const renderExpenseItem = ({ item }: { item: any }) => (
    <View style={styles.expenseItem}>
      <View style={[styles.expenseIcon, { backgroundColor: getCategoryColor(item.category) + '20' }]}>
        <MaterialIcons name={getCategoryIcon(item.category)} size={20} color={getCategoryColor(item.category)} />
      </View>
      <View style={styles.expenseInfo}>
        <Text style={styles.expenseTitle} numberOfLines={1}>{item.description}</Text>
        <Text style={styles.expenseCategory}>{item.category}</Text>
      </View>
      <View style={styles.expenseAmountContainer}>
        <Text style={styles.expenseAmount}>₹{item.amount?.toLocaleString()}</Text>
      </View>
      <TouchableOpacity onPress={() => deleteExpense(item.id)} style={styles.deleteButton}>
        <MaterialIcons name="close" size={16} color={colors.textSecondary} />
      </TouchableOpacity>
    </View>
  );

  const budgetCardNode = (
    <Animated.View entering={FadeInDown.delay(100).springify()}>
      <Card style={styles.budgetCard}>
        <View style={styles.budgetHeader}>
          <View>
            <Text style={styles.budgetLabel}>Monthly Budget</Text>
            <Text style={[styles.budgetAmount, isOverBudget && { color: colors.error }]}>
              ₹{monthlyBudget.toLocaleString()}
            </Text>
          </View>
          <TouchableOpacity style={[styles.editPill, webClickable]} onPress={() => { setNewBudget(monthlyBudget.toString()); setEditBudgetModalVisible(true); }}>
            <MaterialIcons name="edit" size={14} color={colors.text} />
            <Text style={styles.editPillText}>Edit</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.progressContainer}>
          <View style={styles.progressHeaderRow}>
            <Text style={styles.progressText}>Spent: ₹{totalMonthlyExpenses.toLocaleString()}</Text>
            <Text style={[styles.progressText, isOverBudget && { color: colors.error }]}>{Math.min(monthlyBudgetUsed, 100).toFixed(0)}%</Text>
          </View>
          <View style={styles.progressBar}>
            <View
              style={[
                styles.progressFill,
                {
                  width: `${Math.min(monthlyBudgetUsed, 100)}%`,
                  backgroundColor: isOverBudget ? colors.error : colors.primary
                }
              ]}
            />
          </View>
        </View>

        {totalMonthlyExpenses > 0 && (() => {
          const currentMonthPrefix = `${selectedDate.getFullYear()}-${String(selectedDate.getMonth() + 1).padStart(2, '0')}`;
          const monthItems = allExpenses.filter((e) => e.date?.startsWith(currentMonthPrefix));
          const byCat: Record<string, number> = {};
          monthItems.forEach((e) => {
            const key = (e.category || 'Other').toLowerCase();
            byCat[key] = (byCat[key] || 0) + Number(e.amount || 0);
          });
          const breakdown = expenseCategories
            .map((cat) => ({ ...cat, total: byCat[cat.name.toLowerCase()] || 0 }))
            .filter((c) => c.total > 0)
            .sort((a, b) => b.total - a.total);
          if (breakdown.length === 0) return null;
          return (
            <View style={styles.breakdownSection}>
              <View style={styles.breakdownTrack}>
                {breakdown.map((cat) => (
                  <View
                    key={cat.id}
                    style={[
                      styles.breakdownSegment,
                      {
                        width: `${Math.max((cat.total / totalMonthlyExpenses) * 100, 2)}%`,
                        backgroundColor: cat.color,
                      },
                    ]}
                  />
                ))}
              </View>
              <View style={styles.breakdownLegend}>
                {breakdown.slice(0, 4).map((cat) => (
                  <View key={cat.id} style={styles.legendItem}>
                    <View style={[styles.legendDot, { backgroundColor: cat.color }]} />
                    <Text style={styles.legendText}>
                      {cat.name} ({Math.round((cat.total / totalMonthlyExpenses) * 100)}%)
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          );
        })()}
      </Card>
    </Animated.View>
  );

  const dateSelectorNode = (
    <Animated.View entering={FadeInDown.delay(200).springify()}>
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
  );

  const categoriesFilterNode = (
    <Animated.View entering={FadeInDown.delay(300).springify()}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>{useTwoColumns ? 'Filter by Category' : 'Transactions'}</Text>
      </View>
      {useTwoColumns ? (
        <View style={styles.desktopCategoriesWrap}>
          <TouchableOpacity
            style={[styles.categoryPill, selectedCategoryFilter === 'all' && styles.selectedCategoryPill, webClickable]}
            onPress={() => setSelectedCategoryFilter('all')}
          >
            <Text style={[styles.categoryPillText, selectedCategoryFilter === 'all' && styles.selectedCategoryPillText]}>All</Text>
          </TouchableOpacity>
          {expenseCategories.map((cat) => (
            <TouchableOpacity
              key={cat.id}
              style={[styles.categoryPill, selectedCategoryFilter === cat.id && styles.selectedCategoryPill, webClickable]}
              onPress={() => setSelectedCategoryFilter(cat.id)}
            >
              <MaterialIcons name={cat.icon as any} size={16} color={selectedCategoryFilter === cat.id ? colors.background : cat.color} />
              <Text style={[styles.categoryPillText, selectedCategoryFilter === cat.id && styles.selectedCategoryPillText]}>{cat.name}</Text>
            </TouchableOpacity>
          ))}
        </View>
      ) : (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoriesContainer}>
          <TouchableOpacity
            style={[styles.categoryPill, selectedCategoryFilter === 'all' && styles.selectedCategoryPill, webClickable]}
            onPress={() => setSelectedCategoryFilter('all')}
          >
            <Text style={[styles.categoryPillText, selectedCategoryFilter === 'all' && styles.selectedCategoryPillText]}>All</Text>
          </TouchableOpacity>
          {expenseCategories.map((cat) => (
            <TouchableOpacity
              key={cat.id}
              style={[styles.categoryPill, selectedCategoryFilter === cat.id && styles.selectedCategoryPill, webClickable]}
              onPress={() => setSelectedCategoryFilter(cat.id)}
            >
              <MaterialIcons name={cat.icon as any} size={16} color={selectedCategoryFilter === cat.id ? colors.background : cat.color} />
              <Text style={[styles.categoryPillText, selectedCategoryFilter === cat.id && styles.selectedCategoryPillText]}>{cat.name}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}
    </Animated.View>
  );

  const transactionsNode = (
    <Animated.View entering={FadeInDown.delay(400).springify()}>
      {useTwoColumns && (
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Transactions</Text>
        </View>
      )}
      <Card style={styles.transactionsCard} noPadding>
        {loading ? (
          <ActivityIndicator size="large" color={colors.primary} style={{ padding: 40 }} />
        ) : filteredExpenses.length > 0 ? (
          <View>
            {filteredExpenses.map((item: any, index) => (
              <View key={item?.id || item?.date || index}>
                {renderExpenseItem({ item })}
                {index < filteredExpenses.length - 1 && <View style={styles.separator} />}
              </View>
            ))}
          </View>
        ) : (
          <View style={styles.emptyState}>
            <MaterialIcons name="receipt-long" size={48} color={colors.border} />
            <Text style={styles.emptyStateText}>No transactions</Text>
            <Text style={styles.emptyStateSubtext}>No expenses logged for this date.</Text>
          </View>
        )}
      </Card>
    </Animated.View>
  );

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
              <Text style={styles.title}>Ledger</Text>
              <Text style={styles.subtitle}>Track your fitness expenses</Text>
            </View>
            {showSidebar ? (
              <Button
                title="Add Expense"
                onPress={openModal}
                size="sm"
                icon={<Ionicons name="add" size={20} color={colors.onPrimary} />}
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

          {useTwoColumns ? (
            <View style={styles.desktopGrid}>
              <View style={styles.desktopLeftCol}>
                {budgetCardNode}
                {dateSelectorNode}
                {categoriesFilterNode}
              </View>
              <View style={styles.desktopRightCol}>
                {transactionsNode}
              </View>
            </View>
          ) : (
            <>
              {budgetCardNode}
              {dateSelectorNode}
              {categoriesFilterNode}
              {transactionsNode}
            </>
          )}

          <View style={[styles.bottomPadding, showSidebar && { height: 48 }]} />
        </ResponsiveContainer>
      </ScrollView>

      {/* FAB (mobile / native) */}
      {!showSidebar && (
        <Animated.View entering={FadeInDown.delay(500).springify()} style={styles.fabContainer}>
          <Button
            title="Add Expense"
            onPress={openModal}
            style={styles.fabButton}
            icon={<Ionicons name="add" size={22} color={colors.onPrimary} />}
          />
        </Animated.View>
      )}

      {/* Add Expense Modal */}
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
                <Text style={styles.modalTitle}>New Expense</Text>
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
                <Text style={styles.inputLabel}>Description</Text>
              <TextInput
                style={styles.input}
                value={description}
                onChangeText={setDescription}
                placeholder="e.g. Gym Membership"
                placeholderTextColor={colors.placeholder}
              />

              <Text style={styles.inputLabel}>Amount (₹)</Text>
              <TextInput
                style={styles.input}
                value={amount}
                onChangeText={setAmount}
                keyboardType="numeric"
                placeholder="e.g. 500"
                placeholderTextColor={colors.placeholder}
              />

              <Text style={styles.inputLabel}>Category</Text>
              <View style={styles.categoryPickerWrap}>
                {expenseCategories.map((cat) => (
                  <TouchableOpacity
                    key={cat.id}
                    style={[styles.categorySelectPill, selectedCategory === cat.name && styles.categorySelectPillActive]}
                    onPress={() => setSelectedCategory(cat.name)}
                  >
                    <MaterialIcons name={cat.icon as any} size={16} color={selectedCategory === cat.name ? colors.background : cat.color} />
                    <Text style={[styles.categorySelectPillText, selectedCategory === cat.name && styles.categorySelectPillTextActive]}>{cat.name}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>

            <View style={styles.modalActions}>
              <Button title="Save Expense" onPress={saveExpense} style={{ flex: 1 }} />
            </View>
          </View>
        </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* Edit Budget Modal */}
      <Modal visible={editBudgetModalVisible} animationType="fade" transparent={true} onRequestClose={() => setEditBudgetModalVisible(false)}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.keyboardAvoidingView}
        >
          <View style={[styles.modalOverlay, { justifyContent: 'center', alignItems: 'center' }]}>
            <Pressable
              style={StyleSheet.absoluteFill}
              onPress={() => { Keyboard.dismiss(); setEditBudgetModalVisible(false); }}
            />
            <View style={[styles.dialogContent, isWide && styles.desktopDialogContent]}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Edit Budget</Text>
                <TouchableOpacity onPress={() => setEditBudgetModalVisible(false)} style={[styles.closeIcon, webClickable]}>
                  <MaterialIcons name="close" size={24} color={colors.textSecondary} />
                </TouchableOpacity>
              </View>
              <Text style={styles.inputLabel}>Monthly Limit (₹)</Text>
              <TextInput
                style={styles.input}
                value={newBudget}
                onChangeText={setNewBudget}
                keyboardType="numeric"
                placeholder="e.g. 5000"
                placeholderTextColor={colors.placeholder}
              />
              <Button title="Save" onPress={handleSaveBudget} style={{ marginTop: 24 }} />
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
}

const getStyles = (colors: any) => StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  scrollContent: { paddingHorizontal: ThemeTokens.spacing.lg, paddingTop: 48 },
  desktopScrollContent: { paddingHorizontal: ThemeTokens.spacing.xl, paddingTop: ThemeTokens.spacing.xl },
  desktopGrid: { flexDirection: 'row', gap: ThemeTokens.spacing.xl, alignItems: 'flex-start' },
  desktopLeftCol: { flex: 1, maxWidth: 420 },
  desktopRightCol: { flex: 1.5, minWidth: 0 },
  desktopCategoriesWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, paddingBottom: 16 },
  desktopModalOverlay: { justifyContent: 'center', alignItems: 'center', padding: ThemeTokens.spacing.lg },
  desktopModalContent: { maxWidth: 520, width: '100%', borderRadius: ThemeTokens.radius.xl },
  desktopDialogContent: { maxWidth: 420, width: '100%' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: ThemeTokens.spacing.lg },
  headerTextContainer: { flex: 1 },
  title: { ...ThemeTokens.textStyles.screenTitle, color: colors.text },
  subtitle: { ...ThemeTokens.textStyles.secondary, color: colors.textSecondary, marginTop: 4 },
  headerActions: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  profileImageWrap: { padding: 2, borderRadius: 99, borderWidth: 1.5, borderColor: colors.border },
  budgetCard: { padding: ThemeTokens.spacing.lg, marginBottom: ThemeTokens.spacing.lg, backgroundColor: colors.card },
  budgetHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14 },
  budgetLabel: { ...ThemeTokens.textStyles.label, color: colors.textSecondary, marginBottom: 4 },
  budgetAmount: { ...ThemeTokens.textStyles.stat, fontSize: 32, color: colors.text },
  breakdownSection: { marginTop: ThemeTokens.spacing.md, paddingTop: ThemeTokens.spacing.sm, borderTopWidth: 1, borderTopColor: colors.border },
  breakdownTrack: { height: 6, borderRadius: 3, backgroundColor: colors.track, flexDirection: 'row', overflow: 'hidden', gap: 2, marginBottom: 10 },
  breakdownSegment: { height: '100%', borderRadius: 2 },
  breakdownLegend: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  legendDot: { width: 7, height: 7, borderRadius: 4 },
  legendText: { ...ThemeTokens.textStyles.caption, color: colors.textSecondary },
  editPill: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.card, paddingHorizontal: 12, paddingVertical: 6, borderRadius: ThemeTokens.radius.full, borderWidth: 1, borderColor: colors.border, gap: 4 },
  editPillText: { fontSize: 12, fontWeight: '600', color: colors.text },
  progressContainer: { marginTop: 8 },
  progressHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  progressText: { fontSize: 13, color: colors.textSecondary, fontWeight: '500' },
  progressBar: { height: 8, backgroundColor: colors.track, borderRadius: 4, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 4 },
  dateSelector: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: colors.cardHighlight, borderRadius: ThemeTokens.radius.full, paddingVertical: 6, paddingHorizontal: 16, marginBottom: ThemeTokens.spacing.lg, alignSelf: 'flex-start' },
  dateButton: { padding: 4 },
  dateText: { fontSize: ThemeTokens.typography.body, fontWeight: '600', color: colors.text, marginHorizontal: 12 },
  sectionHeader: { marginBottom: ThemeTokens.spacing.md },
  sectionTitle: { fontSize: ThemeTokens.typography.headline, fontWeight: '700', color: colors.text },
  categoriesContainer: { paddingBottom: 16, gap: 8, paddingRight: 20 },
  categoryPill: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 10, borderRadius: ThemeTokens.radius.full, backgroundColor: colors.cardHighlight, borderWidth: 1, borderColor: colors.border, gap: 6 },
  selectedCategoryPill: { backgroundColor: colors.text, borderColor: colors.text },
  categoryPillText: { color: colors.textSecondary, fontWeight: '600', fontSize: 14 },
  selectedCategoryPillText: { color: colors.background },
  transactionsCard: { marginBottom: 20, overflow: 'hidden' },
  expenseItem: { flexDirection: 'row', alignItems: 'center', padding: ThemeTokens.spacing.md },
  expenseIcon: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  expenseInfo: { flex: 1, marginRight: 12 },
  expenseTitle: { fontSize: 16, fontWeight: '600', color: colors.text, marginBottom: 4 },
  expenseCategory: { fontSize: 13, color: colors.textSecondary },
  expenseAmountContainer: { alignItems: 'flex-end', marginRight: 12 },
  expenseAmount: { fontSize: 16, fontWeight: '700', color: colors.text },
  deleteButton: { padding: 4 },
  separator: { height: 1, backgroundColor: colors.border, marginLeft: 64 },
  emptyState: { padding: 40, alignItems: 'center', justifyContent: 'center' },
  emptyStateText: { fontSize: 16, fontWeight: '600', color: colors.text, marginTop: 12, marginBottom: 4 },
  emptyStateSubtext: { fontSize: 14, color: colors.textSecondary, textAlign: 'center' },
  fabContainer: { position: 'absolute', bottom: 92, right: 20 },
  fabButton: { ...ThemeTokens.shadow.button },
  bottomPadding: { height: 140 },

  /* Modal */
  keyboardAvoidingView: { flex: 1 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0, 0, 0, 0.7)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: colors.card, borderTopLeftRadius: ThemeTokens.radius.xl, borderTopRightRadius: ThemeTokens.radius.xl, padding: ThemeTokens.spacing.lg, paddingBottom: Platform.OS === 'ios' ? 34 : 20, maxHeight: '88%' },
  modalScrollContent: { paddingBottom: 24 },
  dialogContent: { backgroundColor: colors.card, borderRadius: ThemeTokens.radius.xl, padding: ThemeTokens.spacing.lg, margin: 24 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  modalTitle: { fontSize: ThemeTokens.typography.title, fontWeight: '700', color: colors.text },
  closeIcon: { padding: 4, backgroundColor: colors.cardHighlight, borderRadius: 16 },
  inputLabel: { fontSize: 14, fontWeight: '600', color: colors.text, marginBottom: 8, marginTop: 16 },
  input: { backgroundColor: colors.cardHighlight, borderWidth: 1, borderColor: colors.border, borderRadius: ThemeTokens.radius.md, padding: 16, color: colors.text, fontSize: 16 },
  categoryPickerWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 4 },
  categorySelectPill: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 10, borderRadius: ThemeTokens.radius.full, backgroundColor: colors.cardHighlight, borderWidth: 1, borderColor: colors.border, gap: 6 },
  categorySelectPillActive: { backgroundColor: colors.text, borderColor: colors.text },
  categorySelectPillText: { color: colors.textSecondary, fontWeight: '600', fontSize: 14 },
  categorySelectPillTextActive: { color: colors.background },
  modalActions: { marginTop: 24, paddingTop: 16, borderTopWidth: 1, borderTopColor: colors.border },
});
