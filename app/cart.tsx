import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  TextInput,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Card } from '@/components/card';
import { CustomButton } from '@/components/custom-button';
import { Colors, Spacing, BorderRadius, Typography } from '@/constants/colors';
import { useCart } from '@/context/CartContext';
import { orderAPI, CreateOrderData } from '@/services/order-api';

export default function CartScreen() {
  const router = useRouter();
  const { cart, loading, removeFromCart, updateQuantity, clearCart, refreshCart } = useCart();
  const [showCheckout, setShowCheckout] = useState(false);
  const [checkoutData, setCheckoutData] = useState<CreateOrderData>({
    delivery_address: '',
    phone_number: '',
    special_instructions: '',
  });
  const [placingOrder, setPlacingOrder] = useState(false);

  const handleQuantityChange = async (itemId: number, newQuantity: number) => {
    if (newQuantity <= 0) {
      await removeFromCart(itemId);
    } else {
      await updateQuantity(itemId, newQuantity);
    }
  };

  const handleCheckout = async () => {
    if (!checkoutData.delivery_address || !checkoutData.phone_number) {
      Alert.alert('Error', 'Please fill in delivery address and phone number');
      return;
    }

    try {
      setPlacingOrder(true);
      
      // Refresh cart right before placing order to ensure latest state
      console.log('🔄 Refreshing cart before order...');
      await refreshCart();
      
      // Double-check cart after refresh
      if (!cart || cart.items.length === 0) {
        Alert.alert('Error', 'Cart is empty. Please add items before placing order.');
        return;
      }
      
      console.log('📦 Cart state before order:', {
        items: cart.items.length,
        total: cart.total_price,
        restaurants: cart.items.map(item => item.food_item.restaurant_name)
      });
      
      console.log('📤 Placing order with data:', JSON.stringify(checkoutData, null, 2));
      
      const order = await orderAPI.createOrder(checkoutData);
      
      // Refresh cart after successful order
      await refreshCart();
      
      Alert.alert('Success', 'Order placed successfully!', [
        {
          text: 'View Orders',
          onPress: () => router.push('/orders'),
        },
        {
          text: 'Continue Shopping',
          onPress: () => router.push('/food-catalog'),
        },
      ]);
    } catch (error: any) {
      console.error('Order placement error:', error);
      console.error('Error response:', error.response?.data);
      console.error('Error status:', error.response?.status);
      console.error('Checkout data being sent:', checkoutData);
      
      let errorMessage = 'Failed to place order';
      
      if (error.response?.data) {
        // Extract specific validation errors from backend
        const backendErrors = error.response.data;
        if (typeof backendErrors === 'object') {
          const errorMessages = Object.values(backendErrors).flat();
          errorMessage = errorMessages.join(', ') || errorMessage;
        } else if (backendErrors.detail) {
          errorMessage = backendErrors.detail;
        }
      } else if (error.detail) {
        errorMessage = error.detail;
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      Alert.alert('Error', errorMessage);
    } finally {
      setPlacingOrder(false);
    }
  };

  const handleClearCart = () => {
    Alert.alert(
      'Clear Cart',
      'Are you sure you want to remove all items from your cart?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear',
          style: 'destructive',
          onPress: clearCart,
        },
      ]
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading cart...</Text>
      </View>
    );
  }

  if (!cart || cart.items.length === 0) {
    return (
      <View style={styles.container}>
        <ScrollView style={styles.scrollView}>
          <View style={styles.emptyContainer}>
            <Ionicons name="cart-outline" size={80} color={Colors.textSecondary} />
            <Text style={styles.emptyTitle}>Your cart is empty</Text>
            <Text style={styles.emptySubtext}>
              Add some delicious food to get started!
            </Text>
            <CustomButton
              title="Browse Food"
              onPress={() => router.push('/')}
              style={styles.browseButton}
            />
          </View>
        </ScrollView>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView}>
        <View style={styles.content}>
          {/* Cart Header */}
          <View style={styles.header}>
            <Text style={styles.title}>Shopping Cart</Text>
            <TouchableOpacity onPress={handleClearCart} style={styles.clearButton}>
              <Text style={styles.clearButtonText}>Clear All</Text>
            </TouchableOpacity>
          </View>

          {/* Cart Items */}
          <View style={styles.itemsContainer}>
            {cart.items.map((item) => {
              // Handle undefined values
              const price = typeof item.food_item.price === 'string' ? parseFloat(item.food_item.price) : (item.food_item.price || 0);
              const subtotal = typeof item.subtotal === 'string' ? parseFloat(item.subtotal) : (item.subtotal || 0);
              
              return (
              <Card key={item.id} style={styles.itemCard}>
                <View style={styles.itemContent}>
                  <View style={styles.itemInfo}>
                    <Text style={styles.itemName}>{item.food_item.name}</Text>
                    <Text style={styles.itemRestaurant}>
                      {item.food_item.restaurant_name}
                    </Text>
                    <Text style={styles.itemPrice}>
                      ₹{price.toFixed(2)}
                    </Text>
                  </View>
                  
                  <View style={styles.quantityControls}>
                    <TouchableOpacity
                      style={styles.quantityButton}
                      onPress={() => handleQuantityChange(item.id, item.quantity - 1)}
                    >
                      <Ionicons name="remove" size={16} color={Colors.primary} />
                    </TouchableOpacity>
                    <Text style={styles.quantityText}>{item.quantity}</Text>
                    <TouchableOpacity
                      style={styles.quantityButton}
                      onPress={() => handleQuantityChange(item.id, item.quantity + 1)}
                    >
                      <Ionicons name="add" size={16} color={Colors.primary} />
                    </TouchableOpacity>
                  </View>
                  
                  <View style={styles.itemTotal}>
                    <Text style={styles.itemTotalText}>
                      ₹{subtotal.toFixed(2)}
                    </Text>
                    <TouchableOpacity
                      style={styles.removeButton}
                      onPress={() => removeFromCart(item.id)}
                    >
                      <Ionicons name="trash-outline" size={20} color={Colors.error} />
                    </TouchableOpacity>
                  </View>
                </View>
              </Card>
            )})}
          </View>

          {/* Order Summary */}
          <Card style={styles.summaryCard}>
            <Text style={styles.summaryTitle}>Order Summary</Text>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Total Items:</Text>
              <Text style={styles.summaryValue}>{cart.total_items}</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Total Amount:</Text>
              <Text style={styles.summaryValue}>
                ₹{typeof cart.total_price === 'string' ? parseFloat(cart.total_price).toFixed(2) : (cart.total_price || 0).toFixed(2)}
              </Text>
            </View>
          </Card>

          {/* Checkout Form */}
          <Card style={styles.checkoutCard}>
            <Text style={styles.checkoutTitle}>Delivery Information</Text>
            <TextInput
              style={styles.input}
              placeholder="Delivery Address"
              value={checkoutData.delivery_address}
              onChangeText={(text) =>
                setCheckoutData({ ...checkoutData, delivery_address: text })
              }
              multiline
            />
            <TextInput
              style={styles.input}
              placeholder="Phone Number"
              value={checkoutData.phone_number}
              onChangeText={(text) =>
                setCheckoutData({ ...checkoutData, phone_number: text })
              }
              keyboardType="phone-pad"
            />
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Special Instructions (optional)"
              value={checkoutData.special_instructions}
              onChangeText={(text) =>
                setCheckoutData({ ...checkoutData, special_instructions: text })
              }
              multiline
              numberOfLines={3}
            />
            
            <CustomButton
              title={placingOrder ? "Placing Order..." : "Place Order"}
              onPress={handleCheckout}
              disabled={placingOrder}
              style={styles.checkoutButton}
            />
          </Card>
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
  content: {
    padding: Spacing.lg,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: Colors.text,
  },
  clearButton: {
    padding: Spacing.sm,
  },
  clearButtonText: {
    color: Colors.error,
    fontSize: 16,
    fontWeight: 'bold',
  },
  itemsContainer: {
    marginBottom: Spacing.lg,
  },
  itemCard: {
    marginBottom: Spacing.md,
  },
  itemContent: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
  },
  itemInfo: {
    flex: 1,
  },
  itemName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: Spacing.xs,
  },
  itemRestaurant: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginBottom: Spacing.xs,
  },
  itemPrice: {
    fontSize: 14,
    color: Colors.primary,
    fontWeight: 'bold',
  },
  quantityControls: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: Spacing.md,
  },
  quantityButton: {
    width: 30,
    height: 30,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
  },
  quantityText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.text,
    marginHorizontal: Spacing.md,
  },
  itemTotal: {
    alignItems: 'flex-end',
  },
  itemTotalText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.primary,
    marginBottom: Spacing.xs,
  },
  removeButton: {
    padding: Spacing.xs,
  },
  summaryCard: {
    marginBottom: Spacing.lg,
  },
  summaryTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: Spacing.md,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: Spacing.sm,
  },
  summaryLabel: {
    fontSize: 16,
    color: Colors.textSecondary,
  },
  summaryValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.text,
  },
  checkoutCard: {
    marginBottom: Spacing.xl,
  },
  checkoutTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: Spacing.md,
  },
  input: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    fontSize: 16,
    color: Colors.text,
    backgroundColor: Colors.background,
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  checkoutButton: {
    marginTop: Spacing.md,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: Spacing.xxl,
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: Colors.text,
    marginTop: Spacing.lg,
    marginBottom: Spacing.sm,
  },
  emptySubtext: {
    fontSize: 16,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginBottom: Spacing.xl,
  },
  browseButton: {
    paddingHorizontal: Spacing.xl,
  },
});
