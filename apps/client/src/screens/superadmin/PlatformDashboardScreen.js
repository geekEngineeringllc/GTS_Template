import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { Card } from '../../components/Card';
import { Button } from '../../components/Button';
import { useAuth } from '../../context/AuthContext';

const PlatformDashboardScreen = () => {
  const { user, logout } = useAuth();

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Platform Dashboard</Text>
        <Text style={styles.subtitle}>SuperAdmin - Geek Tech Solutions</Text>

        <Card>
          <Text style={styles.cardTitle}>Platform Statistics</Text>
          <Text style={styles.stat}>Total Tenants: 0</Text>
          <Text style={styles.stat}>Active Tenants: 0</Text>
          <Text style={styles.stat}>Total Users: 0</Text>
          <Text style={styles.stat}>Total Revenue: $0.00</Text>
        </Card>

        <Card>
          <Text style={styles.cardTitle}>Logged in as</Text>
          <Text style={styles.cardDesc}>{user?.email}</Text>
          <Text style={styles.cardDesc}>Role: SUPERADMIN</Text>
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
  cardDesc: { fontSize: 14, color: '#6B7280', marginBottom: 4 },
  stat: { fontSize: 14, color: '#374151', marginBottom: 8 }
});

export default PlatformDashboardScreen;
