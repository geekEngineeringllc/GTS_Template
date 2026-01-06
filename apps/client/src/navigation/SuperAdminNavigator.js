import React from 'react';
import { createDrawerNavigator } from '@react-navigation/drawer';
import { createStackNavigator } from '@react-navigation/stack';

import PlatformDashboardScreen from '../screens/superadmin/PlatformDashboardScreen';
import TenantsScreen from '../screens/superadmin/TenantsScreen';
import TenantDetailScreen from '../screens/superadmin/TenantDetailScreen';
import CreateTenantScreen from '../screens/superadmin/CreateTenantScreen';

const Drawer = createDrawerNavigator();
const Stack = createStackNavigator();

const TenantsStack = () => (
  <Stack.Navigator>
    <Stack.Screen name="TenantsList" component={TenantsScreen} options={{ title: 'Tenants' }} />
    <Stack.Screen name="TenantDetail" component={TenantDetailScreen} options={{ title: 'Tenant Details' }} />
    <Stack.Screen name="CreateTenant" component={CreateTenantScreen} options={{ title: 'Create Tenant' }} />
  </Stack.Navigator>
);

const SuperAdminNavigator = () => {
  return (
    <Drawer.Navigator>
      <Drawer.Screen name="PlatformDashboard" component={PlatformDashboardScreen} options={{ title: 'Dashboard' }} />
      <Drawer.Screen name="Tenants" component={TenantsStack} />
    </Drawer.Navigator>
  );
};

export default SuperAdminNavigator;
