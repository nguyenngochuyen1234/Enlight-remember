import { COLORS } from '@/app/themes/colors';
import React from 'react';
import { StyleSheet, View, ViewProps } from 'react-native';

interface AppCardProps extends ViewProps {
  variant?: 'elevated' | 'outlined' | 'flat' | 'filled';
  borderRadius?: number;
  padding?: number;
}

export const AppCard: React.FC<AppCardProps> = ({
  children,
  style,
  variant = 'elevated',
  borderRadius = 24,
  padding = 20,
  ...rest
}) => {
  const cardStyle = [
    styles.base,
    styles[variant],
    { borderRadius, padding },
    style,
  ];

  return (
    <View style={cardStyle} {...rest}>
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  base: {
    backgroundColor: COLORS.white,
    overflow: 'hidden',
  },
  elevated: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 10,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#F3F4F6',
  },
  outlined: {
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  filled: {
    backgroundColor: COLORS.grayLight,
  },
  flat: {},
});
