import { BlurView } from 'expo-blur';
import {
  GlassContainer,
  GlassView,
  isGlassEffectAPIAvailable,
  isLiquidGlassAvailable,
} from 'expo-glass-effect';
import { useEffect, useState, type ReactNode } from 'react';
import { useReducedMotion } from 'react-native-reanimated';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { useReduceTransparency } from '../a11y';
import { useTheme } from '../theme';

const liquidGlass =
  process.env.EXPO_OS === 'ios' && isLiquidGlassAvailable() && isGlassEffectAPIAvailable();

const blurAvailable = process.env.EXPO_OS === 'ios' || process.env.EXPO_OS === 'web';

const webBlur = process.env.EXPO_OS === 'web';

export type AdaptiveGlassProps = {
  children?: ReactNode;
  style?: StyleProp<ViewStyle>;
  interactive?: boolean;
  variant?: 'regular' | 'clear';
  tint?: string;
  materialize?: boolean;
  pointerEvents?: 'auto' | 'box-none' | 'none' | 'box-only';
  testID?: string;
};

export type GlassGroupProps = {
  children?: ReactNode;
  style?: StyleProp<ViewStyle>;
  spacing?: number;
  pointerEvents?: 'auto' | 'box-none' | 'none' | 'box-only';
};

export function GlassGroup({ children, style, spacing = 12, pointerEvents }: GlassGroupProps) {
  const reduceTransparency = useReduceTransparency();
  if (liquidGlass && !reduceTransparency) {
    return (
      <GlassContainer spacing={spacing} style={style} pointerEvents={pointerEvents}>
        {children}
      </GlassContainer>
    );
  }
  return (
    <View style={style} pointerEvents={pointerEvents}>
      {children}
    </View>
  );
}

export function AdaptiveGlass({
  children,
  style,
  interactive = false,
  variant = 'regular',
  tint,
  materialize = false,
  pointerEvents,
  testID,
}: AdaptiveGlassProps) {
  const { colors, elevation, scheme } = useTheme();
  const reduceTransparency = useReduceTransparency();
  const reducedMotion = useReducedMotion();
  const [formed, setFormed] = useState(!materialize || reducedMotion);
  useEffect(() => {
    if (formed) {
      return;
    }
    const frame = requestAnimationFrame(() => {
      setFormed(true);
    });
    return () => {
      cancelAnimationFrame(frame);
    };
  }, [formed]);

  if (liquidGlass && !reduceTransparency) {
    return (
      <GlassView
        testID={testID}
        pointerEvents={pointerEvents}
        glassEffectStyle={{
          style: formed ? variant : 'none',
          animate: materialize,
          animationDuration: 0.35,
        }}
        tintColor={tint}
        colorScheme={scheme}
        isInteractive={interactive}
        style={style}
      >
        {children}
      </GlassView>
    );
  }

  if (blurAvailable && !reduceTransparency) {
    return (
      <BlurView
        testID={testID}
        pointerEvents={pointerEvents}
        intensity={80}
        tint={
          webBlur
            ? scheme
            : scheme === 'dark'
              ? 'systemChromeMaterialDark'
              : 'systemChromeMaterialLight'
        }
        style={[
          styles.clip,
          { boxShadow: webBlur ? `${rim(scheme)}, ${elevation.raised}` : elevation.raised },
          webBlur && [styles.hairline, { borderColor: colors.border }],
          tint !== undefined && { backgroundColor: tint },
          style,
        ]}
      >
        {children}
      </BlurView>
    );
  }

  return (
    <View
      testID={testID}
      pointerEvents={pointerEvents}
      style={[
        styles.hairline,
        {
          backgroundColor: tint ?? (reduceTransparency ? colors.surface : colors.glassFallback),
          borderColor: colors.border,
          boxShadow: reduceTransparency ? elevation.raised : `${rim(scheme)}, ${elevation.raised}`,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}

function rim(scheme: 'light' | 'dark'): string {
  return scheme === 'dark'
    ? 'inset 0px 1px 0px rgba(255, 255, 255, 0.10)'
    : 'inset 0px 1px 0px rgba(255, 255, 255, 0.85)';
}

const styles = StyleSheet.create({
  clip: {
    overflow: 'hidden',
  },
  hairline: {
    borderWidth: StyleSheet.hairlineWidth,
  },
});
