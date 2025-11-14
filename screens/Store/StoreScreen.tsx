import React, { useEffect, useState } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  FlatList,
  TouchableOpacity,
  TextInput,
  Modal,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { supabase } from '../../utils/supabaseClient';
import { useUser } from '../../utils/UserContext';
import {
  scale as s,
  verticalScale as vs,
  moderateScale as ms,
} from 'react-native-size-matters';

interface Product {
  id: number;
  name: string;
}

export default function ProductRequestScreen({ navigation }: any) {
  const { user } = useUser();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [quantity, setQuantity] = useState<string>('');

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.from('products').select('*');
      if (error) throw error;
      setProducts(data || []);
      setLoading(false);
    } catch (err: any) {
      setLoading(false);
      console.log('Error fetching products:', err.message);
    }
  };

  const handleRequest = async () => {
    if (!selectedProduct || !quantity) return Alert.alert('Enter quantity');

    const requestedQuantity = parseInt(quantity);
    if (isNaN(requestedQuantity) || requestedQuantity <= 0)
      return Alert.alert('Enter valid quantity');

    try {
      const { error } = await supabase.from('store_requests').insert([
        {
          store_id: user.store_id,
          product_id: selectedProduct.id,
          requested_quantity: requestedQuantity,
        },
      ]);

      if (error) throw error;
      Alert.alert('Request submitted');
      setModalVisible(false);
      setQuantity('');
    } catch (err: any) {
      Alert.alert('Error', err.message);
    }
  };

  const renderProduct = ({ item }: { item: Product }) => (
    <TouchableOpacity
      style={styles.productCard}
      onPress={() => {
        setSelectedProduct(item);
        setModalVisible(true);
      }}
    >
      <Text style={styles.productText}>
        {item.id} - {item.name}
      </Text>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <TouchableOpacity
        style={styles.requestListButton}
        onPress={() => navigation.navigate('RequestList')}
      >
        <Text style={{ color: '#fff', fontWeight: 'bold' }}>Requests</Text>
      </TouchableOpacity>

      {loading ? (
        <ActivityIndicator size="large" color="#00c6ff" />
      ) : (
        <FlatList
          data={products}
          keyExtractor={item => item.id.toString()}
          renderItem={renderProduct}
          contentContainerStyle={{ paddingBottom: vs(20) }}
        />
      )}

      {/* Modal for request quantity */}
      <Modal transparent visible={modalVisible} animationType="fade">
        <View style={styles.modalBackground}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>
              Request {selectedProduct?.name}
            </Text>
            <TextInput
              placeholder="Enter quantity"
              style={styles.input}
              keyboardType="numeric"
              value={quantity}
              onChangeText={setQuantity}
            />
            <TouchableOpacity style={styles.button} onPress={handleRequest}>
              <Text style={styles.buttonText}>Request</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.button, { backgroundColor: '#ff4444' }]}
              onPress={() => setModalVisible(false)}
            >
              <Text style={styles.buttonText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: 'black', padding: ms(10) },
  productCard: {
    backgroundColor: '#111',
    padding: ms(12),
    marginBottom: vs(10),
    borderRadius: ms(10),
    borderWidth: 1,
    borderColor: '#00c6ff33',
  },
  productText: { color: '#fff', fontSize: ms(17) },
  modalBackground: {
    flex: 1,
    backgroundColor: '#000000aa',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    backgroundColor: '#111',
    padding: ms(20),
    borderRadius: ms(10),
    width: '80%',
    alignItems: 'center',
  },
  modalTitle: { color: '#00c6ff', fontSize: ms(20), marginBottom: vs(10) },
  input: {
    width: '80%',
    paddingVertical: ms(10),
    marginBottom: vs(12),
    backgroundColor: '#222',
    color: '#fff',
    borderRadius: ms(4),
    fontSize: ms(17),
    textAlign: 'center',
  },
  button: {
    backgroundColor: '#00c6ff',
    padding: ms(12),
    marginVertical: vs(6),
    borderRadius: ms(8),
    width: '80%',
    alignItems: 'center',
  },
  buttonText: { color: '#fff', fontWeight: 'bold', fontSize: ms(16) },
  requestListButton: {
    position: 'absolute',
    top: vs(10),
    right: s(10),
    zIndex: 10,
    backgroundColor: '#ff00ff',
    padding: ms(10),
    borderRadius: ms(8),
  },
});
