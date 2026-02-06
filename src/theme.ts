import { createTheme, type CSSVariablesResolver, type MantineColorsTuple } from '@mantine/core';

// Primary brand color (cyan from the interface)
// const brandColor: MantineColorsTuple = [
//   '#e0f9ff',
//   '#b3f0ff',
//   '#80e7ff',
//   '#4dddff',
//   '#1ad4ff',
//   '#00bcd4', // Main cyan
//   '#00acc1',
//   '#0097a7',
//   '#00838f',
//   '#006064',
// ];

// Secondary accent color (green)
const accentGreen: MantineColorsTuple = [
  '#e8f5e9',
  '#c8e6c9',
  '#a5d6a7',
  '#81c784',
  '#66bb6a',
  '#4caf50', // Main green
  '#43a047',
  '#388e3c',
  '#2e7d32',
  '#1b5e20',
];

const brandColor: MantineColorsTuple =[
  '#6d7482', // lightest (index 0)
  '#5a6170', // lighter
  '#4a5568', // light
  '#394150', // medium
  '#2d3544', // base
  '#242b36', // dark (main)
  '#1a1f28', // darker
  '#0f1419', // darkest
  '#0a0d11', // extra dark
  '#050709', // deepest
];

export const theme = createTheme({
  primaryColor: 'brand',

  colors: {
    brand: brandColor,
    accent: accentGreen,
    // charcoal: charcoalColor,
  },
  other: {
    // Light mode
    light: {
      background: '#ffffff',
      surface: '#f5f5f5',
      surfaceHover: '#eeeeee',
      surfaceSecondary: '#fafafa',
      text: '#212121',
      textSecondary: '#757575',
      textTertiary: '#9e9e9e',
      border: '#e0e0e0',
      borderLight: '#f5f5f5',

      // Accent colors
      primary: '#00bcd4',
      primaryHover: '#00acc1',
      secondary: '#4caf50',
      secondaryHover: '#43a047',

      // Status colors
      success: '#4caf50',
      warning: '#ff9800',
      error: '#f44336',
      info: '#00bcd4',
    },

    // Dark mode (matching the radar interface from HTML)
    dark: {
      background: '#1a1d29', // Main dark background
      surface: '#252836', // Panel/card background
      surfaceHover: '#2d3142', // Hover state
      surfaceSecondary: '#1e212d', // Darker panels
      text: '#ffffff', // White text
      textSecondary: '#b0b3c1', // Gray text
      textTertiary: '#7d8091', // Muted gray
      border: '#3a3d4f', // Border color
      borderLight: '#2d3142', // Lighter border

      // Accent colors from the interface
      primary: '#00bcd4', // Cyan (primary UI color)
      primaryHover: '#4dd0e1', // Lighter cyan for hover
      secondary: '#4caf50', // Green (success/active states)
      secondaryHover: '#66bb6a', // Lighter green for hover

      // Status colors
      success: '#4caf50', // Green
      warning: '#ff9800', // Orange
      error: '#f44336', // Red
      info: '#00bcd4', // Cyan

      // Special radar/map colors
      radarGrid: '#2d3142', // Grid lines
      radarPath: '#3a3d4f', // Flight paths
      radarHighlight: '#4dd0e1', // Highlighted elements

      // Additional UI colors from the interface
      buttonPrimary: '#00bcd4',
      buttonSecondary: '#4caf50',
      inputBackground: '#2d3142',
      inputBorder: '#3a3d4f',
    },
  },
});

export const cssVariablesResolver: CSSVariablesResolver = (theme) => ({
  variables: {},
  light: {
    '--background': theme.other.light.background,
    '--surface': theme.other.light.surface,
    '--surface-hover': theme.other.light.surfaceHover,
    '--surface-secondary': theme.other.light.surfaceSecondary,
    '--text': theme.other.light.text,
    '--text-secondary': theme.other.light.textSecondary,
    '--text-tertiary': theme.other.light.textTertiary,
    '--border': theme.other.light.border,
    '--border-light': theme.other.light.borderLight,
    '--primary': theme.other.light.primary,
    '--primary-hover': theme.other.light.primaryHover,
    '--secondary': theme.other.light.secondary,
    '--secondary-hover': theme.other.light.secondaryHover,
    '--success': theme.other.light.success,
    '--warning': theme.other.light.warning,
    '--error': theme.other.light.error,
    '--info': theme.other.light.info,
  },
  dark: {
    '--background': theme.other.dark.background,
    '--surface': theme.other.dark.surface,
    '--surface-hover': theme.other.dark.surfaceHover,
    '--surface-secondary': theme.other.dark.surfaceSecondary,
    '--text': theme.other.dark.text,
    '--text-secondary': theme.other.dark.textSecondary,
    '--text-tertiary': theme.other.dark.textTertiary,
    '--border': theme.other.dark.border,
    '--border-light': theme.other.dark.borderLight,
    '--primary': theme.other.dark.primary,
    '--primary-hover': theme.other.dark.primaryHover,
    '--secondary': theme.other.dark.secondary,
    '--secondary-hover': theme.other.dark.secondaryHover,
    '--success': theme.other.dark.success,
    '--warning': theme.other.dark.warning,
    '--error': theme.other.dark.error,
    '--info': theme.other.dark.info,
    '--radar-grid': theme.other.dark.radarGrid,
    '--radar-path': theme.other.dark.radarPath,
    '--radar-highlight': theme.other.dark.radarHighlight,
    '--button-primary': theme.other.dark.buttonPrimary,
    '--button-secondary': theme.other.dark.buttonSecondary,
    '--input-background': theme.other.dark.inputBackground,
    '--input-border': theme.other.dark.inputBorder,
  },
});
