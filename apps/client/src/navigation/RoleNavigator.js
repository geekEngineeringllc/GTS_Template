import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { useAuth } from '../context/AuthContext';
import { Loading } from '../components/Loading';

import LoginScreen from '../screens/auth/LoginScreen';
import RegisterScreen from '../screens/auth/RegisterScreen';
import CustomerNavigator from './CustomerNavigator';
import AdminNavigator from './AdminNavigator';
import SuperAdminNavigator from './SuperAdminNavigator';

const Stack = createStackNavigator();

export const RoleNavigator = () => {
  const { user, loading, isAuthenticated } = useAuth();

  if (loading) {
    return <Loading />;
  }

  if (!isAuthenticated) {
    return (
      <NavigationContainer>
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          <Stack.Screen name="Login" component={LoginScreen} />
          <Stack.Screen name="Register" component={RegisterScreen} />
        </Stack.Navigator>
      </NavigationContainer>
    );
  }

  const isSuperAdmin = user.roles.some(r => r.name === 'SUPERADMIN');
  const isAdmin = user.roles.some(r => r.name === 'ADMIN');
  const isManager = user.roles.some(r => r.name === 'MANAGER');
  const isEmployee = user.roles.some(r => r.name === 'EMPLOYEE');

  if (isSuperAdmin) {
    return (
      <NavigationContainer>
        <SuperAdminNavigator />
      </NavigationContainer>
    );
  }

  if (isAdmin || isManager || isEmployee) {
    return (
      <NavigationContainer>
        <AdminNavigator />
      </NavigationContainer>
    );
  }

  return (
    <NavigationContainer>
      <CustomerNavigator />
    </NavigationContainer>
  );
};
