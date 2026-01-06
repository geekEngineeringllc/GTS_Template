import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Button } from '../../components/Button';

const TenantsScreen = ({ navigation }) => {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>Tenants Management</Text>
      <Text style={styles.subtext}>View all shops, approve, suspend, manage</Text>
      <Button
        title="Create New Tenant"
        onPress={() => navigation.navigate('CreateTenant')}
        style={styles.button}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F9FAFB', padding: 20 },
  text: { fontSize: 20, fontWeight: 'bold', color: '#1F2937' },
  subtext: { fontSize: 14, color: '#6B7280', marginTop: 8, marginBottom: 20 },
  button: { width: '100%' }
});

export default TenantsScreen;
