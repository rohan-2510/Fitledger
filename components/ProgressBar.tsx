import { useColorScheme } from "@/hooks/use-color-scheme";
import React from 'react';
import { StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { Colors } from '../constants/Colors';
import { ThemeTokens } from '../constants/ThemeTokens';

type ProgressBarProps = {
  progress: number; // 0 to 1
  color?: string;
  trackColor?: string;
  height?: number;
  showPercentage?: boolean;
  style?: StyleProp<ViewStyle>;
};

export const ProgressBar: React.FC<ProgressBarProps> = ({
  progress,
  color,
  trackColor,
  height = 8,
  showPercentage = false,
  style,
}) => {
  const theme = useColorScheme() ?? 'dark';
  const colors = Colors[theme];
  const barColor = color || colors.primary;
  const emptyTrackColor = trackColor || colors.track || colors.lightGray;

  const progressWidth = Math.min(Math.max(progress, 0), 1) * 100;

  return (
    <View
      style={[styles.container, { height, backgroundColor: emptyTrackColor, borderRadius: height / 2 }, style]}
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: Math.round(progressWidth) }}
    >
      <View style={[styles.progressBar, { width: `${progressWidth}%`, backgroundColor: barColor, borderRadius: height / 2 }]} />
      {showPercentage && (
        <Text style={[styles.percentageText, { color: colors.text }]}>
          {Math.round(progress * 100)}%
        </Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    borderRadius: ThemeTokens.radius.md,
    overflow: 'hidden',
    flexDirection: 'row',
    alignItems: 'center',
  },
  progressBar: {
    height: '100%',
    borderRadius: ThemeTokens.radius.md,
  },
  percentageText: {
    position: 'absolute',
    right: 8,
    fontSize: 12,
    fontWeight: '600',
  },
});
