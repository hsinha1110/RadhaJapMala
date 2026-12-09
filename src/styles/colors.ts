// Common colors that don't change with theme
export const commonColors = {
  // Brand Colors
  primary: '#A52343',       // Maroon
  secondary: '#E9B94F',     // Gold
  accent: '#FCEBC8',        // Light Gold
  cream: '#FFF9ED',
  red: '#B32645',
  purple: '#4B006E',

  // Purple Theme Accents
  lightPurpleBg: '#F6F0FF',
  lightPurpleSurface: '#FFFFFF',
  lightPurpleTint: '#E9D8FD',
  lightPurpleBorder: '#D6BCFA',
  lightPurplePrimary: '#6B21A8',
  lightPurpleSecondary: '#9333EA',
  lightPurpleText: '#241038',
  lightPurpleTextSecondary: '#5B4675',

  darkPurpleBg: '#1A0926',
  darkPurpleSurface: '#2A113D',
  darkPurpleElevated: '#391752',
  darkPurpleBorder: '#522473',
  darkPurpleTint: '#4A1D6B',
  darkPurpleText: '#FAF5FF',
  darkPurpleTextSecondary: '#D8B4FE',

  // Status Colors
  success: '#2E9D62',
  error: '#D93636',
  warning: '#E9B94F',
  info: '#4A83C5',

  // Basic Colors
  black: '#211A18',
  white: '#FFFFFF',

  // Grayscale
  gray50: '#FFFDF8',
  gray100: '#F5EEE3',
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
  background: '#211A18',
  surface: '#302622',
  text: commonColors.white,
  textSecondary: commonColors.gray300,

  // Components
  inputBackground: '#302622',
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
  inputPlaceholder: '#8B76A6',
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
  inputPlaceholder: '#B794F4',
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
} as const;

// Theme Colors
export const Colors = {
  light: lightColors,
  dark: darkColors,
  lightPurple: lightPurpleColors,
  purple: purpleColors,
} as const;

// Types
export type ThemeType = keyof typeof Colors;
type RawThemePalette = (typeof Colors)[ThemeType];

export type AppColors = {
  [K in keyof RawThemePalette]: RawThemePalette[K] extends string
  ? string
  : RawThemePalette[K];
};

export type ThemeColors = AppColors;
export type CommonColors = {
  [K in keyof typeof commonColors]: (typeof commonColors)[K] extends string
  ? string
  : (typeof commonColors)[K];
};