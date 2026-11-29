import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { StyleProp, StyleSheet, Text, TouchableOpacity, View, ViewStyle } from 'react-native';
import { useThemeColors } from '../../hooks/useThemeColors';
import { useOptionalSidebar } from './SidebarProvider';

type IoniconsName = React.ComponentProps<typeof Ionicons>['name'];

type NavbarProps = {
  title: string;
  subtitle?: string;
  badgeText?: string;
  iconName?: IoniconsName;
  onIconPress?: () => void;
  leadingAction?: 'menu' | 'back' | 'none';
  onLeadingPress?: () => void;
  containerStyle?: StyleProp<ViewStyle>;
  variant?: 'card' | 'screen';
};

function HeaderRow({
  title,
  subtitle,
  showLeadingButton,
  leadingAction,
  handleLeadingPress,
  iconName,
  onIconPress,
  titleStyle,
  subtitleStyle,
  iconStyle,
  iconColor,
}: {
  title: string;
  subtitle?: string;
  showLeadingButton: boolean;
  leadingAction: 'menu' | 'back' | 'none';
  handleLeadingPress?: () => void;
  iconName?: IoniconsName;
  onIconPress?: () => void;
  titleStyle: object;
  subtitleStyle: object;
  iconStyle: object;
  iconColor: string;
}) {
  return (
    <View style={styles.row}>
      {showLeadingButton ? (
        <TouchableOpacity
          style={[styles.iconButton, styles.menuButton, iconStyle]}
          onPress={handleLeadingPress}
          activeOpacity={0.8}
        >
          <Ionicons
            name={leadingAction === 'back' ? 'arrow-back' : 'menu-outline'}
            size={leadingAction === 'back' ? 20 : 19}
            color={iconColor}
          />
        </TouchableOpacity>
      ) : null}

      <View style={styles.textWrap}>
        <Text style={[styles.title, titleStyle]} numberOfLines={1}>
          {title}
        </Text>
        {subtitle ? (
          <Text style={[styles.subtitle, subtitleStyle]} numberOfLines={2}>
            {subtitle}
          </Text>
        ) : null}
      </View>

      {iconName ? (
        <TouchableOpacity style={[styles.iconButton, iconStyle]} onPress={onIconPress} activeOpacity={0.8}>
          <Ionicons name={iconName} size={20} color={iconColor} />
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

export function Navbar({
  title,
  subtitle,
  badgeText,
  iconName,
  onIconPress,
  leadingAction = 'menu',
  onLeadingPress,
  containerStyle,
  variant = 'card',
}: NavbarProps) {
  const { colors, effectiveMode } = useThemeColors();
  const sidebar = useOptionalSidebar();
  const isDark = effectiveMode === 'dark';
  const showLeadingButton = leadingAction !== 'none';
  const handleLeadingPress = onLeadingPress ?? (leadingAction === 'menu' ? sidebar?.openSidebar : undefined);
  const isScreenVariant = variant === 'screen';
  const iconColor = isDark ? '#d1fae5' : '#166534';

  if (isScreenVariant) {
    return (
      <View
        style={[
          styles.wrapper,
          styles.screenWrapper,
          {
            backgroundColor: isDark ? 'rgba(16, 22, 17, 0.98)' : '#ffffff',
            borderBottomColor: isDark ? 'rgba(74, 222, 128, 0.18)' : 'rgba(34, 197, 94, 0.14)',
          },
          containerStyle,
        ]}
      >
        <View style={styles.screenInner}>
          <HeaderRow
            title={title}
            subtitle={subtitle}
            showLeadingButton={showLeadingButton}
            leadingAction={leadingAction}
            handleLeadingPress={handleLeadingPress}
            iconName={iconName}
            onIconPress={onIconPress}
            titleStyle={{ color: colors.text.primary, fontSize: 24, lineHeight: 30, fontWeight: '800' }}
            subtitleStyle={{ color: colors.text.secondary, fontSize: 12, lineHeight: 17, marginTop: 4 }}
            iconStyle={{
              width: 40,
              height: 40,
              borderRadius: 12,
              borderColor: isDark ? 'rgba(74, 222, 128, 0.24)' : 'rgba(34, 197, 94, 0.18)',
              backgroundColor: isDark ? 'rgba(34, 197, 94, 0.12)' : 'rgba(34, 197, 94, 0.08)',
            }}
            iconColor={iconColor}
          />
        </View>
      </View>
    );
  }

  return (
    <View
      style={[
        styles.wrapper,
        {
          borderColor: isDark ? 'rgba(34, 197, 94, 0.24)' : 'rgba(34, 197, 94, 0.16)',
        },
        containerStyle,
      ]}
    >
      <LinearGradient
        colors={
          isDark
            ? ['rgba(22, 27, 22, 0.98)', 'rgba(18, 24, 19, 0.95)', 'rgba(11, 15, 12, 0.95)']
            : ['#ffffff', '#f3fdf5', '#ebfdf1']
        }
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.gradient}
      >
        <View
          style={[
            styles.glow,
            {
              backgroundColor: isDark ? 'rgba(34, 197, 94, 0.16)' : 'rgba(34, 197, 94, 0.2)',
            },
          ]}
        />

        <HeaderRow
          title={title}
          subtitle={subtitle}
          showLeadingButton={showLeadingButton}
          leadingAction={leadingAction}
          handleLeadingPress={handleLeadingPress}
          iconName={iconName}
          onIconPress={onIconPress}
          titleStyle={{ color: colors.text.primary }}
          subtitleStyle={{ color: colors.text.secondary }}
          iconStyle={{}}
          iconColor={iconColor}
        />

        {badgeText ? (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{badgeText}</Text>
          </View>
        ) : null}
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginHorizontal: 12,
    marginTop: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderRadius: 24,
    overflow: 'hidden',
  },
  screenWrapper: {
    marginHorizontal: 0,
    marginTop: 0,
    marginBottom: 12,
    borderWidth: 0,
    borderBottomWidth: 1,
    borderRadius: 0,
  },
  gradient: {
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 14,
    position: 'relative',
  },
  glow: {
    position: 'absolute',
    width: 150,
    height: 150,
    borderRadius: 80,
    right: -45,
    top: -65,
  },
  screenInner: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 12,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  textWrap: {
    flex: 1,
    paddingHorizontal: 12,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    lineHeight: 34,
  },
  subtitle: {
    marginTop: 2,
    fontSize: 13,
    fontWeight: '500',
    lineHeight: 18,
  },
  iconButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(34, 197, 94, 0.25)',
    backgroundColor: 'rgba(34, 197, 94, 0.12)',
  },
  menuButton: {
    flexShrink: 0,
  },
  badge: {
    alignSelf: 'flex-start',
    marginTop: 10,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(34, 197, 94, 0.35)',
    backgroundColor: 'rgba(34, 197, 94, 0.16)',
  },
  badgeText: {
    color: '#22C55E',
    fontSize: 12,
    fontWeight: '700',
  },
});
