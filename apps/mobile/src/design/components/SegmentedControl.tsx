import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View, type LayoutChangeEvent } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { haptics } from '@/lib/haptics';
import type { Icon } from '../icons';
import { useTheme } from '../theme';
import { easing, springs } from '../tokens/motion';
import { controlHeight, iconSize, space } from '../tokens/spacing';
import { AdaptiveGlass } from './AdaptiveGlass';
import { Text } from './Text';

const PADDING = 3;
const LIFT = 1.06;
const HOLD = 1.1;

export type SegmentOption<T extends string> = {
  value: T;
  label: string;
  icon?: Icon;
};

export type SegmentedControlProps<T extends string> = {
  options: readonly SegmentOption<T>[];
  value: T;
  onChange: (value: T) => void;
  accessibilityLabel: string;
  size?: 'md' | 'lg';
  glass?: boolean;
};

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  accessibilityLabel,
  size = 'md',
  glass = false,
}: SegmentedControlProps<T>) {
  const { colors, scheme } = useTheme();
  const reducedMotion = useReducedMotion();
  const [width, setWidth] = useState(0);
  const [preview, setPreview] = useState<number | null>(null);
  const count = options.length;
  const selectedIndex = Math.max(
    0,
    options.findIndex((option) => option.value === value),
  );
  const segmentWidth = count > 0 ? Math.max(0, (width - PADDING * 2) / count) : 0;
  const offset = useSharedValue(selectedIndex * segmentWidth);
  const scale = useSharedValue(1);
  const holding = useSharedValue(false);
  const hover = useSharedValue(selectedIndex);
  const geometry = useSharedValue({ segmentWidth, count });

  useEffect(() => {
    geometry.set({ segmentWidth, count });
  }, [geometry, segmentWidth, count]);

  useEffect(() => {
    hover.set(selectedIndex);
    if (holding.get()) {
      return;
    }
    const target = selectedIndex * segmentWidth;
    if (reducedMotion) {
      offset.set(target);
      return;
    }
    if (Math.abs(offset.get() - target) < 1) {
      offset.set(target);
      return;
    }
    offset.set(withSpring(target, springs.glide));
    scale.set(
      withSequence(
        withTiming(LIFT, { duration: 110, easing: easing.out }),
        withSpring(1, springs.settle),
      ),
    );
  }, [selectedIndex, segmentWidth, reducedMotion, offset, scale, hover, holding]);

  const commit = (index: number) => {
    setPreview(null);
    const option = options[index];
    if (option && option.value !== value) {
      onChange(option.value);
    }
  };

  const tick = (index: number) => {
    haptics.selection();
    setPreview(index);
  };

  const pan = usePanGesture({
    enabled: width > 0 && count > 1,
    activeOffsetX: [-6, 6],
    onActivate: (event) => {
      'worklet';
      holding.set(true);
      scale.set(reducedMotion ? 1 : withSpring(HOLD, springs.snap));
      const { segmentWidth: w, count: n } = geometry.get();
      const max = w * (n - 1);
      offset.set(Math.min(Math.max(event.x - PADDING - w / 2, 0), max));
    },
    onUpdate: (event) => {
      'worklet';
      const { segmentWidth: w, count: n } = geometry.get();
      const max = w * (n - 1);
      const raw = event.x - PADDING - w / 2;
      const clamped = Math.min(Math.max(raw, 0), max);
      offset.set(clamped + (raw - clamped) * 0.12);
      const index = w > 0 ? Math.round(clamped / w) : 0;
      if (index !== hover.get()) {
        hover.set(index);
        scheduleOnRN(tick, index);
      }
    },
    onDeactivate: (event) => {
      'worklet';
      const { segmentWidth: w } = geometry.get();
      const index = hover.get();
      offset.set(
        reducedMotion
          ? index * w
          : withSpring(index * w, { ...springs.snap, velocity: event.velocityX }),
      );
      scale.set(reducedMotion ? 1 : withSpring(1, springs.settle));
      holding.set(false);
      scheduleOnRN(commit, index);
    },
  });

  const lensStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: offset.get() }, { scale: scale.get() }],
  }));

  const handleLayout = (event: LayoutChangeEvent) => {
    setWidth(event.nativeEvent.layout.width);
  };

  const height = size === 'lg' ? controlHeight.md : controlHeight.sm + space.xs;
  const radiusValue = height / 2;
  const activeIndex = preview ?? selectedIndex;
  const lensColor = glass
    ? scheme === 'light'
      ? 'rgba(255, 255, 255, 0.92)'
      : 'rgba(255, 255, 255, 0.14)'
    : scheme === 'light'
      ? colors.surfaceRaised
      : colors.fillStrong;

  const content = (
    <GestureDetector gesture={pan}>
      <View
        accessibilityRole="radiogroup"
        accessibilityLabel={accessibilityLabel}
        onLayout={handleLayout}
        style={[styles.row, { height }]}
      >
        {width > 0 ? (
          <Animated.View
            pointerEvents="none"
            style={[
              styles.lens,
              {
                width: segmentWidth,
                borderRadius: radiusValue - PADDING,
                backgroundColor: lensColor,
                boxShadow:
                  scheme === 'light'
                    ? '0px 2px 8px rgba(21, 21, 19, 0.12), inset 0px 1px 0px rgba(255, 255, 255, 0.9)'
                    : 'inset 0px 1px 0px rgba(255, 255, 255, 0.12)',
              },
              lensStyle,
            ]}
          />
        ) : null}
        {options.map((option, index) => {
          const selected = option.value === value;
          const active = index === activeIndex;
          const Glyph = option.icon;
          return (
            <Pressable
              key={option.value}
              accessibilityRole="radio"
              accessibilityLabel={option.label}
              accessibilityState={{ checked: selected }}
              onPress={() => {
                if (!selected) {
                  onChange(option.value);
                }
              }}
              hitSlop={space.xxs}
              style={styles.segment}
            >
              {Glyph ? (
                <Glyph
                  size={iconSize.sm}
                  color={active ? colors.textPrimary : colors.textSecondary}
                  weight={active ? 'fill' : 'regular'}
                />
              ) : null}
              <Text variant="labelStrong" tone={active ? 'primary' : 'secondary'} numberOfLines={1}>
                {option.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </GestureDetector>
  );

  return glass ? (
    <AdaptiveGlass interactive style={{ borderRadius: radiusValue }}>
      {content}
    </AdaptiveGlass>
  ) : (
    <View style={[styles.track, { backgroundColor: colors.fill, borderRadius: radiusValue }]}>
      {content}
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    padding: PADDING,
  },
  lens: {
    position: 'absolute',
    top: PADDING,
    bottom: PADDING,
    left: PADDING,
  },
  segment: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.xs,
  },
});
