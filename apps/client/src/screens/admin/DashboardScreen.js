import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { Card } from '../../components/Card';
import { Button } from '../../components/Button';
import { useAuth } from '../../context/AuthContext';

const DashboardScreen = () => {
  const { user, logout } = useAuth();

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Dashboard</Text>
        <Text style={styles.subtitle}>Welcome, {user?.first_name}!</Text>

        <Card>
          <Text style={styles.cardTitle}>Shop Overview</Text>
          <Text style={styles.stat}>Total Orders: 0</Text>
          <Text style={styles.stat}>Total Products: 0</Text>
          <Text style={styles.stat}>Revenue: $0.00</Text>
        </Card>

        <Card>
          <Text style={styles.cardTitle}>Role: {user?.roles?.[0]?.name}</Text>
          <Text style={styles.cardDesc}>You have access to shop management features</Text>
        </Card>

        <Button title="Logout" onPress={logout} variant="danger" />
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB' },
  content: { padding: 16 },
  title: { fontSize: 28, fontWeight: 'bold', color: '#1F2937', marginBottom: 8 },
  subtitle: { fontSize: 16, color: '#6B7280', marginBottom: 24 },
  cardTitle: { fontSize: 18, fontWeight: '600', color: '#1F2937', marginBottom: 12 },
  cardDesc: { fontSize: 14, color: '#6B7280' },
  stat: { fontSize: 14, color: '#374151', marginBottom: 8 }
});

export default DashboardScreen;
