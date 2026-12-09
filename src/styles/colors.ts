
// Common colors that don't change with theme
export const commonColors = {
  // Brand Colors
  primary: '#A52343',       // Maroon
  secondary: '#E9B94F',     // Gold
  accent: '#FCEBC8',        // Light Gold
  cream: '#FFF9ED',
  red: '#B32645',
  purple: "#4B006E",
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

// Theme Colors
export const Colors = {
  light: lightColors,
  dark: darkColors,
} as const;

// Types
export type ThemeColors = typeof lightColors;
export type CommonColors = typeof commonColors;
export type ThemeType = keyof typeof Colors;
export type AppColors = ThemeColors & CommonColors;
