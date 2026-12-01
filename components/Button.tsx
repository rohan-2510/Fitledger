import { useColorScheme } from "@/hooks/use-color-scheme";
import React from 'react';
import { ActivityIndicator, Platform, StyleProp, StyleSheet, Text, TextStyle, TouchableOpacity, View, ViewStyle } from 'react-native';
import { Colors } from '../constants/Colors';
import { ThemeTokens } from '../constants/ThemeTokens';

type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'text';
type ButtonSize = 'sm' | 'md' | 'lg';

type ButtonProps = {
  title: string;
  onPress: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
  disabled?: boolean;
  loading?: boolean;
  icon?: React.ReactNode;
};

export const Button: React.FC<ButtonProps> = ({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  style,
  textStyle,
  disabled = false,
  loading = false,
  icon,
}) => {
  const theme = useColorScheme() ?? 'dark';
  const colors = Colors[theme];

  const getButtonStyle = (): ViewStyle => {
    switch (variant) {
      case 'primary':
        return { backgroundColor: colors.primary, ...ThemeTokens.shadow.button };
      case 'secondary':
        return { backgroundColor: colors.lightGray };
      case 'outline':
        return { backgroundColor: 'transparent', borderWidth: 1.5, borderColor: colors.border };
      case 'text':
        return { backgroundColor: 'transparent', paddingHorizontal: ThemeTokens.spacing.sm };
      default:
        return { backgroundColor: colors.primary, ...ThemeTokens.shadow.button };
    }
  };

  const getSizeStyle = (): ViewStyle => {
    switch (size) {
      case 'sm':
        return styles.sizeSm;
      case 'lg':
        return styles.sizeLg;
      case 'md':
      default:
        return styles.sizeMd;
    }
  };

  const getTextStyle = (): TextStyle => {
    switch (variant) {
      case 'primary':
        return { ...ThemeTokens.textStyles.button, color: colors.onPrimary, fontWeight: '700' };
      case 'secondary':
        return { ...ThemeTokens.textStyles.button, color: colors.text };
      case 'outline':
        return { ...ThemeTokens.textStyles.button, color: colors.text };
      case 'text':
        return { ...ThemeTokens.textStyles.button, color: colors.primary };
      default:
        return { ...ThemeTokens.textStyles.button, color: colors.onPrimary, fontWeight: '700' };
    }
  };

  return (
    <TouchableOpacity
      style={[
        styles.button,
        getButtonStyle(),
        getSizeStyle(),
        disabled && styles.disabledButton,
        Platform.OS === 'web' && {
          cursor: disabled || loading ? 'auto' : 'pointer',
          userSelect: 'none',
        },
        style,
      ]}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.7}
      accessibilityRole="button"
      accessibilityState={{ disabled: disabled || loading }}
    >
      {loading ? (
        <ActivityIndicator color={variant === 'primary' ? colors.onPrimary : colors.primary} />
      ) : (
        <>
          {icon && <View style={styles.iconContainer}>{icon}</View>}
          <Text style={[getTextStyle(), textStyle]}>{title}</Text>
        </>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: ThemeTokens.radius.md,
  },
  sizeSm: {
    paddingVertical: ThemeTokens.spacing.xs,
    paddingHorizontal: ThemeTokens.spacing.md,
    minHeight: ThemeTokens.dimensions.buttonHeightSm,
  },
  sizeMd: {
    paddingVertical: ThemeTokens.spacing.sm,
    paddingHorizontal: ThemeTokens.spacing.lg,
    minHeight: ThemeTokens.dimensions.buttonHeightMd,
  },
  sizeLg: {
    paddingVertical: ThemeTokens.spacing.md,
    paddingHorizontal: ThemeTokens.spacing.xl,
    minHeight: ThemeTokens.dimensions.buttonHeightLg,
  },
  disabledButton: {
    opacity: 0.5,
  },
  iconContainer: {
    marginRight: 8,
  },
});
