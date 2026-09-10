import { useColorScheme } from "@/hooks/use-color-scheme";
import React from 'react';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { Colors } from '../constants/Colors';
import { ThemeTokens } from '../constants/ThemeTokens';

type CardProps = {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  noPadding?: boolean;
};

export const Card: React.FC<CardProps> = ({ children, style, noPadding = false }) => {
  const theme = useColorScheme() ?? 'dark';
  const colors = Colors[theme];

  return (
    <View 
      style={[
        styles.card, 
        { backgroundColor: colors.card, borderColor: colors.border },
        noPadding && styles.noPadding, 
        style
      ]}
    >
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: ThemeTokens.radius.lg,
    padding: ThemeTokens.spacing.lg,
    marginBottom: ThemeTokens.spacing.md,
    borderWidth: 1,
    ...ThemeTokens.shadow.card,
  },
  noPadding: {
    padding: 0,
  }
});
