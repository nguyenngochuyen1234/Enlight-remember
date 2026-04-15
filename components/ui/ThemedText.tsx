import { COLORS } from '@/app/themes/colors';
import React from 'react';
import { StyleSheet, Text, TextProps } from 'react-native';

interface ThemedTextProps extends TextProps {
  type?: 'h1' | 'h2' | 'h3' | 'body' | 'caption' | 'label' | 'subtext';
  weight?: 'normal' | 'medium' | 'semibold' | 'bold' | 'extraBold';
  color?: string;
  align?: 'auto' | 'left' | 'right' | 'center' | 'justify';
}

export const ThemedText: React.FC<ThemedTextProps> = ({
  style,
  type = 'body',
  weight = 'normal',
  color,
  align,
  ...rest
}) => {
  const textStyle = [
    styles.base,
    styles[type],
    { fontWeight: getFontWeight(weight) },
    color ? { color } : null,
    align ? { textAlign: align } : null,
    style,
    
  ];

  return <Text style={textStyle} {...rest} />;
};

const getFontWeight = (weight: string): "normal" | "bold" | "100" | "200" | "300" | "400" | "500" | "600" | "700" | "800" | "900" => {
  switch (weight) {
    case 'medium': return '500';
    case 'semibold': return '600';
    case 'bold': return '700';
    case 'extraBold': return '800';
    default: return '400';
  }
};


const styles = StyleSheet.create({
  base: {
    color: COLORS.text,
  },
  h1: {
    fontSize: 28,
    lineHeight: 34,
  },
  h2: {
    fontSize: 22,
    lineHeight: 28,
  },
  h3: {
    fontSize: 18,
    lineHeight: 24,
  },
  body: {
    fontSize: 16,
    lineHeight: 22,
  },
  label: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  subtext: {
    fontSize: 14,
    lineHeight: 18,
    color: COLORS.textMuted,
  },
  caption: {
    fontSize: 12,
    lineHeight: 16,
    color: COLORS.textMuted,
  },
});
