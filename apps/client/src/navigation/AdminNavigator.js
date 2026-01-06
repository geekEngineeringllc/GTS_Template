import React from 'react';
import { createDrawerNavigator } from '@react-navigation/drawer';
import { createStackNavigator } from '@react-navigation/stack';

import DashboardScreen from '../screens/admin/DashboardScreen';
import ProductsManageScreen from '../screens/admin/ProductsManageScreen';
import ProductFormScreen from '../screens/admin/ProductFormScreen';
import OrdersManageScreen from '../screens/admin/OrdersManageScreen';
import OrderDetailManageScreen from '../screens/admin/OrderDetailManageScreen';
import CategoriesScreen from '../screens/admin/CategoriesScreen';
import UsersScreen from '../screens/admin/UsersScreen';
import CouponsScreen from '../screens/admin/CouponsScreen';
import SettingsScreen from '../screens/admin/SettingsScreen';

const Drawer = createDrawerNavigator();
const Stack = createStackNavigator();

const ProductsStack = () => (
  <Stack.Navigator>
    <Stack.Screen name="ProductsList" component={ProductsManageScreen} options={{ title: 'Products' }} />
    <Stack.Screen name="ProductForm" component={ProductFormScreen} options={{ title: 'Product Form' }} />
  </Stack.Navigator>
);

const OrdersStack = () => (
  <Stack.Navigator>
    <Stack.Screen name="OrdersList" component={OrdersManageScreen} options={{ title: 'Orders' }} />
    <Stack.Screen name="OrderDetailManage" component={OrderDetailManageScreen} options={{ title: 'Order Details' }} />
  </Stack.Navigator>
);

const AdminNavigator = () => {
  return (
    <Drawer.Navigator>
      <Drawer.Screen name="Dashboard" component={DashboardScreen} />
      <Drawer.Screen name="ProductsManage" component={ProductsStack} options={{ title: 'Products' }} />
      <Drawer.Screen name="OrdersManage" component={OrdersStack} options={{ title: 'Orders' }} />
      <Drawer.Screen name="Categories" component={CategoriesScreen} />
      <Drawer.Screen name="Users" component={UsersScreen} />
      <Drawer.Screen name="Coupons" component={CouponsScreen} />
      <Drawer.Screen name="Settings" component={SettingsScreen} />
    </Drawer.Navigator>
  );
};

export default AdminNavigator;
