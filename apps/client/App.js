/**
 * Shop Platform Mobile/Web App
 *
 * Copyright (c) 2024-2025 Geek Engineering LLC / Geek Tech Solutions (GTS)
 * All Rights Reserved - Proprietary and Confidential
 *
 * This software is part of the GTS Apprenticeship Program.
 * Unauthorized copying, distribution, or use is strictly prohibited.
 *
 * For licensing information, see LICENSE file.
 */

import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { AuthProvider } from './src/context/AuthContext';
import { RoleNavigator } from './src/navigation/RoleNavigator';

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <AuthProvider>
        <RoleNavigator />
        <StatusBar style="auto" />
      </AuthProvider>
    </GestureHandlerRootView>
  );
}
