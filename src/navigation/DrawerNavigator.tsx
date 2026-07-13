import React, { useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, useWindowDimensions, Platform } from 'react-native';
import { createDrawerNavigator, DrawerContentComponentProps, DrawerContentScrollView } from '@react-navigation/drawer';
import { MainScreen } from '../features/home/MainScreen';
import { SettingsScreen } from '../features/settings/SettingsScreen';
import { useTheme } from '../theme/useTheme';
import { triggerHaptic } from '../utils/haptics';

const Drawer = createDrawerNavigator();

const CustomDrawerContent = (props: DrawerContentComponentProps) => {
  const { colors, fonts } = useTheme();
  
  const currentRouteName = props.state.routeNames[props.state.index];

  const handleNavigate = useCallback((routeName: string) => {
    triggerHaptic('impactLight');
    props.navigation.navigate(routeName);
  }, [props.navigation]);

  return (
    <DrawerContentScrollView {...props} style={[styles.drawerContainer, { backgroundColor: colors.surface }]}>
      <View style={styles.header}>
        <Text style={[styles.wordmarkIcon, { color: colors.textPrimary }]}>✦</Text>
        <Text style={[styles.wordmark, { color: colors.textPrimary, fontFamily: fonts.display }]}>sofi</Text>
      </View>
      
      <View style={[styles.divider, { backgroundColor: colors.border }]} />

      <View style={styles.menuItems}>
        {['Main', 'Settings'].map((routeName) => {
          const isFocused = currentRouteName === routeName;
          const label = routeName === 'Main' ? 'Intelligence Feed' : 'Aesthetics & Settings';
          return (
            <TouchableOpacity
              key={routeName}
              onPress={() => handleNavigate(routeName)}
              activeOpacity={0.7}
              style={[
                styles.menuItem,
                isFocused ? { backgroundColor: colors.background, borderColor: colors.border } : { borderColor: 'transparent' }
              ]}
            >
              {isFocused && <View style={[styles.activeIndicator, { backgroundColor: colors.primary }]} />}
              <Text style={[
                styles.menuLabel, 
                { color: isFocused ? colors.textPrimary : colors.textSecondary, fontFamily: fonts.sans, fontWeight: isFocused ? '600' : '400' }
              ]}>
                {label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <View style={{ flex: 1 }} />
      <View style={styles.footer}>
        <Text style={[styles.footerText, { color: colors.textTertiary, fontFamily: fonts.sans }]}>
          SOFI V2.0
        </Text>
      </View>
    </DrawerContentScrollView>
  );
};

export const DrawerNavigator = () => {
  const { width } = useWindowDimensions();

  return (
    <Drawer.Navigator
      drawerContent={(props) => <CustomDrawerContent {...props} />}
      screenOptions={{
        headerShown: false,
        drawerType: width >= 768 ? 'permanent' : 'slide',
        drawerStyle: {
          width: Math.min(width * 0.75, 300),
          borderRightWidth: 1,
          borderRightColor: 'rgba(0,0,0,0.05)'
        },
        swipeEdgeWidth: width, // Allow swiping from anywhere
      }}
    >
      <Drawer.Screen name="Main" component={MainScreen} />
      <Drawer.Screen name="Settings" component={SettingsScreen} />
    </Drawer.Navigator>
  );
};

const styles = StyleSheet.create({
  drawerContainer: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: Platform.OS === 'ios' ? 20 : 40,
    paddingBottom: 24,
    gap: 8,
  },
  wordmarkIcon: {
    fontSize: 20,
  },
  wordmark: {
    fontSize: 28,
    fontWeight: '400',
    letterSpacing: -1,
  },
  divider: {
    height: 1,
    marginHorizontal: 20,
    marginBottom: 20,
  },
  menuItems: {
    paddingHorizontal: 12,
    gap: 8,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  activeIndicator: {
    width: 4,
    height: 18,
    borderRadius: 2,
    marginRight: 10,
  },
  menuLabel: {
    fontSize: 15,
  },
  footer: {
    padding: 24,
    marginTop: 40,
  },
  footerText: {
    fontSize: 10,
    letterSpacing: 2,
    textTransform: 'uppercase',
  }
});
