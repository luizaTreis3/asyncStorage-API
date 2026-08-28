import { useState} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { View, Text, TouchableOpacity, 
    StyleSheet, ScrollView} from 'react-native';

export default function ListaUsuarios({ navigation, route }){
    const [usuarios, setUsuarios] = useState([]);

    async function sair() {
        await AsyncStorage.removeItem('usuario');
        navigation.replace('login');
    }

    async function buscarUsuarios() {
        try {
            const resposta = await fetch(
                'http://172.20.90.117:3000/usuarios'
            );
            const dados = await resposta.json();
            setUsuarios(dados);
        } catch (erro) {
            alert('Erro ao buscar usuários ', erro);
        }
        
}
return(
    <View style={styles.container}>
        <Text style={styles.titulo}>Olá, {route.params?.usuario?.nome || 'usuário'}!</Text>

        <TouchableOpacity
            style={styles.botaoSair}
            onPress={sair}
            >
                <Text style={styles.textoBotao}>Sair</Text>
        </TouchableOpacity>

        <TouchableOpacity
            style={styles.botao}
            onPress={buscarUsuarios}
            >
                <Text style={styles.textoBotao}>
                    Buscar Usuários
                </Text>    
        </TouchableOpacity>

        <ScrollView style={styles.lista}>
            {usuarios.map((usuario) => (
                <View key={usuario.id} style={styles.usuario}>
                    <Text style={styles.nome}>{usuario.nome}</Text>
                    <Text style={styles.email}>{usuario.email}</Text>
                </View>
            ))}
        </ScrollView>

    </View>


);


}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 20
    },
    titulo: {
        fontSize: 24,
        fontWeight: 'bold',
        marginBottom: 20
    },
    botaoSair: {
        backgroundColor: '#DC3545',
        padding: 12,
        borderRadius: 5,
        marginBottom: 20
    },
    botao: {
        backgroundColor: '#007AFF',
        padding: 12,
        borderRadius: 5,
        marginBottom: 20
    },
    textoBotao: {
        color: '#fff',
        textAlign: 'center',
        fontWeight: 'bold'
    }

});
