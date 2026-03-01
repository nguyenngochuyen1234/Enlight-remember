import { COLORS } from '@/app/themes/colors';
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import React from 'react';
import {
    ActivityIndicator,
    Pressable,
    PressableProps,
    StyleSheet,
    Text,
    TextStyle,
    ViewStyle
} from 'react-native';

interface AppButtonProps extends PressableProps {
  title: string;
  type?: 'primary' | 'secondary' | 'outline' | 'error' | 'ghost';
  size?: 'small' | 'medium' | 'large';
  icon?: string;
  loading?: boolean;
  style?: ViewStyle | ViewStyle[];
  textStyle?: TextStyle | TextStyle[];
  iconPosition?: 'left' | 'right';
  borderRadius?: number;
}

export const AppButton: React.FC<AppButtonProps> = ({
  title,
  type = 'primary',
  size = 'medium',
  icon,
  loading = false,
  style,
  textStyle,
  iconPosition = 'left',
  borderRadius = 16,
  disabled,
  ...rest
}) => {
  const isOutline = type === 'outline';
  const isGhost = type === 'ghost';
  const isError = type === 'error';

  const containerStyle = [
    styles.base,
    styles[size],
    styles[type],
    { borderRadius },
    disabled && styles.disabled,
    style,
  ];

  const labelStyle = [
    styles.textBase,
    styles[`text_${size}`],
    (isOutline || isGhost) ? { color: COLORS.teal } : { color: COLORS.white },
    isError && !isOutline && !isGhost ? { color: COLORS.white } : null,
    isError && (isOutline || isGhost) ? { color: COLORS.error } : null,
    textStyle,
  ];

  const iconColor = (isOutline || isGhost) 
    ? (isError ? COLORS.error : COLORS.teal) 
    : COLORS.white;

  return (
    <Pressable
      style={({ pressed }) => [
        containerStyle,
        pressed && !disabled && styles.pressed
      ]}
      disabled={disabled || loading}
      {...rest}
    >
      {loading ? (
        <ActivityIndicator color={iconColor} size="small" />
      ) : (
        <>
          {icon && iconPosition === 'left' && (
            <MaterialIcons name={icon as any} size={styles[`text_${size}`].fontSize + 4} color={iconColor} style={styles.iconLeft} />
          )}
          <Text style={[labelStyle, { fontWeight: '700' }]}>{title}</Text>
          {icon && iconPosition === 'right' && (
            <MaterialIcons name={icon as any} size={styles[`text_${size}`].fontSize + 4} color={iconColor} style={styles.iconRight} />
          )}
        </>
      )}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.8,
    transform: [{ scale: 0.98 }],
  },
  disabled: {
    opacity: 0.5,
  },
  // Sizes
  small: {
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  medium: {
    paddingVertical: 14,
    paddingHorizontal: 24,
  },
  large: {
    paddingVertical: 18,
    paddingHorizontal: 32,
  },
  // Types
  primary: {
    backgroundColor: COLORS.teal,
  },
  secondary: {
    backgroundColor: COLORS.dark,
  },
  outline: {
    backgroundColor: 'transparent',
    borderWidth: 2,
    borderColor: COLORS.teal,
  },
  error: {
    backgroundColor: COLORS.error,
  },
  ghost: {
    backgroundColor: 'transparent',
  },
  // Text Styles
  textBase: {
    textAlign: 'center',
  },
  text_small: {
    fontSize: 14,
  },
  text_medium: {
    fontSize: 16,
  },
  text_large: {
    fontSize: 18,
  },
  // Icons
  iconLeft: {
    marginRight: 8,
  },
  iconRight: {
    marginLeft: 8,
  },
});
