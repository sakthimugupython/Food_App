import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { CustomButton } from '@/components/custom-button';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Card } from '@/components/card';
import { FoodItemCard } from '@/components/food-item-card';
import { CartIcon } from '@/components/cart-icon';
import { Colors, Spacing, BorderRadius, Typography, Shadow } from '@/constants/colors';
import { authAPI } from '@/services/api';
import { foodAPI } from '@/services/food-api';
import { FoodItem } from '@/services/food-api';

export default function HomeScreen() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [foodItems, setFoodItems] = useState<FoodItem[]>([]);
  const [foodLoading, setFoodLoading] = useState(true);

  useEffect(() => {
    const initializeApp = async () => {
      console.log('🔧 INITIALIZING APP - Checking auth...');
      
      // Step 1: Check if user is authenticated
      try {
        const token = await AsyncStorage.getItem('authToken');
        console.log('📱 Token exists:', !!token);
        
        if (!token) {
          console.log('❌ No token found - redirecting to login');
          router.replace('/login');
          return;
        }
        
        // Step 2: Test if token is valid
        try {
          const response = await fetch('http://192.168.1.10:8000/api/cart/', {
            headers: {
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'application/json',
            },
          });
          
          if (response.status === 401) {
            console.log('❌ Token invalid - clearing and redirecting to login');
            await AsyncStorage.multiRemove(['authToken', 'refreshToken', 'user']);
            router.replace('/login');
            return;
          }
          
          console.log('✅ Token is valid - fetching user data');
          const currentUser = await authAPI.getCurrentUser();
          setUser(currentUser);
          
        } catch (authError) {
          console.log('❌ Auth check failed - clearing tokens');
          await AsyncStorage.multiRemove(['authToken', 'refreshToken', 'user']);
          router.replace('/login');
          return;
        }
        
      } catch (error) {
        console.error('❌ App initialization failed:', error);
        router.replace('/login');
      } finally {
        setLoading(false);
      }
    };
    
    initializeApp();
  }, [router]);

  useEffect(() => {
    const fetchFoodItems = async () => {
      try {
        const items = await foodAPI.getFoodItems();
        setFoodItems(items); // Show all items
      } catch (error) {
        console.error('Error fetching food items:', error);
      } finally {
        setFoodLoading(false);
      }
    };
    
    fetchFoodItems();
  }, []);

  const handleLogout = async () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            try {
              await authAPI.logout();
              router.replace('/login');
            } catch (error) {
              console.error('Logout error:', error);
              Alert.alert('Error', 'Failed to logout');
            }
          },
        },
      ]
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  if (!user) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>Please login to continue</Text>
        <CustomButton
          title="Go to Login"
          onPress={() => router.replace('/login')}
          style={styles.loginButton}
        />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      {/* Header with user info */}
      <LinearGradient
        colors={Colors.gradientPrimary}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.header}
      >
        <View style={styles.headerContent}>
          <View style={styles.userInfo}>
            <View style={styles.avatarContainer}>
              <Ionicons name="person" size={40} color={Colors.background} />
            </View>
            <View style={styles.userDetails}>
              <ThemedText style={styles.welcomeText}>Welcome back!</ThemedText>
              <ThemedText style={styles.userName}>{user.name || user.email}</ThemedText>
            </View>
            <View style={styles.headerActions}>
              <CartIcon />
              <TouchableOpacity onPress={handleLogout} style={styles.logoutButton}>
                <Ionicons name="log-out-outline" size={24} color={Colors.background} />
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </LinearGradient>

      {/* Main content */}
      <View style={styles.content}>
        {/* Quick actions */}
        <Card style={styles.quickActionsCard}>
          <ThemedText style={styles.sectionTitle}>Quick Actions</ThemedText>
          <View style={styles.actionButtons}>
            <TouchableOpacity style={styles.actionButton} onPress={() => router.push('/food-catalog')}>
              <View style={styles.actionIcon}>
                <Ionicons name="search" size={24} color={Colors.primary} />
              </View>
              <Text style={styles.actionText}>Browse Food</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.actionButton} onPress={() => router.push('/cart')}>
              <View style={styles.actionIcon}>
                <Ionicons name="cart" size={24} color={Colors.success} />
              </View>
              <Text style={styles.actionText}>Cart</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.actionButton} onPress={() => router.push('/orders')}>
              <View style={styles.actionIcon}>
                <Ionicons name="receipt" size={24} color={Colors.info} />
              </View>
              <Text style={styles.actionText}>My Orders</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.actionButton}>
              <View style={styles.actionIcon}>
                <Ionicons name="heart" size={24} color={Colors.secondary} />
              </View>
              <Text style={styles.actionText}>Favorites</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.actionButton}>
              <View style={styles.actionIcon}>
                <Ionicons name="settings" size={24} color={Colors.text} />
              </View>
              <Text style={styles.actionText}>Settings</Text>
            </TouchableOpacity>
          </View>
        </Card>

        {/* Featured restaurants */}
        <Card style={styles.featuredCard}>
          <View style={styles.sectionHeader}>
            <ThemedText style={styles.sectionTitle}>Featured Restaurants</ThemedText>
            <TouchableOpacity onPress={() => router.push('/food-catalog')} style={styles.browseAllButton}>
              <Text style={styles.browseAllText}>Browse All</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.restaurantList}>
            <View style={styles.restaurantItem}>
              <View style={styles.restaurantImage}>
                <Ionicons name="restaurant" size={30} color={Colors.primary} />
              </View>
              <View style={styles.restaurantInfo}>
                <Text style={styles.restaurantName}>Pizza Palace</Text>
                <Text style={styles.restaurantCuisine}>Italian • Pizza</Text>
                <View style={styles.rating}>
                  <Ionicons name="star" size={16} color={Colors.secondary} />
                  <Text style={styles.ratingText}>4.8</Text>
                </View>
              </View>
              <TouchableOpacity style={styles.orderButton}>
                <Text style={styles.orderButtonText}>Order</Text>
              </TouchableOpacity>
            </View>
            
            <View style={styles.restaurantItem}>
              <View style={styles.restaurantImage}>
                <Ionicons name="restaurant" size={30} color={Colors.success} />
              </View>
              <View style={styles.restaurantInfo}>
                <Text style={styles.restaurantName}>Burger Barn</Text>
                <Text style={styles.restaurantCuisine}>American • Burgers</Text>
                <View style={styles.rating}>
                  <Ionicons name="star" size={16} color={Colors.secondary} />
                  <Text style={styles.ratingText}>4.6</Text>
                </View>
              </View>
              <TouchableOpacity style={styles.orderButton}>
                <Text style={styles.orderButtonText}>Order</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Card>

        {/* Popular Food Items */}
        <Card style={styles.foodItemsCard}>
          <View style={styles.sectionHeader}>
            <ThemedText style={styles.sectionTitle}>Popular Food Items</ThemedText>
            <TouchableOpacity onPress={() => router.push('/food-catalog')} style={styles.browseAllButton}>
              <Text style={styles.browseAllText}>Browse All</Text>
            </TouchableOpacity>
          </View>
          {foodLoading ? (
            <Text style={styles.loadingText}>Loading food items...</Text>
          ) : foodItems.length > 0 ? (
            foodItems.map((item) => (
              <FoodItemCard
                key={item.id}
                foodItem={item}
                onPress={() => router.push({ pathname: '/food-item/[id]', params: { id: item.id.toString() } })}
              />
            ))
          ) : (
            <Text style={styles.emptyText}>No food items available</Text>
          )}
        </Card>

        {/* Recent orders */}
        <Card style={styles.recentOrdersCard}>
          <View style={styles.sectionHeader}>
            <ThemedText style={styles.sectionTitle}>Recent Orders</ThemedText>
            <TouchableOpacity onPress={() => router.push('/orders')} style={styles.browseAllButton}>
              <Text style={styles.browseAllText}>View All</Text>
              <Ionicons name="arrow-forward" size={16} color={Colors.primary} />
            </TouchableOpacity>
          </View>
          <View style={styles.orderHistory}>
            <Text style={styles.emptyText}>No recent orders</Text>
            <Text style={styles.emptySubtext}>Order some delicious food to get started!</Text>
          </View>
        </Card>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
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
    fontSize: 16,
    color: Colors.text,
    textAlign: 'center',
    marginBottom: Spacing.lg,
  },
  loginButton: {
    alignSelf: 'center',
  },
  header: {
    paddingTop: Spacing.xxl,
    paddingBottom: Spacing.lg,
    paddingHorizontal: Spacing.lg,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  avatarContainer: {
    width: 60,
    height: 60,
    borderRadius: BorderRadius.full,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Spacing.md,
  },
  userDetails: {
    flex: 1,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  welcomeText: {
    fontSize: 14,
    color: Colors.background,
    opacity: 0.8,
  },
  userName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.background,
  },
  logoutButton: {
    padding: Spacing.sm,
  },
  content: {
    padding: Spacing.lg,
  },
  quickActionsCard: {
    marginBottom: Spacing.lg,
  },
  featuredCard: {
    marginBottom: Spacing.lg,
  },
  foodItemsCard: {
    marginBottom: Spacing.lg,
  },
  recentOrdersCard: {
    marginBottom: Spacing.lg,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: Spacing.md,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  browseAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  browseAllText: {
    fontSize: 14,
    color: Colors.primary,
    fontWeight: '600',
    marginRight: Spacing.xs,
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  actionButton: {
    alignItems: 'center',
    flex: 1,
  },
  actionIcon: {
    width: 50,
    height: 50,
    borderRadius: BorderRadius.lg,
    backgroundColor: Colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  actionText: {
    fontSize: 12,
    color: Colors.text,
    textAlign: 'center',
  },
  restaurantList: {
    gap: Spacing.md,
  },
  restaurantItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
  },
  restaurantImage: {
    width: 60,
    height: 60,
    borderRadius: BorderRadius.lg,
    backgroundColor: Colors.background,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Spacing.md,
  },
  restaurantInfo: {
    flex: 1,
  },
  restaurantName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.text,
  },
  restaurantCuisine: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginBottom: Spacing.xs,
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
  orderButton: {
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.md,
  },
  orderButtonText: {
    color: Colors.background,
    fontSize: 14,
    fontWeight: 'bold',
  },
  orderHistory: {
    alignItems: 'center',
    paddingVertical: Spacing.xl,
  },
  emptyText: {
    fontSize: 16,
    color: Colors.textSecondary,
    marginBottom: Spacing.sm,
  },
  emptySubtext: {
    fontSize: 14,
    color: Colors.textSecondary,
    opacity: 0.7,
  },
});
