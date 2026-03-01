import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AppCard } from './AppCard';
import { ThemedText } from './ThemedText';

interface StatsCardProps {
  icon: string;
  count: number;
  label: string;
  color: string;
  backgroundColor: string;
}

export const StatsCard: React.FC<StatsCardProps> = ({
  icon,
  count,
  label,
  color,
  backgroundColor,
}) => {
  return (
    <AppCard 
      style={[styles.container, { backgroundColor }]} 
      padding={20} 
      borderRadius={24} 
      variant="flat"
    >
      <View style={styles.iconWrap}>
        <MaterialIcons name={icon as any} size={24} color={color} />
      </View>
      <ThemedText type="h1" weight="extraBold">{count}</ThemedText>
      <ThemedText type="subtext" style={styles.label}>{label}</ThemedText>
    </AppCard>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.6)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  label: {
    marginTop: 2,
    fontWeight: '500',
  },
});
