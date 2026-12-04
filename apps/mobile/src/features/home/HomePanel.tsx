import {
  deliveryProviderIds,
  providerName,
  rideProviderIds,
  type ProviderId,
  type Vertical,
} from '@repo/shared';
import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import {
  ListGroup,
  ListRow,
  ListRowIcon,
  listGroupIconInset,
  PressableScale,
  Text,
  type SegmentOption,
} from '@/design/components';
import type { Icon } from '@/design/icons';
import {
  BriefcaseIcon,
  ClockCounterClockwiseIcon,
  CarIcon,
  ForkKnifeIcon,
  HouseIcon,
  MapIcon,
  MapPinIcon,
  PlusIcon,
  SealCheckIcon,
  ShoppingBagIcon,
} from '@/design/icons';
import { useTheme } from '@/design/theme';
import { iconSize, space } from '@/design/tokens';
import { usePreferences } from '@/stores/preferences';
import { useTrip } from '@/stores/trip';
import { cartCount } from '@/features/food/cart';
import { useDeliveryAddress } from '@/features/food/useDeliveryAddress';
import { useFood } from '@/stores/food';
import { useVertical } from './useVertical';

export const verticalOptions: readonly SegmentOption<Vertical>[] = [
  { value: 'rides', label: 'Rides', icon: CarIcon },
  { value: 'food', label: 'Food', icon: ForkKnifeIcon },
];

function listNames(ids: readonly ProviderId[]): string {
  const names = ids.map(providerName);
  if (names.length < 2) {
    return names.join('');
  }
  return `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
}

type QuickActionProps = {
  icon: Icon;
  label: string;
  hint: string;
  onPress: () => void;
};

function QuickAction({ icon: Glyph, label, hint, onPress }: QuickActionProps) {
  const { colors } = useTheme();
  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={hint}
      onPress={onPress}
      style={styles.quick}
    >
      <View style={[styles.quickIcon, { backgroundColor: colors.fill }]}>
        <Glyph size={iconSize.lg} color={colors.textPrimary} weight="fill" />
      </View>
      <Text variant="captionStrong" numberOfLines={1}>
        {label}
      </Text>
    </PressableScale>
  );
}

function RidesContent() {
  const router = useRouter();
  const recents = useTrip((state) => state.recents).slice(0, 3);
  return (
    <>
      {recents.length > 0 ? (
        <ListGroup title="Recent" inset={listGroupIconInset}>
          {recents.map((place) => (
            <ListRow
              key={place.id}
              title={place.name}
              subtitle={place.address || undefined}
              leading={<ListRowIcon icon={ClockCounterClockwiseIcon} />}
              accessibilityHint="Compare rides to this place"
              onPress={() => {
                router.push({ pathname: '/rides/search', params: { recent: place.id } });
              }}
            />
          ))}
        </ListGroup>
      ) : null}
      <View style={styles.quickRow}>
        <QuickAction
          icon={HouseIcon}
          label="Home"
          hint="Add your home to price a ride there in one tap"
          onPress={() => {
            router.push('/rides/search');
          }}
        />
        <QuickAction
          icon={BriefcaseIcon}
          label="Work"
          hint="Add your work address"
          onPress={() => {
            router.push('/rides/search');
          }}
        />
        <QuickAction
          icon={PlusIcon}
          label="Add"
          hint="Search a place to compare rides"
          onPress={() => {
            router.push('/rides/search');
          }}
        />
      </View>
    </>
  );
}

function FoodContent() {
  const router = useRouter();
  const address = useDeliveryAddress();
  const cart = useFood((state) => state.cart);
  const count = cartCount(cart);
  return (
    <ListGroup inset={listGroupIconInset}>
      {cart && count > 0 ? (
        <ListRow
          title={`Your cart from ${cart.restaurantName}`}
          subtitle={`${count} ${count === 1 ? 'item' : 'items'}, compare totals before tip`}
          leading={<ListRowIcon icon={ShoppingBagIcon} />}
          chevron
          onPress={() => {
            router.push('/food/compare');
          }}
        />
      ) : null}
      <ListRow
        title={address ? address.name : 'Set a delivery address'}
        subtitle={address ? 'Deliver to' : 'Prices depend on where the food goes'}
        leading={<ListRowIcon icon={MapPinIcon} />}
        chevron
        onPress={() => {
          router.push('/food/address');
        }}
      />
      <ListRow
        title="Restaurants on a map"
        subtitle="Tap a pin to see what’s close"
        leading={<ListRowIcon icon={MapIcon} />}
        chevron
        onPress={() => {
          router.push('/food/map');
        }}
      />
    </ListGroup>
  );
}

export function HomePanel() {
  const vertical = useVertical((state) => state.vertical);
  const membershipCount = usePreferences((state) => state.membershipIds.length);
  const router = useRouter();
  const ids = vertical === 'rides' ? rideProviderIds : deliveryProviderIds;

  return (
    <View style={styles.panel}>
      <Text variant="titleM">{vertical === 'rides' ? 'Rides' : 'Delivery'}</Text>
      <Text variant="caption" tone="secondary" style={styles.compareLine}>
        Comparing {listNames(ids)}
      </Text>
      {vertical === 'rides' ? <RidesContent /> : <FoodContent />}
      <ListGroup>
        <ListRow
          title="Memberships"
          subtitle={
            membershipCount > 0
              ? `${membershipCount} active, applied to every quote`
              : 'Add Uber One or DashPass for accurate totals'
          }
          leading={<ListRowIcon icon={SealCheckIcon} />}
          chevron
          onPress={() => {
            router.push('/profile/memberships');
          }}
        />
      </ListGroup>
    </View>
  );
}

const styles = StyleSheet.create({
  panel: {
    gap: space.lg,
  },
  switcher: {
    gap: space.xs,
  },
  compareLine: {
    marginTop: -space.md,
  },
  quickRow: {
    flexDirection: 'row',
    gap: space.lg,
  },
  quick: {
    alignItems: 'center',
    gap: space.xs,
    minWidth: 64,
  },
  quickIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
