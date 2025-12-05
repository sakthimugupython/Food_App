import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Card } from '@/components/card';
import { CustomButton } from '@/components/custom-button';
import { Colors, Spacing, BorderRadius, Typography } from '@/constants/colors';
import { useCart } from '@/context/CartContext';
import { foodAPI, FoodItem } from '@/services/food-api';

export default function FoodItemDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const { addToCart, loading } = useCart();
  const [foodItem, setFoodItem] = useState<FoodItem | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [loadingItem, setLoadingItem] = useState(true);

  useEffect(() => {
    const fetchFoodItem = async () => {
      try {
        const items = await foodAPI.getFoodItems();
        const item = items.find(item => item.id === parseInt(id as string));
        if (item) {
          setFoodItem(item);
        } else {
          Alert.alert('Error', 'Food item not found');
          router.back();
        }
      } catch (error) {
        console.error('Error fetching food item:', error);
        Alert.alert('Error', 'Failed to load food item');
        router.back();
      } finally {
        setLoadingItem(false);
      }
    };
    fetchFoodItem();
  }, [id]);

  const handleAddToCart = async () => {
    if (!foodItem) return;
    
    try {
      await addToCart(foodItem.id, quantity);
      Alert.alert('Success', `${foodItem.name} added to cart!`, [
        {
          text: 'Continue Shopping',
          onPress: () => router.back(),
        },
        {
          text: 'View Cart',
          onPress: () => router.push('/cart'),
        },
      ]);
    } catch (error: any) {
      Alert.alert('Error', error.detail || 'Failed to add item to cart');
    }
  };

  const incrementQuantity = () => {
    setQuantity(prev => prev + 1);
  };

  const decrementQuantity = () => {
    if (quantity > 1) {
      setQuantity(prev => prev - 1);
    }
  };

  if (loadingItem) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading food item...</Text>
      </View>
    );
  }

  if (!foodItem) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>Food item not found</Text>
      </View>
    );
  }

  // Handle undefined values and convert Decimal to number (safe after null check)
  const price = typeof foodItem.price === 'string' ? parseFloat(foodItem.price) : (foodItem.price || 0);
  const preparationTime = foodItem.preparation_time || 0;

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView}>
        {/* Header Image */}
        <View style={styles.imageContainer}>
          {foodItem.image_url ? (
            <Image source={{ uri: foodItem.image_url }} style={styles.image} />
          ) : (
            <View style={styles.placeholderImage}>
              <Ionicons name="restaurant" size={60} color={Colors.primary} />
            </View>
          )}
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color={Colors.background} />
          </TouchableOpacity>
        </View>

        <View style={styles.content}>
          {/* Food Item Info */}
          <Card style={styles.infoCard}>
            <Text style={styles.name}>{foodItem.name}</Text>
            <Text style={styles.restaurant}>{foodItem.restaurant_name}</Text>
            <View style={styles.priceRow}>
              <Text style={styles.price}>₹{price.toFixed(2)}</Text>
              <View style={styles.timeContainer}>
                <Ionicons name="time" size={16} color={Colors.textSecondary} />
                <Text style={styles.time}>{preparationTime} min</Text>
              </View>
            </View>
            <View style={styles.categoryContainer}>
              <Text style={styles.category}>{foodItem.category}</Text>
            </View>
          </Card>

          {/* Description */}
          <Card style={styles.descriptionCard}>
            <Text style={styles.sectionTitle}>Description</Text>
            <Text style={styles.description}>{foodItem.description}</Text>
          </Card>

          {/* Quantity Selector */}
          <Card style={styles.quantityCard}>
            <Text style={styles.sectionTitle}>Quantity</Text>
            <View style={styles.quantityControls}>
              <TouchableOpacity
                style={styles.quantityButton}
                onPress={decrementQuantity}
                disabled={quantity <= 1}
              >
                <Ionicons name="remove" size={20} color={quantity <= 1 ? Colors.textSecondary : Colors.primary} />
              </TouchableOpacity>
              <Text style={styles.quantityText}>{quantity}</Text>
              <TouchableOpacity
                style={styles.quantityButton}
                onPress={incrementQuantity}
              >
                <Ionicons name="add" size={20} color={Colors.primary} />
              </TouchableOpacity>
            </View>
          </Card>

          {/* Add to Cart Button */}
          <View style={styles.addToCartContainer}>
            <CustomButton
              title={loading ? "Adding..." : `Add to Cart - ₹${(price * quantity).toFixed(2)}`}
              onPress={handleAddToCart}
              disabled={loading}
              style={styles.addToCartButton}
            />
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollView: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 18,
    color: Colors.text,
  },
  errorText: {
    fontSize: 18,
    color: Colors.error,
    textAlign: 'center',
    marginTop: Spacing.xl,
  },
  imageContainer: {
    position: 'relative',
    height: 250,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  placeholderImage: {
    width: '100%',
    height: '100%',
    backgroundColor: Colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
  },
  backButton: {
    position: 'absolute',
    top: Spacing.lg,
    left: Spacing.lg,
    width: 40,
    height: 40,
    borderRadius: BorderRadius.full,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    padding: Spacing.lg,
  },
  infoCard: {
    marginBottom: Spacing.lg,
  },
  name: {
    fontSize: 24,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: Spacing.sm,
  },
  restaurant: {
    fontSize: 16,
    color: Colors.textSecondary,
    marginBottom: Spacing.md,
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  price: {
    fontSize: 28,
    fontWeight: 'bold',
    color: Colors.primary,
  },
  timeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  time: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginLeft: Spacing.xs,
  },
  categoryContainer: {
    alignSelf: 'flex-start',
  },
  category: {
    fontSize: 14,
    color: Colors.primary,
    backgroundColor: Colors.surface,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.md,
  },
  descriptionCard: {
    marginBottom: Spacing.lg,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: Spacing.md,
  },
  description: {
    fontSize: 16,
    color: Colors.text,
    lineHeight: 24,
  },
  quantityCard: {
    marginBottom: Spacing.lg,
  },
  quantityControls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.lg,
  },
  quantityButton: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
  },
  quantityText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: Colors.text,
    minWidth: 40,
    textAlign: 'center',
  },
  addToCartContainer: {
    marginBottom: Spacing.xl,
  },
  addToCartButton: {
    paddingVertical: Spacing.lg,
  },
});
