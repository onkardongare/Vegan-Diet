import { StyleSheet, Text } from 'react-native';
import { mealFonts } from '../../constants/mealStyle';
import { RealmProvider } from '../../db/RealmProvider';
import { useThemeColors } from '../../hooks/useThemeColors';
import { useUserProfile } from '../../hooks/useUserProfile';

function ProfileName() {
  const { profile } = useUserProfile();
  const { colors } = useThemeColors();
  const name = profile?.name.trim();
  return name ? <Text style={[styles.greeting, { color: colors.action }]}>Hello, {name}</Text> : null;
}

export default function StoredProfileGreeting() {
  return (
    <RealmProvider>
      <ProfileName />
    </RealmProvider>
  );
}

const styles = StyleSheet.create({
  greeting: { fontFamily: mealFonts.semibold, fontSize: 16, marginBottom: 2 },
});
