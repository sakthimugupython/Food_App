import React from 'react';
import { TextInput, TextInputProps, StyleSheet, View } from 'react-native';
import { Colors, Spacing, BorderRadius, Typography } from '@/constants/colors';

interface CustomInputProps extends TextInputProps {
  error?: string;
}

export const CustomInput: React.FC<CustomInputProps> = ({ error, style, ...props }) => {
  return (
    <View style={styles.container}>
      <TextInput
        style={[styles.input, error && styles.inputError, style]}
        placeholderTextColor={Colors.textSecondary}
        {...props}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: Spacing.md,
  },
  input: {
    borderWidth: 2,
    borderColor: Colors.border,
    borderRadius: BorderRadius.lg,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.lg,
    fontSize: Typography.body.fontSize,
    color: Colors.text,
    backgroundColor: Colors.background,
    minHeight: 56,
  },
  inputError: {
    borderColor: Colors.error,
  },
});
