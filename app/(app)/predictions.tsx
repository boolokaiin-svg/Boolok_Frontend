import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../../context/ThemeContext';

export default function PredictionsScreen() {
  const { theme } = useTheme();
  return (
    <View style={[styles.container, { backgroundColor: theme.surfaceContainerLowest }]}>
      <Text style={{ color: theme.onSurface, fontSize: 22, fontWeight: '700', textAlign: 'center' }}>Market Predictions</Text>
      <Text style={{ color: theme.onSurface, fontSize: 16, marginTop: 16, textAlign: 'center' }}>Not available yet</Text>
      <Text style={{ color: theme.onSurfaceVariant, lineHeight: 22, marginTop: 8, textAlign: 'center', maxWidth: 480 }}>
        Market forecasts are not currently available. No price, growth or timing predictions are provided.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 }
});
