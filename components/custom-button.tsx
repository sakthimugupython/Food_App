import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ActivityIndicator, ViewStyle } from 'react-native';
import { Colors, Spacing, BorderRadius, Typography, Shadow } from '@/constants/colors';

interface CustomButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'outline' | 'solid';
  size?: 'small' | 'medium' | 'large';
  loading?: boolean;
  disabled?: boolean;
  style?: ViewStyle;
  textColor?: string;
}

export const CustomButton: React.FC<CustomButtonProps> = ({
  title,
  onPress,
  variant = 'primary',
  size = 'medium',
  loading = false,
  disabled = false,
  style,
  textColor,
}) => {
  const getButtonStyle = (): ViewStyle => {
    const baseStyle: ViewStyle = {
      borderRadius: BorderRadius.lg,
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: 56,
      borderWidth: 2,
    };

    const sizeStyles = {
      small: {
        paddingHorizontal: Spacing.lg,
        paddingVertical: Spacing.md,
      },
      medium: {
        paddingHorizontal: Spacing.xl,
        paddingVertical: Spacing.lg,
      },
      large: {
        paddingHorizontal: Spacing.xxl,
        paddingVertical: Spacing.xl,
      },
    };

    const variantStyles = {
      primary: {
        backgroundColor: disabled ? Colors.border : Colors.primary,
        borderColor: disabled ? Colors.border : Colors.primary,
      },
      secondary: {
        backgroundColor: disabled ? Colors.border : Colors.secondary,
        borderColor: disabled ? Colors.border : Colors.secondary,
      },
      outline: {
        backgroundColor: 'transparent',
        borderColor: disabled ? Colors.border : Colors.primary,
      },
      solid: {
        backgroundColor: disabled ? Colors.border : Colors.background,
        borderColor: disabled ? Colors.border : Colors.background,
      },
    };

    return {
      ...baseStyle,
      ...sizeStyles[size],
      ...variantStyles[variant],
    };
  };

  const getTextStyle = () => {
    const baseTextStyle = {
      fontWeight: '700' as const,
      fontSize: Typography.body.fontSize,
      textTransform: 'uppercase' as const,
      letterSpacing: 0.5,
    };

    const variantTextStyles = {
      primary: {
        color: disabled ? Colors.textSecondary : (textColor || Colors.background),
      },
      secondary: {
        color: disabled ? Colors.textSecondary : (textColor || Colors.background),
      },
      outline: {
        color: disabled ? Colors.textSecondary : (textColor || Colors.primary),
      },
      solid: {
        color: disabled ? Colors.textSecondary : (textColor || Colors.primary),
      },
    };

    return {
      ...baseTextStyle,
      ...variantTextStyles[variant],
    };
  };

  return (
    <TouchableOpacity
      style={[
        getButtonStyle(), 
        !disabled && !loading && styles.buttonShadow, 
        style
      ]}
      onPress={onPress}
      disabled={disabled || loading}
    >
      {loading ? (
        <ActivityIndicator color={variant === 'solid' ? Colors.primary : Colors.background} />
      ) : (
        <Text style={getTextStyle()}>{title}</Text>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  buttonShadow: {
    ...Shadow.md,
  },
});
