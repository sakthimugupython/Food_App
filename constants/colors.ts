export const Colors = {
  primary: '#FF5555',
  secondary: '#FF937E',
  accent: '#C1E59F',
  success: '#A3D78A',
  warning: '#FFA500', // Orange for warnings
  info: '#4A90E2', // Blue for info
  background: '#FFFFFF',
  surface: '#F8F9FA',
  text: '#2D3436',
  textSecondary: '#636E72',
  border: '#E1E8ED',
  error: '#FF5555',
  // Modern gradients
  gradientPrimary: ['#FF5555', '#FF937E'] as const,
  gradientAccent: ['#C1E59F', '#A3D78A'] as const,
  gradientBackground: ['#FFFFFF', '#F8F9FA'] as const,
  // Shadows
  shadow: '#000000',
  shadowLight: '#E1E8ED',
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const BorderRadius = {
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  full: 9999,
};

export const Typography = {
  title: {
    fontSize: 32,
    fontWeight: 'bold' as const,
    lineHeight: 40,
  },
  heading: {
    fontSize: 24,
    fontWeight: '600' as const,
    lineHeight: 32,
  },
  body: {
    fontSize: 16,
    fontWeight: 'normal' as const,
    lineHeight: 24,
  },
  caption: {
    fontSize: 14,
    fontWeight: 'normal' as const,
    lineHeight: 20,
  },
};

export const Shadow = {
  sm: {
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  md: {
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 4,
  },
  lg: {
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 8,
  },
};
