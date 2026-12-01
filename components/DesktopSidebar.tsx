import { Colors } from '@/constants/Colors';
import { ThemeTokens } from '@/constants/ThemeTokens';
import { useAuth } from '@/context/AuthContext';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import { usePathname, useRouter } from 'expo-router';
import React from 'react';
import { Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { ProfileImageDisplay } from './ProfileImageDisplay';
import { ThemeToggle } from './ThemeToggle';

interface DesktopSidebarProps {
  onOpenProfile: () => void;
  compact?: boolean;
}

const NAV_ITEMS = [
  { name: 'index', href: '/(tabs)', matchPaths: ['/', '/index'], label: 'Dashboard', icon: 'grid-outline' as const, activeIcon: 'grid' as const },
  { name: 'nutrition', href: '/(tabs)/nutrition', matchPaths: ['/nutrition'], label: 'Nutrition', icon: 'restaurant-outline' as const, activeIcon: 'restaurant' as const },
  { name: 'expense', href: '/(tabs)/expense', matchPaths: ['/expense'], label: 'Expenses', icon: 'wallet-outline' as const, activeIcon: 'wallet' as const },
];

export const DesktopSidebar: React.FC<DesktopSidebarProps> = ({
  onOpenProfile,
  compact = false,
}) => {
  const router = useRouter();
  const pathname = usePathname();
  const theme = useColorScheme() ?? 'dark';
  const colors = Colors[theme];
  const { user, isLoggedIn } = useAuth();

  const webClickable = Platform.OS === 'web' ? ({ cursor: 'pointer', userSelect: 'none' } as const) : undefined;

  return (
    <View
      style={[
        styles.sidebar,
        {
          width: compact ? 200 : 248,
          backgroundColor: colors.backgroundSecondary,
          borderRightColor: colors.border,
        },
      ]}
    >
      {/* Brand Header */}
      <View style={styles.brandRow}>
        <View style={[styles.brandIcon, { backgroundColor: colors.primaryMuted }]}>
          <MaterialIcons name="fitness-center" size={20} color={colors.primary} />
        </View>
        <View>
          <Text style={[styles.brandTitle, { color: colors.text }]}>FitLedger</Text>
          <Text style={[styles.brandSub, { color: colors.textSecondary }]}>Health & Finance</Text>
        </View>
      </View>

      {/* Navigation Links */}
      <View style={styles.navList}>
        {NAV_ITEMS.map((item) => {
          const isActive = item.matchPaths.includes(pathname);
          return (
            <TouchableOpacity
              key={item.name}
              onPress={() => router.push(item.href as never)}
              activeOpacity={0.75}
              accessibilityRole="button"
              style={[
                styles.navItem,
                isActive && { backgroundColor: colors.primaryMuted },
                webClickable,
              ]}
            >
              <Ionicons
                name={isActive ? item.activeIcon : item.icon}
                size={20}
                color={isActive ? colors.primary : colors.textSecondary}
              />
              <Text
                style={[
                  styles.navLabel,
                  { color: isActive ? colors.primary : colors.textSecondary },
                  isActive && styles.navLabelActive,
                ]}
              >
                {item.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Footer: Theme & Account */}
      <View style={[styles.footer, { borderTopColor: colors.border }]}>
        <TouchableOpacity
          onPress={onOpenProfile}
          activeOpacity={0.75}
          accessibilityRole="button"
          style={[styles.profileBtn, webClickable]}
        >
          <ProfileImageDisplay size={36} profileImageUrl={user?.profile_image_url} />
          <View style={styles.profileTextWrap}>
            <Text style={[styles.profileName, { color: colors.text }]} numberOfLines={1}>
              {isLoggedIn ? user?.name || user?.username || 'Account' : 'Guest'}
            </Text>
            <Text style={[styles.profileHint, { color: colors.textSecondary }]} numberOfLines={1}>
              {isLoggedIn ? 'Profile & Settings' : 'Sign in'}
            </Text>
          </View>
        </TouchableOpacity>
        <ThemeToggle size={18} style={{ width: 38, height: 38, borderRadius: 19 }} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  sidebar: {
    height: '100%',
    borderRightWidth: 1,
    paddingHorizontal: ThemeTokens.spacing.md,
    paddingVertical: ThemeTokens.spacing.lg,
    justifyContent: 'space-between',
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 8,
    marginBottom: ThemeTokens.spacing.xl,
  },
  brandIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandTitle: {
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  brandSub: {
    fontSize: 11,
    fontWeight: '500',
  },
  navList: {
    flex: 1,
    gap: 6,
  },
  navItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: ThemeTokens.radius.md,
  },
  navLabel: {
    fontSize: 15,
    fontWeight: '600',
  },
  navLabelActive: {
    fontWeight: '700',
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: ThemeTokens.spacing.md,
    borderTopWidth: 1,
    gap: 8,
  },
  profileBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  profileTextWrap: {
    flex: 1,
  },
  profileName: {
    fontSize: 14,
    fontWeight: '700',
  },
  profileHint: {
    fontSize: 11,
  },
});
