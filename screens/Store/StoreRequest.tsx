import React, { useEffect, useState } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  FlatList,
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

interface StoreRequest {
  id: number;
  requested_quantity: number;
  status: string;
  created_at: string;
  product_name?: string;
}

export default function RequestListScreen() {
  const { user } = useUser();
  const [requests, setRequests] = useState<StoreRequest[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    if (!user?.store_id) return;
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('store_requests')
        .select(
          `
          id,
          requested_quantity,
          status,
          created_at,
          products(name)
        `,
        )
        .eq('store_id', user.store_id)
        .order('created_at', { ascending: false });

      if (error) throw error;

      // Map product name from the joined table
      const formattedData = (data || []).map((item: any) => ({
        ...item,
        product_name: item.products?.name || 'Unknown',
      }));

      setRequests(formattedData);
      setLoading(false);
    } catch (err: any) {
      setLoading(false);
      console.log('Error fetching requests:', err.message);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchRequests();
    setRefreshing(false);
  };

  const renderItem = ({ item }: { item: StoreRequest }) => (
    <View style={styles.requestCard}>
      <Text style={styles.productText}>Product: {item.product_name}</Text>
      <Text style={styles.quantityText}>
        Quantity: {item.requested_quantity}
      </Text>
      <Text style={styles.statusText}>Status: {item.status}</Text>
      <Text style={styles.dateText}>
        Requested at: {new Date(item.created_at).toLocaleString()}
      </Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Product Requests</Text>
      {loading && requests.length === 0 ? (
        <ActivityIndicator size="large" color="#00c6ff" />
      ) : (
        <FlatList
          data={requests}
          keyExtractor={item => item.id.toString()}
          renderItem={renderItem}
          contentContainerStyle={{ paddingBottom: vs(20) }}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          ListEmptyComponent={
            <Text style={styles.noRequestsText}>No requests found</Text>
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
  requestCard: {
    backgroundColor: '#111',
    padding: ms(12),
    marginBottom: vs(10),
    borderRadius: ms(10),
    borderWidth: 1,
    borderColor: '#00c6ff33',
  },
  productText: { color: '#fff', fontSize: ms(17), marginBottom: vs(4) },
  quantityText: { color: '#fff', fontSize: ms(15), marginBottom: vs(4) },
  statusText: { color: '#00c6ff', fontSize: ms(15), marginBottom: vs(4) },
  dateText: { color: '#aaa', fontSize: ms(13) },
  noRequestsText: {
    color: '#fff',
    fontSize: ms(16),
    alignSelf: 'center',
    marginTop: vs(20),
  },
});
