// Common colors that don't change with theme
export const commonColors = {
  // Brand Colors
  primary: '#A52343',       // Maroon
  secondary: '#E9B94F',     // Gold
  accent: '#FCEBC8',        // Light Gold
  cream: '#FFF9ED',
  red: '#B32645',
  purple: '#4B006E',
  purpleDarkest: '#1A0526',
  purpleDeep: '#29093B',
  purpleRich: '#3A0454',
  purpleVelvet: '#5E0A85',
  purpleMid: '#73199E',
  purpleGlow: '#8E2EC0',
  purpleSoft: '#B86CE0',
  purpleTint: '#E6C8F5',
  purpleWash: '#F7ECFC',
  // Mantra Theme Swatches
  mantraGold: '#F2C97D',
  mantraEmerald: '#4CAF7A',
  mantraViolet: '#7E57C2',
  mantraCoral: '#E57373',
  mantraSaffron: '#FF7043',
  mantraIndigo: '#5C6BC0',
  mantraCrimson: '#E53935',
  // Semantic Screen & Card Tokens
  creamBg: '#FFF9ED',
  cardBg: '#FFFDF7',
  cardBorder: '#E9B94F',
  sankalpTrack: '#FCEBC8',
  textPrimary: '#211A18',

  // Header & Badge Static Colors
  headerBadgeBg: '#FFFDF7',
  headerBadgeBorder: '#E9B94F',
  headerBadgeIcon: '#D97706',
  headerTitleText: '#FFFFFF',
  headerSubtitleText: '#F3DDF7',
  headerGoldTrim: '#E9B94F',

  // Curved Header Gradient Stops
  headerGradStart: '#38004C',
  headerGradMid: '#5D045C',
  headerGradEnd: '#880962',
  goldWaveStart: '#F6DC8A',
  goldWaveMid: '#E5B245',
  goldWaveEnd: '#F4D378',

  // Purple Theme Accents
  lightPurpleBg: '#F6F0FF',
  lightPurpleSurface: '#FFFFFF',
  lightPurpleTint: '#E9D8FD',
  lightPurpleBorder: '#D6BCFA',
  lightPurplePrimary: '#6B21A8',
  lightPurpleSecondary: '#9333EA',
  lightPurpleText: '#241038',
  lightPurpleTextSecondary: '#5B4675',
  lightPurplePlaceholder: '#8B76A6',

  darkPurpleBg: '#1A0926',
  darkPurpleSurface: '#2A113D',
  darkPurpleElevated: '#391752',
  darkPurpleBorder: '#522473',
  darkPurpleTint: '#4A1D6B',
  darkPurpleText: '#FAF5FF',
  darkPurpleTextSecondary: '#D8B4FE',
  darkPurplePlaceholder: '#B794F4',

  // Status Colors
  success: '#2E9D62',
  error: '#D93636',
  warning: '#E9B94F',
  info: '#4A83C5',

  // Basic Colors
  black: '#211A18',
  charcoalDark: '#302622',
  white: '#FFFFFF',

  // Grayscale
  gray50: '#FFFDF8',
  gray100: '#fdedd3',
  gray200: '#E8DCCB',
  gray300: '#D9C7B9',
  gray400: '#A99A8F',
  gray500: '#75665C',
  gray600: '#51453F',
  gray700: '#302622',

  // Opacity
  blackOpacity60: 'rgba(0, 0, 0, 0.6)',
  whiteOpacity60: 'rgba(255, 255, 255, 0.6)',

  // Transparent
  transparent: 'transparent',
} as const;

const lightColors = {
  // Base
  background: commonColors.cream,
  surface: commonColors.white,
  text: commonColors.black,
  textSecondary: commonColors.gray500,

  // Components
  inputBackground: commonColors.white,
  inputBorder: commonColors.gray200,
  inputPlaceholder: commonColors.gray400,
  inputText: commonColors.black,
  statusBar: 'dark-content',

  // Buttons
  buttonPrimary: commonColors.primary,
  buttonSecondary: commonColors.secondary,
  buttonDisabled: commonColors.gray300,

  // Icons
  iconPrimary: commonColors.primary,
  iconSecondary: commonColors.gray500,

  ...commonColors,
} as const;

const darkColors = {
  // Base
  background: commonColors.black,
  surface: commonColors.charcoalDark,
  text: commonColors.white,
  textSecondary: commonColors.gray300,

  // Components
  inputBackground: commonColors.charcoalDark,
  inputBorder: commonColors.gray600,
  inputPlaceholder: commonColors.gray400,
  inputText: commonColors.white,
  statusBar: 'light-content',

  // Buttons
  buttonPrimary: commonColors.primary,
  buttonSecondary: commonColors.secondary,
  buttonDisabled: commonColors.gray600,

  // Icons
  iconPrimary: commonColors.secondary,
  iconSecondary: commonColors.gray300,

  ...commonColors,
  creamBg: commonColors.black,
  cardBg: commonColors.charcoalDark,
  cardBorder: commonColors.gray600,
  sankalpTrack: commonColors.gray700,
  textPrimary: commonColors.white,
} as const;

const lightPurpleColors = {
  // Base
  background: commonColors.lightPurpleBg,
  surface: commonColors.lightPurpleSurface,
  text: commonColors.lightPurpleText,
  textSecondary: commonColors.lightPurpleTextSecondary,

  // Components
  inputBackground: commonColors.lightPurpleSurface,
  inputBorder: commonColors.lightPurpleBorder,
  inputPlaceholder: commonColors.lightPurplePlaceholder,
  inputText: commonColors.lightPurpleText,
  statusBar: 'dark-content',

  // Buttons
  buttonPrimary: commonColors.lightPurplePrimary,
  buttonSecondary: commonColors.secondary,
  buttonDisabled: commonColors.lightPurpleTint,

  // Icons
  iconPrimary: commonColors.lightPurplePrimary,
  iconSecondary: commonColors.lightPurpleTextSecondary,

  ...commonColors,
  primary: commonColors.lightPurplePrimary,
  secondary: commonColors.lightPurpleSecondary,
  accent: commonColors.lightPurpleTint,
  gray200: commonColors.lightPurpleBorder,
  creamBg: commonColors.lightPurpleBg,
  cardBg: commonColors.lightPurpleSurface,
  cardBorder: commonColors.lightPurpleBorder,
  sankalpTrack: commonColors.lightPurpleTint,
  textPrimary: commonColors.lightPurpleText,
} as const;

const purpleColors = {
  // Base
  background: commonColors.darkPurpleBg,
  surface: commonColors.darkPurpleSurface,
  text: commonColors.darkPurpleText,
  textSecondary: commonColors.darkPurpleTextSecondary,

  // Components
  inputBackground: commonColors.darkPurpleElevated,
  inputBorder: commonColors.darkPurpleBorder,
  inputPlaceholder: commonColors.darkPurplePlaceholder,
  inputText: commonColors.darkPurpleText,
  statusBar: 'light-content',

  // Buttons
  buttonPrimary: commonColors.purple,
  buttonSecondary: commonColors.secondary,
  buttonDisabled: commonColors.darkPurpleTint,

  // Icons
  iconPrimary: commonColors.secondary,
  iconSecondary: commonColors.darkPurpleTextSecondary,

  ...commonColors,
  primary: commonColors.secondary,
  secondary: commonColors.purple,
  accent: commonColors.darkPurpleTint,
  gray200: commonColors.darkPurpleBorder,
  creamBg: commonColors.darkPurpleBg,
  cardBg: commonColors.darkPurpleSurface,
  cardBorder: commonColors.darkPurpleBorder,
  sankalpTrack: commonColors.darkPurpleTint,
  textPrimary: commonColors.darkPurpleText,
} as const;

// Theme Colors
export const Colors = {
  light: lightColors,
  dark: darkColors,
  lightPurple: lightPurpleColors,
  purple: purpleColors,
} as const;

export type ThemeColors = AppColors;
export type CommonColors = {
  [K in keyof typeof commonColors]: (typeof commonColors)[K] extends string
  ? string
  : (typeof commonColors)[K];
};

export type ThemeType = keyof typeof Colors;
type RawThemePalette = (typeof Colors)[ThemeType];

export type AppColors = {
  [K in keyof RawThemePalette]: RawThemePalette[K] extends string
  ? string
  : RawThemePalette[K];
};