import React, { useEffect, useState } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { supabase } from '../../utils/supabaseClient';
import { useUser } from '../../utils/UserContext';
import {
  scale as s,
  verticalScale as vs,
  moderateScale as ms,
} from 'react-native-size-matters';

interface Purchase {
  id: number;
  status: string;
}

export default function OrdersScreen({ navigation }: any) {
  const { user } = useUser(); // store owner info
  const [orders, setOrders] = useState<Purchase[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchOrders();

    // Refetch orders whenever this screen comes into focus
    const unsubscribe = navigation.addListener('focus', fetchOrders);
    return unsubscribe;
  }, [navigation]);

  const fetchOrders = async () => {
    if (!user?.store_id) return;
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('purchases')
        .select('id, status')
        .eq('store_id', user.store_id) // only orders for this store
        .order('id', { ascending: false });

      if (error) throw error;

      setOrders(data || []);
      setLoading(false);
    } catch (err: any) {
      setLoading(false);
      console.log('Error fetching orders:', err.message);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchOrders();
    setRefreshing(false);
  };

  const renderItem = ({ item }: { item: Purchase }) => (
    <TouchableOpacity
      style={styles.orderCard}
      onPress={() => navigation.navigate('OrderDetail', { orderId: item.id })}
    >
      <Text style={styles.orderText}>Order ID: {item.id}</Text>
      <Text style={styles.statusText}>Status: {item.status}</Text>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Orders</Text>
      {loading && orders.length === 0 ? (
        <ActivityIndicator size="large" color="#00c6ff" />
      ) : (
        <FlatList
          data={orders}
          keyExtractor={item => item.id.toString()}
          renderItem={renderItem}
          contentContainerStyle={{ paddingBottom: vs(20) }}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          ListEmptyComponent={
            <Text style={styles.noOrdersText}>No orders found</Text>
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: 'black', padding: ms(10) },
  title: {
    fontSize: ms(24),
    color: '#00c6ff',
    fontWeight: 'bold',
    marginBottom: vs(10),
    alignSelf: 'center',
  },
  orderCard: {
    backgroundColor: '#111',
    padding: ms(12),
    marginBottom: vs(10),
    borderRadius: ms(10),
    borderWidth: 1,
    borderColor: '#00c6ff33',
  },
  orderText: { color: '#fff', fontSize: ms(17), marginBottom: vs(4) },
  statusText: { color: '#00c6ff', fontSize: ms(15) },
  noOrdersText: {
    color: '#fff',
    fontSize: ms(16),
    alignSelf: 'center',
    marginTop: vs(20),
  },
});
