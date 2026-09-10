import { useColorScheme } from "@/hooks/use-color-scheme";
import { MaterialIcons } from '@expo/vector-icons';
import { Tabs, useRouter } from 'expo-router';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { ProfileModal } from '../../components/ProfileModal';
import { Colors } from '../../constants/Colors';
import { useAuth } from '../../context/AuthContext';

export default function TabLayout() {
  const [modalVisible, setModalVisible] = React.useState(false);
  const router = useRouter();
  const { isLoggedIn, user, signOut } = useAuth();
  
  const theme = useColorScheme() ?? 'dark';
  const colors = Colors[theme];

  const handleLogin = () => {
    setModalVisible(false);
    router.push('/login' as never);
  };
  const handleCreateAccount = () => {
    setModalVisible(false);
    router.push('/register' as never);
  };

  const handleModalClose = () => {
    setModalVisible(false);
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <Tabs
        screenOptions={{
          tabBarActiveTintColor: colors.tabIconSelected,
          tabBarInactiveTintColor: colors.tabIconDefault,
          headerShown: false,
          tabBarStyle: {
            position: 'absolute',
            bottom: 24,
            left: 24,
            right: 24,
            backgroundColor: colors.tabBar,
            borderWidth: 1,
            borderColor: colors.border,
            borderTopWidth: 1,
            borderRadius: 32,
            height: 64,
            paddingBottom: 0,
            elevation: 10,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 10 },
            shadowOpacity: theme === 'dark' ? 0.3 : 0.08,
            shadowRadius: 20,
          },
          tabBarItemStyle: {
            padding: 4,
            borderRadius: 32,
          },
          tabBarLabelStyle: {
            fontSize: 12,
            fontWeight: '600',
            marginBottom: 6,
          },
        }}
      >
        <Tabs.Screen
          name="index"
          options={{
            title: 'Dashboard',
            tabBarIcon: ({ color }) => (
              <MaterialIcons name="dashboard" size={24} color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="nutrition"
          options={{
            title: 'Nutrition',
            tabBarIcon: ({ color }) => (
              <MaterialIcons name="restaurant" size={24} color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="expense"
          options={{
            title: 'Expense',
            tabBarIcon: ({ color }) => (
              <MaterialIcons name="attach-money" size={24} color={color} />
            ),
          }}
        />
      </Tabs>
      <ProfileModal
        key={isLoggedIn ? `profile-modal-${user?.id}` : 'profile-modal-logged-out'}
        isVisible={modalVisible}
        onClose={handleModalClose}
        onLogin={handleLogin}
        onCreateAccount={handleCreateAccount}
        isLoggedIn={isLoggedIn}
        user={user}
        onSignOut={signOut}
      />
    </View>
  );
}

const styles = StyleSheet.create({});
