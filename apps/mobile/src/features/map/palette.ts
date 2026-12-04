import type { ColorScheme } from '@/design/tokens';

export type MapPalette = {
  land: string;
  park: string;
  water: string;
  building: string;
  roadMinor: string;
  roadMajor: string;
  roadHighway: string;
  roadCasing: string;
  rail: string;
  boundary: string;
  labelPrimary: string;
  labelSecondary: string;
  labelHalo: string;
  route: string;
  routeCasing: string;
  /** Warm wash laid over Apple Maps tiles on iOS, which can't be restyled. */
  tileTint: string;
};

export const mapPalettes: Record<ColorScheme, MapPalette> = {
  light: {
    land: '#EEEBE3',
    park: '#E1E5D6',
    water: '#BCC8CC',
    building: '#E4E0D7',
    roadMinor: '#FFFFFF',
    roadMajor: '#FFFFFF',
    roadHighway: '#FFFFFF',
    roadCasing: '#D9D4C9',
    rail: '#D2CDC2',
    boundary: '#B9B4A8',
    labelPrimary: '#34322D',
    labelSecondary: '#67645B',
    labelHalo: '#EEEBE3',
    route: '#151513',
    routeCasing: '#FFFFFF',
    tileTint: 'rgba(242, 232, 210, 0.28)',
  },
  dark: {
    land: '#141413',
    park: '#171A14',
    water: '#0B0C0C',
    building: '#1C1C1A',
    roadMinor: '#1F1F1C',
    roadMajor: '#2A2A26',
    roadHighway: '#383833',
    roadCasing: '#141413',
    rail: '#262623',
    boundary: '#3F3E38',
    labelPrimary: '#B3B0A6',
    labelSecondary: '#85827A',
    labelHalo: '#141413',
    route: '#C9F23D',
    routeCasing: '#0B0C0C',
    tileTint: 'rgba(42, 34, 16, 0.62)',
  },
};
