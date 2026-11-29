import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import { usePathname, useRouter } from 'expo-router';
import React from 'react';
import {
  Animated,
  Easing,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useThemeColors } from '../../hooks/useThemeColors';

type SidebarContextValue = {
  openSidebar: () => void;
  closeSidebar: () => void;
  isOpen: boolean;
};

const SidebarContext = React.createContext<SidebarContextValue | null>(null);

const SIDEBAR_WIDTH = 308;

const MENU_ITEMS = [
  { label: 'Home', route: '/(tabs)', icon: 'leaf-outline' },
  { label: 'My Plan', route: '/(tabs)/plan', icon: 'calendar-outline' },
  { label: 'Saved Recipes', route: '/(tabs)/favorites', icon: 'bookmark-outline' },
  { label: 'Profile', route: '/(tabs)/profile', icon: 'person-outline' },
] as const;

export function SidebarProvider({ children }: { children: React.ReactNode }) {
  const { colors, effectiveMode } = useThemeColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const pathname = usePathname();
  const [isOpen, setIsOpen] = React.useState(false);
  const translateX = React.useRef(new Animated.Value(-SIDEBAR_WIDTH)).current;
  const overlayOpacity = React.useRef(new Animated.Value(0)).current;

  const closeSidebar = React.useCallback(() => {
    Animated.parallel([
      Animated.timing(translateX, {
        toValue: -SIDEBAR_WIDTH,
        duration: 240,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(overlayOpacity, {
        toValue: 0,
        duration: 220,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
    ]).start(({ finished }) => {
      if (finished) {
        setIsOpen(false);
      }
    });
  }, [overlayOpacity, translateX]);

  const openSidebar = React.useCallback(() => {
    setIsOpen(true);
    Animated.parallel([
      Animated.timing(translateX, {
        toValue: 0,
        duration: 300,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(overlayOpacity, {
        toValue: 1,
        duration: 260,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
    ]).start();
  }, [overlayOpacity, translateX]);

  React.useEffect(() => {
    closeSidebar();
  }, [closeSidebar, pathname]);

  const contextValue = React.useMemo(
    () => ({
      openSidebar,
      closeSidebar,
      isOpen,
    }),
    [closeSidebar, isOpen, openSidebar]
  );

  const panelBackground =
    effectiveMode === 'dark' ? 'rgba(14, 19, 15, 0.98)' : 'rgba(251, 255, 252, 0.98)';

  return (
    <SidebarContext.Provider value={contextValue}>
      <View style={styles.root}>
        {children}

        <View pointerEvents={isOpen ? 'auto' : 'none'} style={StyleSheet.absoluteFill}>
          <Animated.View style={[styles.overlay, { opacity: overlayOpacity }]}>
            <Pressable style={StyleSheet.absoluteFill} onPress={closeSidebar} />
          </Animated.View>

          <Animated.View
            style={[
              styles.sidebar,
              {
                paddingTop: insets.top + 20,
                paddingBottom: Math.max(insets.bottom, 20),
                backgroundColor: panelBackground,
                borderColor:
                  effectiveMode === 'dark' ? 'rgba(34, 197, 94, 0.16)' : 'rgba(34, 197, 94, 0.14)',
                transform: [{ translateX }],
              },
            ]}
          >
            <LinearGradient
              colors={
                effectiveMode === 'dark'
                  ? ['rgba(34, 197, 94, 0.14)', 'rgba(34, 197, 94, 0.04)', 'transparent']
                  : ['rgba(34, 197, 94, 0.16)', 'rgba(34, 197, 94, 0.05)', 'transparent']
              }
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.heroGlow}
            />

            <View style={styles.headerRow}>
              <View style={styles.brandWrap}>
                <View style={styles.logoBadge}>
                  <Text style={styles.logoText}>V</Text>
                </View>
                <View style={styles.brandText}>
                  <Text style={[styles.brandTitle, { color: colors.text.primary }]}>Vegan Diet</Text>
                  <Text style={[styles.brandSubtitle, { color: colors.text.secondary }]}>
                    Meals, habits, and impact
                  </Text>
                </View>
              </View>

              <TouchableOpacity
                activeOpacity={0.8}
                onPress={closeSidebar}
                style={[
                  styles.closeButton,
                  {
                    backgroundColor:
                      effectiveMode === 'dark' ? 'rgba(34, 197, 94, 0.12)' : 'rgba(34, 197, 94, 0.1)',
                  },
                ]}
              >
                <Ionicons name="close-outline" size={20} color={effectiveMode === 'dark' ? '#dcfce7' : '#166534'} />
              </TouchableOpacity>
            </View>

            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.content}
            >
              <View
                style={[
                  styles.calloutCard,
                  {
                    backgroundColor:
                      effectiveMode === 'dark' ? 'rgba(255, 255, 255, 0.03)' : 'rgba(255, 255, 255, 0.78)',
                    borderColor:
                      effectiveMode === 'dark' ? 'rgba(34, 197, 94, 0.18)' : 'rgba(34, 197, 94, 0.16)',
                  },
                ]}
              >
                <Text style={[styles.calloutEyebrow, { color: '#22C55E' }]}>Daily focus</Text>
                <Text style={[styles.calloutTitle, { color: colors.text.primary }]}>
                  Keep your plant-powered streak moving.
                </Text>
                <Text style={[styles.calloutBody, { color: colors.text.secondary }]}>
                  Jump between meals, saved recipes, and profile settings without leaving the flow.
                </Text>
              </View>

              <View style={styles.menuList}>
                {MENU_ITEMS.map((item) => {
                  const isActive =
                    item.route === '/(tabs)'
                      ? pathname === '/(tabs)' || pathname === '/'
                      : pathname === item.route;

                  return (
                    <TouchableOpacity
                      key={item.route}
                      activeOpacity={0.82}
                      onPress={() => {
                        router.push(item.route);
                        closeSidebar();
                      }}
                      style={[
                        styles.menuItem,
                        {
                          backgroundColor: isActive
                            ? effectiveMode === 'dark'
                              ? 'rgba(34, 197, 94, 0.14)'
                              : 'rgba(34, 197, 94, 0.1)'
                            : 'transparent',
                          borderColor: isActive
                            ? 'rgba(34, 197, 94, 0.28)'
                            : effectiveMode === 'dark'
                              ? 'rgba(255, 255, 255, 0.06)'
                              : 'rgba(17, 24, 39, 0.05)',
                        },
                      ]}
                    >
                      <View style={styles.menuLeft}>
                        <View
                          style={[
                            styles.menuIconWrap,
                            {
                              backgroundColor: isActive
                                ? 'rgba(34, 197, 94, 0.18)'
                                : effectiveMode === 'dark'
                                  ? 'rgba(255, 255, 255, 0.04)'
                                  : 'rgba(17, 24, 39, 0.04)',
                            },
                          ]}
                        >
                          <Ionicons
                            name={item.icon}
                            size={18}
                            color={isActive ? '#22C55E' : effectiveMode === 'dark' ? '#d1d5db' : '#4b5563'}
                          />
                        </View>
                        <Text style={[styles.menuLabel, { color: colors.text.primary }]}>{item.label}</Text>
                      </View>

                      <Ionicons
                        name="chevron-forward"
                        size={18}
                        color={isActive ? '#22C55E' : effectiveMode === 'dark' ? '#6b7280' : '#9ca3af'}
                      />
                    </TouchableOpacity>
                  );
                })}
              </View>
            </ScrollView>
          </Animated.View>
        </View>
      </View>
    </SidebarContext.Provider>
  );
}

export function useSidebar() {
  const context = React.useContext(SidebarContext);

  if (!context) {
    throw new Error('useSidebar must be used within SidebarProvider');
  }

  return context;
}

export function useOptionalSidebar() {
  return React.useContext(SidebarContext);
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(3, 7, 18, 0.42)',
  },
  sidebar: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: SIDEBAR_WIDTH,
    borderRightWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 8, height: 0 },
    shadowOpacity: 0.2,
    shadowRadius: 18,
    elevation: 24,
    overflow: 'hidden',
  },
  heroGlow: {
    position: 'absolute',
    top: -80,
    right: -40,
    width: 220,
    height: 220,
    borderRadius: 110,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
  },
  brandWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    paddingRight: 12,
  },
  logoBadge: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: '#22C55E',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoText: {
    color: '#ffffff',
    fontSize: 20,
    fontWeight: '800',
  },
  brandText: {
    marginLeft: 12,
    flex: 1,
  },
  brandTitle: {
    fontSize: 20,
    fontWeight: '800',
  },
  brandSubtitle: {
    marginTop: 2,
    fontSize: 13,
    fontWeight: '500',
  },
  closeButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    paddingHorizontal: 18,
    paddingTop: 22,
    paddingBottom: 12,
  },
  calloutCard: {
    borderWidth: 1,
    borderRadius: 24,
    padding: 18,
  },
  calloutEyebrow: {
    fontSize: 12,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  calloutTitle: {
    marginTop: 10,
    fontSize: 22,
    lineHeight: 28,
    fontWeight: '800',
  },
  calloutBody: {
    marginTop: 8,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '500',
  },
  menuList: {
    marginTop: 18,
    gap: 10,
  },
  menuItem: {
    borderWidth: 1,
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 13,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  menuLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    paddingRight: 12,
  },
  menuIconWrap: {
    width: 38,
    height: 38,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  menuLabel: {
    fontSize: 16,
    fontWeight: '700',
  },
});
