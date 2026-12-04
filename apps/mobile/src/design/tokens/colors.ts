export type ColorScheme = 'light' | 'dark';

export const brandColors = {
  ink: '#151513',
  paper: '#F2EFE7',
  night: '#0D0D0C',
  streetlight: '#C9F23D',
  savings: '#3F6A00',
  surge: '#E5484D',
} as const;

export type ColorTokens = {
  background: string;
  surface: string;
  surfaceRaised: string;
  fill: string;
  fillStrong: string;
  pressed: string;
  border: string;
  borderStrong: string;
  textPrimary: string;
  textSecondary: string;
  textTertiary: string;
  textDisabled: string;
  primary: string;
  onPrimary: string;
  accent: string;
  onAccent: string;
  accentText: string;
  accentSoft: string;
  savings: string;
  savingsText: string;
  savingsSoft: string;
  surge: string;
  surgeText: string;
  surgeSoft: string;
  danger: string;
  onDanger: string;
  scrim: string;
  skeleton: string;
  focus: string;
  glassFallback: string;
  logoPlate: string;
  logoPlateDark: string;
  logoPlateBorder: string;
  logoPlateBlack: string;
  logoPlateBlackBorder: string;
  onSky: string;
  onSkySecondary: string;
  white: string;
  transparent: string;
};

export const lightColors: ColorTokens = {
  background: brandColors.paper,
  surface: '#FBFAF6',
  surfaceRaised: '#FFFFFF',
  fill: '#E8E4DA',
  fillStrong: '#DDD8CC',
  pressed: '#E3DFD4',
  border: '#DEDACF',
  borderStrong: '#C4BFB2',
  textPrimary: brandColors.ink,
  textSecondary: '#55524A',
  textTertiary: '#646058',
  textDisabled: '#A9A598',
  primary: brandColors.ink,
  onPrimary: '#FBFAF6',
  accent: brandColors.streetlight,
  onAccent: brandColors.ink,
  accentText: '#3F6A00',
  accentSoft: '#EAF6C6',
  savings: '#4F8200',
  savingsText: brandColors.savings,
  savingsSoft: '#EAF6C6',
  surge: brandColors.surge,
  surgeText: '#B42A2F',
  surgeSoft: '#FBE4E3',
  danger: '#B42A2F',
  onDanger: '#FFFFFF',
  scrim: 'rgba(21, 21, 19, 0.40)',
  skeleton: '#E6E2D8',
  focus: brandColors.ink,
  glassFallback: 'rgba(251, 250, 246, 0.86)',
  logoPlate: '#FFFFFF',
  logoPlateDark: brandColors.ink,
  logoPlateBorder: '#DEDACF',
  logoPlateBlack: '#000000',
  logoPlateBlackBorder: '#DEDACF',
  onSky: brandColors.ink,
  onSkySecondary: 'rgba(21, 21, 19, 0.72)',
  white: '#FFFFFF',
  transparent: 'transparent',
};

export const darkColors: ColorTokens = {
  background: brandColors.night,
  surface: '#171715',
  surfaceRaised: '#1F1F1C',
  fill: '#22221F',
  fillStrong: '#2C2C28',
  pressed: '#262623',
  border: '#2A2A26',
  borderStrong: '#3D3D37',
  textPrimary: '#F2F0E9',
  textSecondary: '#ABA89E',
  textTertiary: '#8F8C83',
  textDisabled: '#5A5852',
  primary: '#F2F0E9',
  onPrimary: brandColors.ink,
  accent: brandColors.streetlight,
  onAccent: brandColors.ink,
  accentText: brandColors.streetlight,
  accentSoft: '#232A12',
  savings: '#B4DE2F',
  savingsText: brandColors.streetlight,
  savingsSoft: '#232A12',
  surge: '#EE5D61',
  surgeText: '#F47E81',
  surgeSoft: '#2E1819',
  danger: '#F47E81',
  onDanger: brandColors.ink,
  scrim: 'rgba(0, 0, 0, 0.60)',
  skeleton: '#22221F',
  focus: brandColors.streetlight,
  glassFallback: 'rgba(23, 23, 21, 0.86)',
  logoPlate: '#FFFFFF',
  logoPlateDark: brandColors.ink,
  logoPlateBorder: '#34342F',
  logoPlateBlack: '#000000',
  logoPlateBlackBorder: '#2E2E2A',
  onSky: '#F2F0E9',
  onSkySecondary: 'rgba(242, 240, 233, 0.76)',
  white: '#FFFFFF',
  transparent: 'transparent',
};

export const colorSchemes: Record<ColorScheme, ColorTokens> = {
  light: lightColors,
  dark: darkColors,
};
