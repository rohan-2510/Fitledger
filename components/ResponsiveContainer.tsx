import React from 'react';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { useResponsive } from '../hooks/use-responsive';

interface ResponsiveContainerProps {
  children: React.ReactNode;
  maxWidth?: number;
  style?: StyleProp<ViewStyle>;
}

/**
 * Centers content with a responsive maxWidth on tablet/desktop while
 * remaining full-width on mobile viewports.
 */
export const ResponsiveContainer: React.FC<ResponsiveContainerProps> = ({
  children,
  maxWidth,
  style,
}) => {
  const { isWide, contentMaxWidth } = useResponsive();
  const resolvedMaxWidth = maxWidth ?? contentMaxWidth;

  return (
    <View
      style={[
        styles.container,
        isWide && { maxWidth: resolvedMaxWidth, alignSelf: 'center' },
        style,
      ]}
    >
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
});
