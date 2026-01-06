import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ScrollView } from 'react-native';
import { Card } from '../../components/Card';
import { Loading } from '../../components/Loading';
import api from '../../services/api';
import { API_ENDPOINTS } from '../../config/api';

const HomeScreen = ({ navigation }) => {
  const [shop, setShop] = useState(null);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const tenantSlug = 'demo-store';

      const [shopRes, productsRes, categoriesRes] = await Promise.all([
        api.get(API_ENDPOINTS.PUBLIC.SHOP(tenantSlug)),
        api.get(API_ENDPOINTS.PUBLIC.PRODUCTS(tenantSlug)),
        api.get(API_ENDPOINTS.PUBLIC.CATEGORIES(tenantSlug))
      ]);

      setShop(shopRes.data.data);
      setProducts(productsRes.data.data);
      setCategories(categoriesRes.data.data);
    } catch (error) {
      console.error('Load data error:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <Loading />;

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.shopName}>{shop?.name || 'Shop'}</Text>
        <Text style={styles.shopDesc}>Welcome to our store</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Categories</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {categories.map((category) => (
            <TouchableOpacity
              key={category.id}
              style={styles.categoryCard}
              onPress={() => navigation.navigate('Products', { categoryId: category.id })}
            >
              <Text style={styles.categoryName}>{category.name}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Featured Products</Text>
        {products.slice(0, 6).map((product) => (
          <TouchableOpacity
            key={product.id}
            onPress={() => navigation.navigate('ProductDetail', { slug: product.slug })}
          >
            <Card>
              <Text style={styles.productName}>{product.name}</Text>
              <Text style={styles.productPrice}>${product.price}</Text>
              {product.compare_at_price && (
                <Text style={styles.comparePrice}>${product.compare_at_price}</Text>
              )}
            </Card>
          </TouchableOpacity>
        ))}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB'
  },
  header: {
    padding: 24,
    backgroundColor: '#3B82F6'
  },
  shopName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFF'
  },
  shopDesc: {
    fontSize: 14,
    color: '#E0E7FF',
    marginTop: 4
  },
  section: {
    padding: 16
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 12
  },
  categoryCard: {
    backgroundColor: '#E0E7FF',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 20,
    marginRight: 12
  },
  categoryName: {
    fontSize: 14,
    fontWeight: '500',
    color: '#3B82F6'
  },
  productName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937'
  },
  productPrice: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#10B981',
    marginTop: 8
  },
  comparePrice: {
    fontSize: 14,
    color: '#9CA3AF',
    textDecorationLine: 'line-through',
    marginTop: 4
  }
});

export default HomeScreen;
