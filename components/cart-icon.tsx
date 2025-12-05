import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useCart } from '@/context/CartContext';
import { useRouter } from 'expo-router';
import { Colors, Spacing, BorderRadius } from '@/constants/colors';

interface CartIconProps {
  style?: any;
}

export const CartIcon: React.FC<CartIconProps> = ({ style }) => {
  const { cart } = useCart();
  const router = useRouter();
  
  const itemCount = cart?.total_items || 0;

  const handlePress = () => {
    router.push('/cart');
  };

  return (
    <TouchableOpacity style={[styles.container, style]} onPress={handlePress}>
      <Ionicons name="cart" size={24} color={Colors.text} />
      {itemCount > 0 && (
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{itemCount > 99 ? '99+' : itemCount}</Text>
        </View>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    padding: Spacing.sm,
  },
  badge: {
    position: 'absolute',
    top: 0,
    right: 0,
    backgroundColor: Colors.secondary,
    borderRadius: BorderRadius.full,
    minWidth: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: Spacing.xs,
  },
  badgeText: {
    color: Colors.background,
    fontSize: 10,
    fontWeight: 'bold',
  },
});
