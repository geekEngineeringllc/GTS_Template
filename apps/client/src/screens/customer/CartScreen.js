import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Button } from '../../components/Button';

const CartScreen = ({ navigation }) => {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>Shopping Cart</Text>
      <Text style={styles.subtext}>Cart items, quantity controls, and total</Text>
      <Button title="Proceed to Checkout" onPress={() => {}} style={styles.button} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F9FAFB', padding: 20 },
  text: { fontSize: 20, fontWeight: 'bold', color: '#1F2937' },
  subtext: { fontSize: 14, color: '#6B7280', marginTop: 8, marginBottom: 20 },
  button: { marginTop: 16, width: '100%' }
});

export default CartScreen;
