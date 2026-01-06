import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

const CouponsScreen = () => {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>Coupons Management</Text>
      <Text style={styles.subtext}>Create and manage discount coupons</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F9FAFB' },
  text: { fontSize: 20, fontWeight: 'bold', color: '#1F2937' },
  subtext: { fontSize: 14, color: '#6B7280', marginTop: 8 }
});

export default CouponsScreen;
