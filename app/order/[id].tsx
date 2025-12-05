import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Card } from '@/components/card';
import { Colors, Spacing, BorderRadius, Typography } from '@/constants/colors';
import { orderAPI, Order } from '@/services/order-api';

export default function OrderDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const orderId = parseInt(id as string);
        const orderData = await orderAPI.getOrder(orderId);
        setOrder(orderData);
      } catch (error) {
        console.error('Error fetching order:', error);
        Alert.alert('Error', 'Failed to load order details');
        router.back();
      } finally {
        setLoading(false);
      }
    };
    fetchOrder();
  }, [id]);

  const handleCancelOrder = async () => {
    if (!order) return;

    Alert.alert(
      'Cancel Order',
      'Are you sure you want to cancel this order?',
      [
        { text: 'No', style: 'cancel' },
        {
          text: 'Yes',
          style: 'destructive',
          onPress: async () => {
            try {
              await orderAPI.cancelOrder(order.id);
              const updatedOrder = await orderAPI.getOrder(order.id);
              setOrder(updatedOrder);
              Alert.alert('Success', 'Order cancelled successfully');
            } catch (error: any) {
              Alert.alert('Error', error.detail || 'Failed to cancel order');
            }
          },
        },
      ]
    );
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return Colors.warning;
      case 'confirmed':
        return Colors.info;
      case 'preparing':
        return Colors.primary;
      case 'ready':
        return Colors.success;
      case 'delivered':
        return Colors.success;
      case 'cancelled':
        return Colors.error;
      default:
        return Colors.textSecondary;
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading order details...</Text>
      </View>
    );
  }

  if (!order) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>Order not found</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView}>
        <View style={styles.content}>
          {/* Order Header */}
          <Card style={styles.headerCard}>
            <View style={styles.orderHeader}>
              <View>
                <Text style={styles.orderNumber}>Order #{order.id}</Text>
                <Text style={styles.orderDate}>{formatDate(order.created_at)}</Text>
              </View>
              <View style={[styles.statusBadge, { backgroundColor: getStatusColor(order.status) }]}>
                <Text style={styles.statusText}>{order.status_display}</Text>
              </View>
            </View>
          </Card>

          {/* Restaurant Info */}
          <Card style={styles.restaurantCard}>
            <Text style={styles.sectionTitle}>Restaurant</Text>
            <Text style={styles.restaurantName}>{order.restaurant.name}</Text>
            <Text style={styles.restaurantCuisine}>{order.restaurant.cuisine}</Text>
            <Text style={styles.restaurantAddress}>{order.restaurant.address}</Text>
            <View style={styles.rating}>
              <Ionicons name="star" size={16} color={Colors.secondary} />
              <Text style={styles.ratingText}>{order.restaurant.rating}</Text>
            </View>
          </Card>

          {/* Order Items */}
          <Card style={styles.itemsCard}>
            <Text style={styles.sectionTitle}>Order Items</Text>
            {order.items.map((item) => (
              <View key={item.id} style={styles.itemRow}>
                <View style={styles.itemInfo}>
                  <Text style={styles.itemName}>{item.food_item.name}</Text>
                  <Text style={styles.itemPrice}>
                    ₹{typeof item.price === 'string' ? parseFloat(item.price).toFixed(2) : (item.price || 0).toFixed(2)} each
                  </Text>
                </View>
                <View style={styles.itemQuantity}>
                  <Text style={styles.quantityText}>x{item.quantity}</Text>
                  <Text style={styles.itemSubtotal}>
                    ₹{typeof item.subtotal === 'string' ? parseFloat(item.subtotal).toFixed(2) : (item.subtotal || 0).toFixed(2)}
                  </Text>
                </View>
              </View>
            ))}
          </Card>

          {/* Delivery Information */}
          <Card style={styles.deliveryCard}>
            <Text style={styles.sectionTitle}>Delivery Information</Text>
            <View style={styles.infoRow}>
              <Ionicons name="location" size={20} color={Colors.textSecondary} />
              <Text style={styles.infoLabel}>Address:</Text>
            </View>
            <Text style={styles.infoText}>{order.delivery_address}</Text>
            
            <View style={styles.infoRow}>
              <Ionicons name="call" size={20} color={Colors.textSecondary} />
              <Text style={styles.infoLabel}>Phone:</Text>
            </View>
            <Text style={styles.infoText}>{order.phone_number}</Text>
            
            {order.special_instructions ? (
              <>
                <View style={styles.infoRow}>
                  <Ionicons name="information-circle" size={20} color={Colors.textSecondary} />
                  <Text style={styles.infoLabel}>Special Instructions:</Text>
                </View>
                <Text style={styles.infoText}>{order.special_instructions}</Text>
              </>
            ) : null}
          </Card>

          {/* Order Summary */}
          <Card style={styles.summaryCard}>
            <Text style={styles.sectionTitle}>Order Summary</Text>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Items ({order.items.length}):</Text>
              <Text style={styles.summaryValue}>
                ₹{order.items.reduce((sum, item) => {
                  const subtotal = typeof item.subtotal === 'string' ? parseFloat(item.subtotal) : (item.subtotal || 0);
                  return sum + subtotal;
                }, 0).toFixed(2)}
              </Text>
            </View>
            <View style={[styles.summaryRow, styles.totalRow]}>
              <Text style={styles.totalLabel}>Total Amount:</Text>
              <Text style={styles.totalAmount}>
                ₹{typeof order.total_amount === 'string' ? parseFloat(order.total_amount).toFixed(2) : (order.total_amount || 0).toFixed(2)}
              </Text>
            </View>
          </Card>

          {/* Actions */}
          {(order.status === 'pending' || order.status === 'confirmed') && (
            <Card style={styles.actionsCard}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={handleCancelOrder}
              >
                <Ionicons name="close-circle" size={20} color={Colors.error} />
                <Text style={styles.cancelButtonText}>Cancel Order</Text>
              </TouchableOpacity>
            </Card>
          )}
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
  errorText: {
    fontSize: 18,
    color: Colors.error,
    textAlign: 'center',
    marginTop: Spacing.xl,
  },
  headerCard: {
    marginBottom: Spacing.lg,
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  orderNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: Colors.text,
  },
  orderDate: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginTop: Spacing.xs,
  },
  statusBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.sm,
  },
  statusText: {
    color: Colors.background,
    fontSize: 14,
    fontWeight: 'bold',
  },
  restaurantCard: {
    marginBottom: Spacing.lg,
  },
  restaurantName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: Spacing.xs,
  },
  restaurantCuisine: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginBottom: Spacing.sm,
  },
  restaurantAddress: {
    fontSize: 14,
    color: Colors.text,
    marginBottom: Spacing.sm,
  },
  rating: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratingText: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginLeft: Spacing.xs,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: Spacing.md,
  },
  itemsCard: {
    marginBottom: Spacing.lg,
  },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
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
  itemPrice: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  itemQuantity: {
    alignItems: 'flex-end',
  },
  quantityText: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginBottom: Spacing.xs,
  },
  itemSubtotal: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.primary,
  },
  deliveryCard: {
    marginBottom: Spacing.lg,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  infoLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.text,
    marginLeft: Spacing.sm,
  },
  infoText: {
    fontSize: 14,
    color: Colors.text,
    marginBottom: Spacing.md,
    paddingLeft: Spacing.xl,
  },
  summaryCard: {
    marginBottom: Spacing.lg,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: Spacing.sm,
  },
  totalRow: {
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    paddingTop: Spacing.sm,
    marginTop: Spacing.sm,
  },
  summaryLabel: {
    fontSize: 16,
    color: Colors.textSecondary,
  },
  summaryValue: {
    fontSize: 16,
    color: Colors.text,
  },
  totalLabel: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.text,
  },
  totalAmount: {
    fontSize: 20,
    fontWeight: 'bold',
    color: Colors.primary,
  },
  actionsCard: {
    marginBottom: Spacing.xl,
  },
  cancelButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.error,
  },
  cancelButtonText: {
    color: Colors.error,
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: Spacing.sm,
  },
});
