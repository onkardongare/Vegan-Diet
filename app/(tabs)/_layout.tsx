import { mealFonts } from '../../constants/mealStyle';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs } from 'expo-router';
import { useThemeColors } from '../../hooks/useThemeColors';

const tabs = [
  { name: 'index', title: 'Find', icon: 'search' },
  { name: 'plan', title: 'Plan', icon: 'calendar-outline' },
  { name: 'favorites', title: 'Saved', icon: 'bookmark-outline' },
  { name: 'profile', title: 'More', icon: 'ellipsis-horizontal' },
] as const;

export default function TabLayout() {
  const { colors } = useThemeColors();

  return (
    <Tabs screenOptions={{
      headerShown: false,
      tabBarActiveTintColor: colors.action,
      tabBarInactiveTintColor: colors.text.secondary,
      tabBarStyle: { backgroundColor: colors.surface, borderTopColor: colors.border },
      tabBarHideOnKeyboard: true,
      tabBarLabelStyle: { fontFamily: mealFonts.semibold },
    }}>
      {tabs.map(({ name, title, icon }) => (
        <Tabs.Screen key={name} name={name} options={{
          title,
          tabBarIcon: ({ color, size }) => <Ionicons name={icon} color={color} size={size} />,
        }} />
      ))}
    </Tabs>
  );
}
