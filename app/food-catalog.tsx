import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Card } from '@/components/card';
import { FoodItemCard } from '@/components/food-item-card';
import { Colors, Spacing, BorderRadius, Typography } from '@/constants/colors';
import { foodAPI, Restaurant, FoodItem } from '@/services/food-api';

export default function FoodCatalogScreen() {
  const router = useRouter();
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [foodItems, setFoodItems] = useState<FoodItem[]>([]);
  const [filteredItems, setFilteredItems] = useState<FoodItem[]>([]);
  const [selectedRestaurant, setSelectedRestaurant] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'all' | 'restaurants'>('all');

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    filterItems();
  }, [foodItems, selectedRestaurant, searchQuery]);

  const fetchData = async () => {
    try {
      const [restaurantsData, foodItemsData] = await Promise.all([
        foodAPI.getRestaurants(),
        foodAPI.getFoodItems(),
      ]);
      setRestaurants(restaurantsData);
      setFoodItems(foodItemsData);
    } catch (error) {
      console.error('Error fetching data:', error);
      Alert.alert('Error', 'Failed to load food catalog');
    } finally {
      setLoading(false);
    }
  };

  const filterItems = () => {
    let filtered = foodItems;

    // Filter by restaurant
    if (selectedRestaurant) {
      filtered = filtered.filter(item => item.restaurant === selectedRestaurant);
    }

    // Filter by search query
    if (searchQuery) {
      filtered = filtered.filter(item =>
        item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.description.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    setFilteredItems(filtered);
  };

  const handleRestaurantPress = (restaurantId: number) => {
    if (selectedRestaurant === restaurantId) {
      setSelectedRestaurant(null);
    } else {
      setSelectedRestaurant(restaurantId);
    }
  };

  const getRestaurantName = (restaurantId: number) => {
    const restaurant = restaurants.find(r => r.id === restaurantId);
    return restaurant?.name || 'Unknown';
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading catalog...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Food Catalog</Text>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={Colors.text} />
        </TouchableOpacity>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <View style={styles.searchInputContainer}>
          <Ionicons name="search" size={20} color={Colors.textSecondary} style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search food items..."
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholderTextColor={Colors.textSecondary}
          />
          {searchQuery ? (
            <TouchableOpacity onPress={() => setSearchQuery('')} style={styles.clearButton}>
              <Ionicons name="close-circle" size={20} color={Colors.textSecondary} />
            </TouchableOpacity>
          ) : null}
        </View>
      </View>

      {/* Tabs */}
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'all' && styles.activeTab]}
          onPress={() => setActiveTab('all')}
        >
          <Text style={[styles.tabText, activeTab === 'all' && styles.activeTabText]}>
            All Items
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'restaurants' && styles.activeTab]}
          onPress={() => setActiveTab('restaurants')}
        >
          <Text style={[styles.tabText, activeTab === 'restaurants' && styles.activeTabText]}>
            Restaurants
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.scrollView}>
        <View style={styles.content}>
          {activeTab === 'all' ? (
            <>
              {/* Restaurant Filter */}
              <Card style={styles.filterCard}>
                <Text style={styles.filterTitle}>Filter by Restaurant</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.restaurantFilter}>
                  <TouchableOpacity
                    style={[styles.filterChip, selectedRestaurant === null && styles.activeFilterChip]}
                    onPress={() => setSelectedRestaurant(null)}
                  >
                    <Text style={[styles.filterChipText, selectedRestaurant === null && styles.activeFilterChipText]}>
                      All
                    </Text>
                  </TouchableOpacity>
                  {restaurants.map((restaurant) => (
                    <TouchableOpacity
                      key={restaurant.id}
                      style={[styles.filterChip, selectedRestaurant === restaurant.id && styles.activeFilterChip]}
                      onPress={() => handleRestaurantPress(restaurant.id)}
                    >
                      <Text style={[styles.filterChipText, selectedRestaurant === restaurant.id && styles.activeFilterChipText]}>
                        {restaurant.name}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </Card>

              {/* Food Items */}
              <View style={styles.itemsContainer}>
                {filteredItems.length > 0 ? (
                  filteredItems.map((item) => (
                    <FoodItemCard
                      key={item.id}
                      foodItem={item}
                      onPress={() => router.push({ pathname: '/food-item/[id]', params: { id: item.id.toString() } })}
                    />
                  ))
                ) : (
                  <View style={styles.emptyContainer}>
                    <Ionicons name="search" size={60} color={Colors.textSecondary} />
                    <Text style={styles.emptyTitle}>No items found</Text>
                    <Text style={styles.emptySubtext}>
                      Try adjusting your filters or search query
                    </Text>
                  </View>
                )}
              </View>
            </>
          ) : (
            <>
              {/* Restaurants List */}
              <View style={styles.restaurantsContainer}>
                {restaurants.map((restaurant) => (
                  <Card key={restaurant.id} style={styles.restaurantCard}>
                    <TouchableOpacity
                      style={styles.restaurantContent}
                      onPress={() => {
                        setSelectedRestaurant(restaurant.id);
                        setActiveTab('all');
                      }}
                    >
                      <View style={styles.restaurantImage}>
                        <Ionicons name="restaurant" size={40} color={Colors.primary} />
                      </View>
                      <View style={styles.restaurantInfo}>
                        <Text style={styles.restaurantName}>{restaurant.name}</Text>
                        <Text style={styles.restaurantCuisine}>{restaurant.cuisine}</Text>
                        <Text style={styles.restaurantAddress}>{restaurant.address}</Text>
                        <View style={styles.rating}>
                          <Ionicons name="star" size={16} color={Colors.secondary} />
                          <Text style={styles.ratingText}>{restaurant.rating}</Text>
                        </View>
                      </View>
                      <View style={styles.restaurantArrow}>
                        <Ionicons name="chevron-forward" size={20} color={Colors.textSecondary} />
                      </View>
                    </TouchableOpacity>
                  </Card>
                ))}
              </View>
            </>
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 18,
    color: Colors.text,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.xl,
    paddingBottom: Spacing.md,
    backgroundColor: Colors.background,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: Colors.text,
  },
  backButton: {
    padding: Spacing.sm,
  },
  searchContainer: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.md,
  },
  searchInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    paddingHorizontal: Spacing.md,
  },
  searchIcon: {
    marginRight: Spacing.sm,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: Colors.text,
    paddingVertical: Spacing.md,
  },
  clearButton: {
    padding: Spacing.xs,
  },
  tabContainer: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.md,
  },
  tab: {
    flex: 1,
    paddingVertical: Spacing.sm,
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  activeTab: {
    borderBottomColor: Colors.primary,
  },
  tabText: {
    fontSize: 16,
    color: Colors.textSecondary,
    fontWeight: '500',
  },
  activeTabText: {
    color: Colors.primary,
    fontWeight: 'bold',
  },
  scrollView: {
    flex: 1,
  },
  content: {
    paddingHorizontal: Spacing.lg,
  },
  filterCard: {
    marginBottom: Spacing.lg,
  },
  filterTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: Spacing.md,
  },
  restaurantFilter: {
    flexDirection: 'row',
  },
  filterChip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surface,
    marginRight: Spacing.sm,
  },
  activeFilterChip: {
    backgroundColor: Colors.primary,
  },
  filterChipText: {
    fontSize: 14,
    color: Colors.textSecondary,
    fontWeight: '500',
  },
  activeFilterChipText: {
    color: Colors.background,
  },
  itemsContainer: {
    paddingBottom: Spacing.xl,
  },
  restaurantsContainer: {
    paddingBottom: Spacing.xl,
  },
  restaurantCard: {
    marginBottom: Spacing.md,
  },
  restaurantContent: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.md,
  },
  restaurantImage: {
    width: 60,
    height: 60,
    borderRadius: BorderRadius.lg,
    backgroundColor: Colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Spacing.md,
  },
  restaurantInfo: {
    flex: 1,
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
    marginBottom: Spacing.xs,
  },
  restaurantAddress: {
    fontSize: 12,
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
  restaurantArrow: {
    padding: Spacing.sm,
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: Spacing.xxl,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.text,
    marginTop: Spacing.lg,
    marginBottom: Spacing.sm,
  },
  emptySubtext: {
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
});
