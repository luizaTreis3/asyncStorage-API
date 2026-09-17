import { useEffect, useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import Cadastro from '../screens/cadastro';
import ListaUsuarios from '../screens/listaUsuarios';
import Login from '../screens/login';
import Localizacao from '../screens/localizacao';

const Stack = createNativeStackNavigator();

export default function StackNavigator() {
  const [usuario, setUsuario] = useState(undefined);

  useEffect(() => {
    async function carregarSessao() {
      try {
        const sessaoSalva = await AsyncStorage.getItem('usuario');
        setUsuario(sessaoSalva ? JSON.parse(sessaoSalva) : null);
      } catch (erro) {
        setUsuario(null);
      }
    }

    carregarSessao();
  }, []);

  if (usuario === undefined) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" />
        <Text>Verificando sessão...</Text>
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName={usuario ? 'Localizacao' : 'login'}>
        
        <Stack.Screen 
          name="login" 
          component={Login} 
        />

        <Stack.Screen 
          name="Cadastro" 
          component={Cadastro} 
        />

        <Stack.Screen
          name="Home"
          component={ListaUsuarios}
          initialParams={{ usuario }}
        />

        <Stack.Screen
          name="Localizacao"
          component={Localizacao}
        />

      </Stack.Navigator>
    </NavigationContainer>
  );
}