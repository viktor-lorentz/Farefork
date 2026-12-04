import { decodePolyline, type LatLng } from '@repo/shared';
import { useRouter } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  GlassGroup,
  IconButton,
  SegmentedControl,
  Sheet,
  SheetScrollView,
} from '@/design/components';
import { verticalOptions, HomePanel } from '@/features/home/HomePanel';
import { CrosshairIcon } from '@/design/icons';
import { useIsDesktopLayout, useTabBarClearance } from '@/design/layout';
import { useTheme } from '@/design/theme';
import { layout, radius, space } from '@/design/tokens';
import { HomeIdle } from '@/features/home/HomeIdle';
import { HomeSearchPill } from '@/features/home/HomeSearchPill';
import { MapCanvas } from '@/features/map/MapCanvas';
import { defaultCenter, defaultZoom, type MapTrip, placesZoom } from '@/features/map/types';
import { restaurantMeta } from '@/features/food/format';
import { useRestaurants } from '@/features/food/queries';
import { useDeliveryAddress } from '@/features/food/useDeliveryAddress';
import { useVertical } from '@/features/home/useVertical';
import { locateDevice } from '@/features/rides/location';
import { BOOKING_BAR_SPACE, RideBookingBar } from '@/features/rides/RideBookingBar';
import { RideResults } from '@/features/rides/RideResults';
import { useRideQuotes } from '@/features/rides/useRideQuotes';
import { haptics } from '@/lib/haptics';
import { useDeviceLocation } from '@/stores/location';
import { useTrip } from '@/stores/trip';

function useTripQuotes() {
  const pickup = useTrip((state) => state.pickup);
  const dropoff = useTrip((state) => state.dropoff);
  return useRideQuotes(pickup, dropoff);
}

function useMapTrip(): MapTrip | null {
  const pickup = useTrip((state) => state.pickup);
  const dropoff = useTrip((state) => state.dropoff);
  const { data } = useTripQuotes();
  const polyline = data?.route.polyline;
  return useMemo(() => {
    if (!pickup || !dropoff) {
      return null;
    }
    return {
      pickup: { latitude: pickup.latitude, longitude: pickup.longitude },
      dropoff: { latitude: dropoff.latitude, longitude: dropoff.longitude },
      path: polyline !== undefined ? decodePolyline(polyline) : [],
    };
  }, [pickup, dropoff, polyline]);
}

export default function HomeScreen() {
  const desktop = useIsDesktopLayout();
  const { colors, elevation } = useTheme();
  const insets = useSafeAreaInsets();
  const clearance = useTabBarClearance();
  const trip = useMapTrip();
  const quotes = useTripQuotes();
  const router = useRouter();
  const [center, setCenter] = useState<LatLng>(
    () => useDeviceLocation.getState().lastKnown ?? defaultCenter,
  );
  const [idleHeight, setIdleHeight] = useState<number>(layout.sheetPeek);
  const vertical = useVertical((state) => state.vertical);
  const setVertical = useVertical((state) => state.setVertical);
  const deliveryAddress = useDeliveryAddress();
  const foodMode = trip === null && vertical === 'food';
  const foodCenter = deliveryAddress ?? center;
  const nearbyRestaurants = useRestaurants(foodMode ? foodCenter : deliveryAddress, '', null);
  const places = useMemo(
    () =>
      foodMode
        ? (nearbyRestaurants.data?.restaurants ?? []).map((restaurant) => ({
            ...restaurant,
            detail: restaurantMeta(restaurant),
          }))
        : [],
    [foodMode, nearbyRestaurants.data],
  );
  const mapCenter = foodMode ? foodCenter : center;
  const mapZoom = foodMode ? placesZoom : defaultZoom;
  const openPlace = (id: string) => {
    haptics.light();
    router.push({ pathname: '/food/[id]', params: { id } });
  };

  useEffect(() => {
    void locateDevice({ prompt: false }).then((result) => {
      if (result.status === 'ok') {
        setCenter(result.point);
      }
    });
  }, []);

  const locateButton = (
    <IconButton
      icon={CrosshairIcon}
      accessibilityLabel="Center on my location"
      variant="glass"
      onPress={() => {
        haptics.light();
        void locateDevice().then((result) => {
          if (result.status === 'ok') {
            setCenter(result.point);
          } else {
            haptics.warning();
          }
        });
      }}
    />
  );
  const { height } = useWindowDimensions();
  const resultsHeight = Math.max(layout.sheetPeek, Math.round(height * layout.sheetResultsRatio));
  const refresh = trip ? (
    <RefreshControl
      refreshing={quotes.isRefetching}
      tintColor={colors.textTertiary}
      onRefresh={() => {
        haptics.light();
        void quotes.refetch();
      }}
    />
  ) : undefined;

  if (desktop) {
    return (
      <View style={[styles.desktop, { backgroundColor: colors.background }]}>
        <View style={styles.desktopMap}>
          <MapCanvas
            center={mapCenter}
            zoom={mapZoom}
            trip={trip}
            places={places}
            onPlacePress={openPlace}
            showsUserLocation
          />
          {trip ? null : (
            <View style={[styles.mapControls, { top: space.md }]}>{locateButton}</View>
          )}
        </View>
        <View
          style={[
            styles.desktopPanel,
            {
              borderLeftColor: colors.border,
              backgroundColor: trip ? colors.surface : colors.background,
            },
          ]}
        >
          {trip ? (
            <>
              <ScrollView
                contentContainerStyle={styles.desktopPanelContent}
                refreshControl={refresh}
              >
                <RideResults />
              </ScrollView>
              <RideBookingBar />
            </>
          ) : (
            <HomeIdle variant="panel" />
          )}
        </View>
      </View>
    );
  }

  if (!trip) {
    return (
      <View style={[styles.mobile, { backgroundColor: colors.background }]}>
        <MapCanvas
          center={mapCenter}
          zoom={mapZoom}
          trip={null}
          places={places}
          onPlacePress={openPlace}
          insets={{ top: insets.top, bottom: Math.max(0, idleHeight - layout.mapSheetOverlap) }}
          showsUserLocation
        />
        <GlassGroup
          pointerEvents="box-none"
          spacing={space.sm}
          style={[styles.mapTop, { top: insets.top + space.sm }]}
        >
          <HomeSearchPill vertical={vertical} />
          <View pointerEvents="box-none" style={styles.mapTopControls}>
            <View style={styles.verticalSwitch}>
              <SegmentedControl
                glass
                options={verticalOptions}
                value={vertical}
                onChange={setVertical}
                accessibilityLabel="Compare rides or food"
              />
            </View>
            {locateButton}
          </View>
        </GlassGroup>
        <View
          accessibilityLabel="Home"
          onLayout={(event) => {
            setIdleHeight(Math.round(event.nativeEvent.layout.height));
          }}
          style={[
            styles.idlePanel,
            {
              backgroundColor: colors.background,
              boxShadow: elevation.raised,
              paddingBottom: clearance + space.lg,
            },
          ]}
        >
          <HomePanel />
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.mobile, { backgroundColor: colors.background }]}>
      <MapCanvas
        center={mapCenter}
        zoom={mapZoom}
        trip={trip}
        places={places}
        onPlacePress={openPlace}
        insets={{
          top: insets.top,
          bottom: resultsHeight - layout.mapSheetOverlap,
        }}
        showsUserLocation
      />
      <Sheet
        index={1}
        snapPoints={[layout.sheetPeek, resultsHeight, `${layout.sheetMaxRatio * 100}%`]}
        topInset={insets.top}
        footer={<RideBookingBar />}
      >
        <SheetScrollView
          refreshControl={refresh}
          contentContainerStyle={[
            styles.sheetContent,
            { paddingBottom: BOOKING_BAR_SPACE + Math.max(insets.bottom, clearance) + space.lg },
          ]}
        >
          <RideResults />
        </SheetScrollView>
      </Sheet>
    </View>
  );
}

const styles = StyleSheet.create({
  mobile: {
    flex: 1,
  },
  mapTop: {
    position: 'absolute',
    left: layout.gutter,
    right: layout.gutter,
    gap: space.sm,
  },
  mapTopControls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.sm,
  },
  verticalSwitch: {
    width: 200,
  },
  mapControls: {
    position: 'absolute',
    right: layout.gutter,
  },
  idlePanel: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: layout.gutter,
    paddingTop: space.lg,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    borderCurve: 'continuous',
  },
  sheetContent: {
    paddingHorizontal: layout.gutter,
    paddingTop: space.xs,
    paddingBottom: space.xxl,
  },
  desktop: {
    flex: 1,
    flexDirection: 'row',
  },
  desktopMap: {
    flex: 1,
  },
  desktopPanel: {
    width: layout.panelWidth,
    flexGrow: 0,
    borderLeftWidth: StyleSheet.hairlineWidth,
  },
  desktopPanelContent: {
    padding: layout.gutterWide - space.xs,
  },
});
