import React, { useEffect, useState } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
  Alert,
  ScrollView,
} from 'react-native';
import { supabase } from '../../utils/supabaseClient';
import { useRoute } from '@react-navigation/native';
import {
  scale as s,
  verticalScale as vs,
  moderateScale as ms,
} from 'react-native-size-matters';

interface PurchaseDetail {
  id: number;
  status: string;
  total_amount: number;
  delivery_address: string;
  created_at: string;
}

const STATUS_OPTIONS = [
  'cancel',
  'dispatched',
  'out for delivery',
  'delivered',
];

export default function OrderDetailScreen() {
  const route = useRoute<any>();
  const { orderId } = route.params;
  const [order, setOrder] = useState<PurchaseDetail | null>(null);
  const [loading, setLoading] = useState(false);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    fetchOrder();
  }, []);

  const fetchOrder = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('purchases')
        .select('id, status, total_amount, delivery_address, created_at')
        .eq('id', orderId)
        .single();

      if (error) throw error;
      setOrder(data);
      setLoading(false);
    } catch (err: any) {
      setLoading(false);
      Alert.alert('Error', 'Order not found');
      console.log('Fetch order error:', err.message);
    }
  };

  const updateStatus = async (newStatus: string) => {
    if (!order) return;
    setUpdating(true);
    try {
      const { error } = await supabase
        .from('purchases')
        .update({ status: newStatus })
        .eq('id', order.id);

      if (error) throw error;

      setOrder({ ...order, status: newStatus });
      setUpdating(false);
      Alert.alert('Success', `Status updated to "${newStatus}"`);
    } catch (err: any) {
      setUpdating(false);
      Alert.alert('Error', 'Failed to update status');
      console.log('Update status error:', err.message);
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <ActivityIndicator size="large" color="#00c6ff" />
      </SafeAreaView>
    );
  }

  if (!order) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.noOrdersText}>Order not found</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={{ paddingBottom: vs(20) }}>
        <Text style={styles.title}>Order Details</Text>
        <View style={styles.detailCard}>
          <Text style={styles.label}>Order ID:</Text>
          <Text style={styles.value}>{order.id}</Text>

          <Text style={styles.label}>Status:</Text>
          <Text style={styles.value}>{order.status}</Text>

          <Text style={styles.label}>Total Amount:</Text>
          <Text style={styles.value}>${order.total_amount}</Text>

          <Text style={styles.label}>Delivery Address:</Text>
          <Text style={styles.value}>{order.delivery_address}</Text>

          <Text style={styles.label}>Created At:</Text>
          <Text style={styles.value}>
            {new Date(order.created_at).toLocaleString()}
          </Text>
        </View>

        <Text style={[styles.title, { marginTop: vs(20) }]}>Update Status</Text>
        {STATUS_OPTIONS.map(status => (
          <TouchableOpacity
            key={status}
            style={styles.statusButton}
            onPress={() => updateStatus(status)}
            disabled={updating}
          >
            <Text style={styles.statusButtonText}>{status.toUpperCase()}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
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
  detailCard: {
    backgroundColor: '#111',
    padding: ms(12),
    borderRadius: ms(10),
    borderWidth: 1,
    borderColor: '#00c6ff33',
  },
  label: {
    color: '#00c6ff77',
    fontSize: ms(15),
    marginTop: vs(6),
  },
  value: {
    color: '#fff',
    fontSize: ms(17),
    marginBottom: vs(4),
  },
  noOrdersText: {
    color: '#fff',
    fontSize: ms(16),
    alignSelf: 'center',
    marginTop: vs(20),
  },
  statusButton: {
    backgroundColor: '#ff00ffbd',
    padding: ms(12),
    marginVertical: vs(6),
    borderRadius: ms(8),
    alignItems: 'center',
  },
  statusButtonText: {
    color: '#fff',
    fontSize: ms(16),
    fontWeight: 'bold',
  },
});
