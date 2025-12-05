import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Card } from './card';
import { Colors, Spacing, BorderRadius, Typography } from '@/constants/colors';
import { useCart } from '@/context/CartContext';
import { FoodItem } from '@/services/food-api';

interface FoodItemCardProps {
  foodItem: FoodItem;
  onPress?: () => void;
}

export const FoodItemCard: React.FC<FoodItemCardProps> = ({ foodItem, onPress }) => {
  const { addToCart, loading } = useCart();

  // Debug logging to see what data we're getting
  console.log('FoodItem data:', foodItem);

  const handleAddToCart = async () => {
    try {
      await addToCart(foodItem.id);
      Alert.alert('Success', `${foodItem.name} added to cart!`);
    } catch (error: any) {
      Alert.alert('Error', error.detail || 'Failed to add item to cart');
    }
  };

  // Handle undefined price and convert Decimal to number
  const price = typeof foodItem.price === 'string' ? parseFloat(foodItem.price) : (foodItem.price || 0);
  const preparationTime = foodItem.preparation_time || 0;

  return (
    <Card style={styles.container}>
      <TouchableOpacity onPress={onPress} style={styles.content}>
        <View style={styles.imageContainer}>
          {foodItem.image_url ? (
            <Image source={{ uri: foodItem.image_url }} style={styles.image} />
          ) : (
            <View style={styles.placeholderImage}>
              <Ionicons name="restaurant" size={30} color={Colors.primary} />
            </View>
          )}
        </View>
        
        <View style={styles.info}>
          <Text style={styles.name}>{foodItem.name}</Text>
          <Text style={styles.description} numberOfLines={2}>
            {foodItem.description}
          </Text>
          <View style={styles.details}>
            <Text style={styles.price}>₹{price.toFixed(2)}</Text>
            <View style={styles.timeContainer}>
              <Ionicons name="time" size={14} color={Colors.textSecondary} />
              <Text style={styles.time}>{preparationTime} min</Text>
            </View>
          </View>
        </View>
        
        <TouchableOpacity 
          style={styles.addButton}
          onPress={handleAddToCart}
          disabled={loading}
        >
          <Ionicons name="add" size={20} color={Colors.background} />
        </TouchableOpacity>
      </TouchableOpacity>
    </Card>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: Spacing.sm,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  imageContainer: {
    width: 80,
    height: 80,
    marginRight: Spacing.md,
  },
  image: {
    width: '100%',
    height: '100%',
    borderRadius: BorderRadius.md,
  },
  placeholderImage: {
    width: '100%',
    height: '100%',
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
  },
  info: {
    flex: 1,
  },
  name: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: Spacing.xs,
  },
  description: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginBottom: Spacing.sm,
    lineHeight: 20,
  },
  details: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  price: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.primary,
  },
  timeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  time: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginLeft: Spacing.xs,
  },
  addButton: {
    width: 36,
    height: 36,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: Spacing.sm,
  },
});
