import React, { useCallback, useState, useEffect, useMemo } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import {
  StyleSheet,
  ScrollView,
  Text,
  View,
  Image,
  FlatList,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
} from 'react-native';

import {
  getMenuFromDatabase,
  saveMenuToDatabase,
  filterMenuCategories,
  isMenuTableExisting,
  filterDishes
} from '../db/DatabaseExecutions';

import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons'; // Of gebruik react-native-vector-icons/Ionicons

import Header from '../header_and_footer/Header';

const API_URL =
  'https://raw.githubusercontent.com/Meta-Mobile-Developer-PC/Working-With-Data-API/main/capstone.json';
const IMAGE_BASE_URL =
  'https://github.com/Meta-Mobile-Developer-PC/Working-With-Data-API/blob/main/images/';

const CATEGORIES = ['Starters', 'Mains', 'Desserts', 'Drinks', 'Specials'];

export default function Home({navigation}) {
    const logo = require('../../assets/images/Logo.png');
  
  const [menuData, setMenuData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchVisible, setIsSearchVisible] = useState(false);
  const [image, setImage] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState(searchQuery);

  const fetchMenu = async () => {
      try {
        const response = await fetch(API_URL);
        const json = await response.json();
        const items = json.menu || [];
        setMenuData(items);
        if (items.length > 0) {
          await saveMenuToDatabase(items);
        }
      } catch (error) {
        console.error('Error fetching data from menu:', error);
      } finally {
        setLoading(false);
      }
    };

    const initMenu = async () => {
    try {
      const exists = await isMenuTableExisting();
      if(exists) {
        const dbItems = await getMenuFromDatabase();
        if (dbItems && dbItems.length > 0) {
          setMenuData(dbItems);
          setLoading(false);
          return; 
        }
      }
      } catch (error) {
        console.error('Error fetching data from database:', error);
      }

    await fetchMenu();
  };

  const applyCategoryFilter = async () => {
    const rows = await filterMenuCategories(selectedCategories);
    setMenuData(rows ?? []);
  };

  const updateFilteredMenu = async () => {
    const rows = await filterDishes(debouncedSearchQuery, selectedCategories);
    setMenuData(rows ?? []);
  };

  const loadData = async () => {
        const value = await AsyncStorage.multiGet(['name', 'lastName', 'image']);
        setFirstName(value[0][1] ?? '');
        setLastName(value[1][1] ?? '')
        setImage(value[2][1] ?? '');
    }

  
  useEffect(() => {
    loadData();
    initMenu();
}, []);

useEffect(() => {
  const timer = setTimeout(() => {
    setDebouncedSearchQuery(searchQuery);
  }, 500);

  return () => clearTimeout(timer);
}, [searchQuery]);

useEffect(() => {
  

  if (debouncedSearchQuery.length > 0) {
    updateFilteredMenu();
  } else {
    applyCategoryFilter();
  }
}, [selectedCategories, debouncedSearchQuery]);

  useFocusEffect(
  useCallback(() => {
    const loadData = async () => {
      const value = await AsyncStorage.multiGet(['name', 'lastName', 'image']);
      setFirstName(value[0][1] ?? '');
      setLastName(value[1][1] ?? '');
      setImage(value[2][1] ?? '');
    };

    loadData();
  }, [])
);


  // Categorie selectie wisselen (multi-select)
  function toggleCategory(category) {
        const lowerCat = category.toLowerCase();
        setSelectedCategories((prev) => prev.includes(lowerCat)
            ? prev.filter((item) => item !== lowerCat)
            : [...prev, lowerCat]
        );
    }

  

  
  // menu-item
  const renderMenuItem = ({ item }) => {
    const imageUrl = `${IMAGE_BASE_URL}${item.image}?raw=true`;

    return (
      <View style={styles.menuItemContainer}>
        <View style={styles.menuItemTextContainer}>
          <Text style={styles.menuItemTitle}>{item.name}</Text>
          <Text style={styles.menuItemDescription} numberOfLines={2}>
            {item.description}
          </Text>
          <Text style={styles.menuItemPrice}>${item.price.toFixed(2)}</Text>
        </View>
        <Image source={{ uri: imageUrl }} style={styles.menuItemImage} />
      </View>
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#495E57" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Header 
        navigation={navigation}
        image={image}
        firstName={firstName}
        lastName={lastName}
        avatarPressable /> 

      {/* Hero Section */}
      <View style={styles.heroSection}>
        <Text style={styles.heroTitle}>Little Lemon</Text>
        <View style={styles.heroBody}>
          <View style={styles.heroTextContainer}>
            <Text style={styles.heroSubtitle}>Chicago</Text>
            <Text style={styles.heroDescription}>
              We are a family owned Mediterranean restaurant, focused on
              traditional recipes served with a modern twist.
            </Text>
          </View>
          <Image
            source={{
              uri: `${IMAGE_BASE_URL}bruschetta.jpg?raw=true`,
            }}
            style={styles.heroImage}
          />
        </View>

        {/* searchbar */}
        <View style={styles.searchRow}>
          {isSearchVisible ? (
            <View style={styles.searchInputContainer}>
              <Ionicons name="search" size={20} color="#333333" />
              <TextInput
                style={styles.searchInput}
                placeholder="Search menu..."
                placeholderTextColor="#666"
                value={searchQuery}
                onChangeText={setSearchQuery}
                autoFocus
              />
              <TouchableOpacity
                onPress={() => {
                  setSearchQuery('');
                  setIsSearchVisible(false);
                }}
              >
                <Ionicons name="close-circle" size={20} color="#666" />
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity
              style={styles.searchButton}
              onPress={() => {
                setIsSearchVisible(true);
              }
            }
            >
              <Ionicons name="search" size={22} color="#333333" />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Filter section */}
      <View style={styles.deliverySection}>
        <Text style={styles.deliveryTitle}>ORDER FOR DELIVERY!</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoriesContainer}>
          {CATEGORIES.map((category) => {
            const isSelected = selectedCategories.includes(
              category.toLowerCase()
            );
            return (
              <TouchableOpacity
                key={category}
                style={[
                  styles.categoryPill,
                  isSelected && styles.categoryPillSelected,
                ]}
                onPress={() => toggleCategory(category)}
              >
                <Text
                  style={[
                    styles.categoryText,
                    isSelected && styles.categoryTextSelected,
                  ]}
                >
                  {category}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>
      <FlatList
        data={menuData}
        keyExtractor={(item, index) => `${item.name}-${index}`}
        renderItem={renderMenuItem}
        ItemSeparatorComponent={() => <View style={styles.itemSeparator} />}
        contentContainerStyle={styles.listContent}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
  listContent: {
    paddingBottom: 24,
  },
  heroSection: {
    backgroundColor: '#495E57',
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 20,
  },
  heroTitle: {
    fontSize: 40,
    fontWeight: 'bold',
    color: '#F4CE14',
    fontFamily: 'serif',
    lineHeight: 44,
  },
  heroBody: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
  },
  heroTextContainer: {
    flex: 1,
    paddingRight: 16,
  },
  heroSubtitle: {
    fontSize: 26,
    color: '#EDEFEE',
    fontFamily: 'serif',
    marginBottom: 12,
  },
  heroDescription: {
    fontSize: 15,
    color: '#EDEFEE',
    lineHeight: 21,
  },
  heroImage: {
    width: 130,
    height: 140,
    borderRadius: 16,
  },
  searchRow: {
    marginTop: 16,
  },
  searchButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#EDEFEE',
    justifyContent: 'center',
    alignItems: 'center',
  },
  searchInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EDEFEE',
    borderRadius: 22,
    paddingHorizontal: 14,
    height: 44,
  },
  searchInput: {
    flex: 1,
    marginLeft: 8,
    fontSize: 16,
    color: '#333333',
  },
  deliverySection: {
    paddingHorizontal: 16,
    paddingTop: 20,
    paddingBottom: 16,
  },
  deliveryTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#000000',
    marginBottom: 14,
  },
  categoriesContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  categoryPill: {
    backgroundColor: '#EDEFEE',
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 16,
  },
  categoryPillSelected: {
    backgroundColor: '#495E57',
  },
  categoryText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#495e57',
  },
  categoryTextSelected: {
    color: '#EDEFEE',
  },
  menuItemContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  menuItemTextContainer: {
    flex: 1,
    paddingRight: 16,
  },
  menuItemTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#000000',
    marginBottom: 6,
  },
  menuItemDescription: {
    fontSize: 14,
    color: '#495E57',
    lineHeight: 20,
    marginBottom: 8,
  },
  menuItemPrice: {
    fontSize: 15,
    fontWeight: '600',
    color: '#495E57',
  },
  menuItemImage: {
    width: 80,
    height: 80,
    resizeMode: 'cover',
  },
  itemSeparator: {
    height: 1,
    backgroundColor: '#EDEFEE',
    marginHorizontal: 16,
  },
});