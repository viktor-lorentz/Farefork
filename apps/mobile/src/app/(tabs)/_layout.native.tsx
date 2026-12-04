import { NativeTabs } from 'expo-router/native-tabs';
import type { AndroidSymbol, SFSymbol } from 'expo-symbols';
import { Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { NativeTabBarClearanceContext } from '@/design/layout';
import { useTheme } from '@/design/theme';
import { tabs, type TabName } from '@/features/navigation/tabs';

const symbols: Record<TabName, { sf: SFSymbol; selected: SFSymbol; md: AndroidSymbol }> = {
  index: { sf: 'house', selected: 'house.fill', md: 'home' },
  deals: { sf: 'tag', selected: 'tag.fill', md: 'sell' },
  favorites: { sf: 'heart', selected: 'heart.fill', md: 'favorite' },
  alerts: { sf: 'bell', selected: 'bell.fill', md: 'notifications' },
  profile: { sf: 'person', selected: 'person.fill', md: 'person' },
};

const IOS_TAB_BAR_HEIGHT = 58;
const ANDROID_TAB_BAR_HEIGHT = 80;

export default function NativeTabsLayout() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const clearance =
    insets.bottom + (Platform.OS === 'ios' ? IOS_TAB_BAR_HEIGHT : ANDROID_TAB_BAR_HEIGHT);
  return (
    <NativeTabBarClearanceContext value={clearance}>
      <NativeTabs
        tintColor={colors.accentText}
        iconColor={colors.textSecondary}
        indicatorColor={colors.accentSoft}
        backgroundColor={Platform.OS === 'android' ? colors.surface : undefined}
        minimizeBehavior="onScrollDown"
        sidebarAdaptable
      >
        {tabs.map((tab) => {
          const symbol = symbols[tab.name];
          return (
            <NativeTabs.Trigger
              key={tab.name}
              name={tab.name}
              disableAutomaticContentInsets
              contentStyle={{ backgroundColor: colors.background }}
            >
              <NativeTabs.Trigger.Icon
                sf={{ default: symbol.sf, selected: symbol.selected }}
                md={symbol.md}
              />
              <NativeTabs.Trigger.Label>{tab.title}</NativeTabs.Trigger.Label>
            </NativeTabs.Trigger>
          );
        })}
      </NativeTabs>
    </NativeTabBarClearanceContext>
  );
}
