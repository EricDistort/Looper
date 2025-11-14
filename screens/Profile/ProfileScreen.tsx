import React, { useEffect, useState } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { supabase } from '../../utils/supabaseClient';
import { useUser } from '../../utils/UserContext';
import {
  scale as s,
  verticalScale as vs,
  moderateScale as ms,
} from 'react-native-size-matters';

export default function StoreProfileScreen() {
  const { user } = useUser();
  const [store, setStore] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchStoreInfo();
  }, []);

  const fetchStoreInfo = async () => {
    if (!user?.store_id) return;

    setLoading(true);

    const { data, error } = await supabase
      .from('stores')
      .select('id, name, cities(name, states(name))')
      .eq('id', user.store_id)
      .single();

    if (!error) setStore(data);

    setLoading(false);
  };

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Store Profile</Text>

      {loading ? (
        <ActivityIndicator size="large" color="#00c6ff" />
      ) : !store ? (
        <Text style={styles.text}>No store found</Text>
      ) : (
        <View style={styles.card}>
          <Text style={styles.label}>Store ID: {store.id}</Text>
          <Text style={styles.label}>Store Name: {store.name}</Text>
          <Text style={styles.label}>City: {store.cities?.name || 'N/A'}</Text>
          <Text style={styles.label}>
            State: {store.cities?.states?.name || 'N/A'}
          </Text>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: 'black', padding: ms(12) },
  title: {
    fontSize: ms(24),
    color: '#00c6ff',
    fontWeight: 'bold',
    marginBottom: vs(15),
    alignSelf: 'center',
  },
  card: {
    backgroundColor: '#111',
    padding: ms(14),
    borderRadius: ms(10),
    borderWidth: 1,
    borderColor: '#00c6ff44',
  },
  label: {
    color: '#fff',
    fontSize: ms(16),
    marginBottom: vs(8),
  },
  text: { color: '#fff', fontSize: ms(16), alignSelf: 'center' },
});
