import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Location from 'expo-location';

export default function Localizacao() {
  const [latitude, setLatitude] = useState(null);
  const [longitude, setLongitude] = useState(null);
  const [precisao, setPrecisao] = useState(null);
  const [carregando, setCarregando] = useState(false);

  // Recupera a última localização salva ao abrir a tela
  useEffect(() => {
    async function carregarUltimaLocalizacao() {
      try {
        const localizacaoSalva =
          await AsyncStorage.getItem('ultimaLocalizacao');

        if (localizacaoSalva) {
          const dados = JSON.parse(localizacaoSalva);

          setLatitude(dados.latitude);
          setLongitude(dados.longitude);
          setPrecisao(dados.precisao);
        }
      } catch (erro) {
        console.log(
          'Erro ao recuperar última localização:',
          erro
        );
      }
    }

    carregarUltimaLocalizacao();
  }, []);

  async function obterLocalizacao() {
    try {
      setCarregando(true);

      // Solicita a permissão de localização
      const { status } =
        await Location.requestForegroundPermissionsAsync();

      // Trata permissão negada
      if (status !== 'granted') {
        Alert.alert(
          'Permissão negada',
          'Permita o acesso à localização para obter sua posição.'
        );
        return;
      }

      // Verifica se o serviço de localização está ativado
      const servicoAtivo =
        await Location.hasServicesEnabledAsync();

      if (!servicoAtivo) {
        Alert.alert(
          'Localização desativada',
          'Ative o serviço de localização do seu dispositivo para continuar.'
        );
        return;
      }

      // Obtém a localização atual
      const localizacao =
        await Location.getCurrentPositionAsync({});

      const novaLatitude = localizacao.coords.latitude;
      const novaLongitude = localizacao.coords.longitude;
      const novaPrecisao = localizacao.coords.accuracy;

      // Atualiza os dados na tela
      setLatitude(novaLatitude);
      setLongitude(novaLongitude);
      setPrecisao(novaPrecisao);

      // Salva a última localização no AsyncStorage
      const dadosLocalizacao = {
        latitude: novaLatitude,
        longitude: novaLongitude,
        precisao: novaPrecisao,
      };

      await AsyncStorage.setItem(
        'ultimaLocalizacao',
        JSON.stringify(dadosLocalizacao)
      );

    } catch (erro) {
      console.log(
        'Erro ao obter localização:',
        erro
      );

      Alert.alert(
        'Erro',
        'Não foi possível obter sua localização. Tente novamente.'
      );
    } finally {
      setCarregando(false);
    }
  }

  return (
    <View style={styles.container}>

      <Text style={styles.titulo}>
        Ponto de Encontro
      </Text>

      <Text style={styles.subtitulo}>
        Obtenha sua localização atual
      </Text>

      {/* Botão para obter localização */}
      <TouchableOpacity
        style={[
          styles.botao,
          carregando && styles.botaoDesativado
        ]}
        onPress={obterLocalizacao}
        disabled={carregando}
      >
        {carregando ? (
          <View style={styles.carregandoContainer}>
            <ActivityIndicator
              size="small"
              color="#fff"
            />

            <Text style={styles.textoBotao}>
              Obtendo localização...
            </Text>
          </View>
        ) : (
          <Text style={styles.textoBotao}>
            Obter localização
          </Text>
        )}
      </TouchableOpacity>

      {/* Informações da localização */}
      <View style={styles.infoContainer}>

        <Text style={styles.label}>
          Latitude
        </Text>

        <Text style={styles.valor}>
          {latitude !== null
            ? latitude.toFixed(5)
            : '--'}
        </Text>

        <Text style={styles.label}>
          Longitude
        </Text>

        <Text style={styles.valor}>
          {longitude !== null
            ? longitude.toFixed(5)
            : '--'}
        </Text>

        <Text style={styles.label}>
          Precisão
        </Text>

        <Text style={styles.valor}>
          {precisao !== null
            ? `${Math.round(precisao)} metros`
            : '--'}
        </Text>

      </View>

      {/* Botão para atualizar a posição */}
      <TouchableOpacity
        style={[
          styles.botaoAtualizar,
          carregando && styles.botaoDesativado
        ]}
        onPress={obterLocalizacao}
        disabled={carregando}
      >
        <Text style={styles.textoBotaoAtualizar}>
          Atualizar posição
        </Text>
      </TouchableOpacity>

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    justifyContent: 'center',
    backgroundColor: '#fff',
  },

  titulo: {
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 10,
  },

  subtitulo: {
    fontSize: 16,
    textAlign: 'center',
    color: '#666',
    marginBottom: 30,
  },

  botao: {
    backgroundColor: '#2E7D32',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
  },

  botaoDesativado: {
    opacity: 0.6,
  },

  carregandoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },

  textoBotao: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },

  infoContainer: {
    marginTop: 30,
  },

  label: {
    fontSize: 15,
    color: '#666',
    marginTop: 15,
  },

  valor: {
    fontSize: 20,
    fontWeight: 'bold',
    marginTop: 3,
  },

  botaoAtualizar: {
    marginTop: 30,
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#2E7D32',
  },

  textoBotaoAtualizar: {
    color: '#2E7D32',
    fontSize: 16,
    fontWeight: 'bold',
  },
});