import React, { useState } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import {
  scale as s,
  verticalScale as vs,
  moderateScale as ms,
} from 'react-native-size-matters';
import LinearGradient from 'react-native-linear-gradient';
import LottieView from 'lottie-react-native';
import { supabase } from '../utils/supabaseClient';
import { useUser } from '../utils/UserContext';
import ScreenWrapper from '../utils/ScreenWrapper';

type RootStackParamList = {
  Login: undefined;
  Main: undefined;
};

export default function LoginScreen() {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { setUser } = useUser();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!username.trim() || !password.trim())
      return Alert.alert('Fill all fields');
    setLoading(true);

    try {
      const { data: store, error } = await supabase
        .from('stores')
        .select('*')
        .eq('username', username.trim())
        .maybeSingle();

      if (error) throw error;
      if (!store) {
        setLoading(false);
        return Alert.alert('Store not found');
      }

      if (store.password === password.trim()) {
        setLoading(false);
        // Save store info to UserContext with store_id
        setUser({ ...store, store_id: store.id });
        navigation.replace('Main');
      } else {
        setLoading(false);
        Alert.alert('Invalid password');
      }
    } catch (err: any) {
      setLoading(false);
      Alert.alert('Login Error', err.message);
    }
  };

  return (
    <ScreenWrapper>
      <SafeAreaView style={styles.safeArea}>
        {loading && (
          <View style={styles.fullScreenContainer}>
            <LottieView
              source={require('./LoginMedia/loginanimation2.json')}
              autoPlay
              loop
              style={styles.fullScreenAnimation}
            />
          </View>
        )}
        <LinearGradient
          colors={['#00c6ff', '#ff00ff']}
          style={{ padding: ms(2), borderRadius: ms(14) }}
        >
          <View style={styles.container}>
            <Text style={styles.title}>Store Login</Text>

            <TextInput
              placeholder="Username"
              style={styles.input}
              value={username}
              onChangeText={setUsername}
              autoCapitalize="none"
              placeholderTextColor="#00c8ff56"
            />
            <TextInput
              placeholder="Password"
              style={styles.input}
              value={password}
              secureTextEntry
              onChangeText={setPassword}
              autoCapitalize="none"
              placeholderTextColor="#00c8ff56"
            />

            <TouchableOpacity onPress={handleLogin} style={styles.button}>
              <Text style={styles.btntxt}>Login</Text>
            </TouchableOpacity>
          </View>
        </LinearGradient>
      </SafeAreaView>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: ms(8),
  },
  fullScreenContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1,
  },
  fullScreenAnimation: {
    width: s(620),
    height: s(620),
    backgroundColor: 'black',
  },
  container: {
    justifyContent: 'center',
    alignItems: 'center',
    padding: s(14),
    backgroundColor: 'black',
    borderRadius: ms(14),
  },
  title: {
    fontSize: ms(26),
    marginBottom: vs(22),
    color: '#00c6ff',
    fontWeight: 'bold',
  },
  input: {
    width: '80%',
    paddingVertical: ms(10),
    marginBottom: vs(12),
    backgroundColor: 'transparent',
    color: '#00c6ff',
    borderRadius: ms(4),
    fontSize: ms(17),
    borderBottomWidth: 0.5,
    borderBottomColor: '#00c8ff7e',
  },
  button: {
    padding: ms(14),
    borderRadius: ms(8),
    marginTop: vs(12),
    alignItems: 'center',
    backgroundColor: '#ff00ffbd',
    width: '48%',
  },
  btntxt: { color: '#fff', fontWeight: 'bold', fontSize: ms(17) },
});
