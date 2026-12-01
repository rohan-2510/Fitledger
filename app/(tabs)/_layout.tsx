import { useColorScheme } from "@/hooks/use-color-scheme";
import { useResponsive } from "@/hooks/use-responsive";
import { Ionicons } from '@expo/vector-icons';
import { Tabs, useRouter } from 'expo-router';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { DesktopSidebar } from '../../components/DesktopSidebar';
import { ProfileModal } from '../../components/ProfileModal';
import { Colors } from '../../constants/Colors';
import { useAuth } from '../../context/AuthContext';

export default function TabLayout() {
  const [modalVisible, setModalVisible] = React.useState(false);
  const router = useRouter();
  const { isLoggedIn, user, signOut } = useAuth();
  const { showSidebar, isTablet } = useResponsive();
  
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
    <View style={[{ flex: 1, backgroundColor: colors.background }, showSidebar && styles.desktopShell]}>
      {showSidebar && (
        <DesktopSidebar
          compact={isTablet}
          onOpenProfile={() => setModalVisible(true)}
        />
      )}
      <View style={styles.contentArea}>
        <Tabs
          screenOptions={{
            tabBarActiveTintColor: colors.tabIconSelected,
            tabBarInactiveTintColor: colors.tabIconDefault,
            headerShown: false,
            tabBarStyle: showSidebar
              ? { display: 'none' }
              : {
                  position: 'absolute',
                  bottom: 16,
                  left: 16,
                  right: 16,
                  backgroundColor: colors.tabBar,
                  borderWidth: 1,
                  borderColor: colors.border,
                  borderTopWidth: 1,
                  borderRadius: 20,
                  height: 60,
                  paddingBottom: 0,
                  elevation: 4,
                  shadowColor: '#000',
                  shadowOffset: { width: 0, height: 4 },
                  shadowOpacity: theme === 'dark' ? 0.16 : 0.06,
                  shadowRadius: 12,
                },
            tabBarItemStyle: {
              paddingVertical: 4,
              borderRadius: 16,
            },
            tabBarLabelStyle: {
              fontSize: 11,
              fontWeight: '600',
              marginBottom: 4,
            },
          }}
        >
        <Tabs.Screen
          name="index"
          options={{
            title: 'Dashboard',
            tabBarIcon: ({ color, focused }) => (
              <Ionicons name={focused ? 'grid' : 'grid-outline'} size={22} color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="nutrition"
          options={{
            title: 'Nutrition',
            tabBarIcon: ({ color, focused }) => (
              <Ionicons name={focused ? 'restaurant' : 'restaurant-outline'} size={22} color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="expense"
          options={{
            title: 'Expense',
            tabBarIcon: ({ color, focused }) => (
              <Ionicons name={focused ? 'wallet' : 'wallet-outline'} size={22} color={color} />
            ),
          }}
        />
      </Tabs>
      </View>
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

const styles = StyleSheet.create({
  desktopShell: {
    flexDirection: 'row',
  },
  contentArea: {
    flex: 1,
    minWidth: 0,
  },
});
