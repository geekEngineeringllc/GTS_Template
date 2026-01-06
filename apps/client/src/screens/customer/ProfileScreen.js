import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { useAuth } from '../../context/AuthContext';

const ProfileScreen = ({ navigation }) => {
  const { user, logout } = useAuth();

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        <Card>
          <Text style={styles.label}>Name</Text>
          <Text style={styles.value}>{user?.first_name} {user?.last_name}</Text>
        </Card>

        <Card>
          <Text style={styles.label}>Email</Text>
          <Text style={styles.value}>{user?.email}</Text>
        </Card>

        <Button
          title="My Orders"
          onPress={() => navigation.navigate('Orders')}
          variant="outline"
          style={styles.button}
        />

        <Button
          title="Logout"
          onPress={logout}
          variant="danger"
          style={styles.button}
        />
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB' },
  content: { padding: 16 },
  label: { fontSize: 12, color: '#6B7280', marginBottom: 4 },
  value: { fontSize: 16, color: '#1F2937', fontWeight: '500' },
  button: { marginTop: 8 }
});

export default ProfileScreen;
