import { type Deal, formatUsd, providerName } from '@repo/shared';
import { StyleSheet, View } from 'react-native';
import { PressableScale, QUOTE_LOGO_SIZE, Text } from '@/design/components';
import { useTheme } from '@/design/theme';
import { radius, space } from '@/design/tokens';
import { ProviderLogo } from '@/features/providers/ProviderLogo';

const shortDate = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
});

export const DEAL_ROW_INSET = QUOTE_LOGO_SIZE + space.sm;

export function dealConditions(deal: Deal): string[] {
  const conditions: string[] = [];
  if (deal.minSubtotalCents !== null) {
    conditions.push(`${formatUsd(deal.minSubtotalCents)} min`);
  }
  if (deal.requirement !== null) {
    conditions.push(`with ${deal.requirement}`);
  }
  if (deal.newCustomersOnly) {
    conditions.push('first-time members');
  }
  if (deal.expiresAt !== null) {
    conditions.push(`until ${shortDate.format(new Date(deal.expiresAt))}`);
  }
  return conditions;
}

export function DealRow({ deal, onPress }: { deal: Deal; onPress: () => void }) {
  const conditions = dealConditions(deal);
  const name = providerName(deal.providerId);
  const locked = !deal.eligible;
  const { colors } = useTheme();
  return (
    <PressableScale
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${name}: ${deal.title}. ${deal.detail} ${conditions.join(', ')}.${locked ? ` Needs ${deal.membershipName ?? 'a membership'}.` : ` Saves about ${formatUsd(deal.estimatedSavingsCents)}.`}`}
      accessibilityHint={`Opens the offer terms on ${deal.sourceName}`}
      style={styles.row}
    >
      <ProviderLogo providerId={deal.providerId} size={QUOTE_LOGO_SIZE} decorative />
      <View style={styles.text}>
        <Text variant="bodyStrong" numberOfLines={2}>
          {deal.title}
        </Text>
        <Text variant="caption" tone="secondary" numberOfLines={3}>
          {deal.detail}
        </Text>
        <Text variant="caption" tone="tertiary" numberOfLines={2}>
          {[name, ...conditions].join(' · ')}
        </Text>
        {locked ? (
          <Text variant="caption" tone="tertiary">
            Needs {deal.membershipName ?? 'a membership'}
          </Text>
        ) : null}
      </View>
      <View style={[styles.amount, { backgroundColor: locked ? colors.fill : colors.accentSoft }]}>
        <Text variant="captionStrong" tone={locked ? 'tertiary' : 'savings'} tabular>
          {formatUsd(deal.estimatedSavingsCents)}
        </Text>
      </View>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: space.sm,
    paddingVertical: space.sm,
  },
  text: { flex: 1, gap: space.xxs / 2 },
  amount: {
    paddingHorizontal: space.xs,
    paddingVertical: space.xxs,
    borderRadius: radius.round,
  },
});
