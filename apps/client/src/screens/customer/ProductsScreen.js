import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

const ProductsScreen = () => {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>Products List Screen</Text>
      <Text style={styles.subtext}>Displays filtered products by category</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F9FAFB' },
  text: { fontSize: 20, fontWeight: 'bold', color: '#1F2937' },
  subtext: { fontSize: 14, color: '#6B7280', marginTop: 8 }
});

export default ProductsScreen;
