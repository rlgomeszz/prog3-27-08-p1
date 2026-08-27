import React, { useState } from 'react';

import {
  View,
  Image,
  ActivityIndicator,
  Alert,
  ScrollView,
  Text,
  TouchableOpacity,
} from 'react-native';

import * as ImagePicker from 'expo-image-picker';

const CLOUD_NAME = 'odm1tf5h';
const UPLOAD_PRESET = 'storageAJ.';

export default function UploadImagem() {
  const [imagem, setImagem] = useState(null);
  const [imagens, setImagens] = useState([]);
  const [enviando, setEnviando] = useState(false);

  // ==============================
  // SELECIONAR IMAGEM
  // ==============================

  const selecionarImagem = async () => {
    const resultado = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      quality: 0.8,
    });

    if (!resultado.canceled) {
      setImagem(resultado.assets[0]);
    }
  };

  // ==============================
  // ENVIAR IMAGEM
  // ==============================

  const enviarCloudinary = async () => {
    if (!imagem) {
      Alert.alert('Atenção', 'Selecione uma imagem.');
      return;
    }

    try {
      setEnviando(true);

      const formData = new FormData();

      formData.append('file', {
        uri: imagem.uri,
        type: imagem.mimeType || 'image/jpeg',
        name: imagem.fileName || 'imagem.jpg',
      });

formData.append('upload_preset', UPLOAD_PRESET);
formData.append('return_delete_token', 'true');

      const response = await fetch(
        `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`,
        {
          method: 'POST',
          body: formData,
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data?.error?.message || 'Erro no upload'
        );
      }

      // Adiciona a imagem na lista
      setImagens((lista) => [
        {
          id: data.public_id,
          url: data.secure_url,
          delete_token: data.delete_token,
        },
        ...lista,
      ]);

      setImagem(null);

      Alert.alert(
        'Sucesso',
        'Imagem adicionada com sucesso!'
      );

    } catch (error) {
      Alert.alert(
        'Erro',
        error.message
      );

    } finally {
      setEnviando(false);
    }
  };

  // ==============================
  // EXCLUIR IMAGEM
  // ==============================

const excluirImagem = (id) => {
  Alert.alert(
    'Excluir imagem',
    'Deseja realmente excluir esta imagem?',
    [
      {
        text: 'Cancelar',
        style: 'cancel',
      },
      {
        text: 'Excluir',
        style: 'destructive',

        onPress: async () => {
          try {
            const imagemParaExcluir = imagens.find(
              (item) => item.id === id
            );

            console.log(
              'IMAGEM ENCONTRADA:',
              imagemParaExcluir
            );

            if (!imagemParaExcluir) {
              Alert.alert(
                'Erro',
                'Imagem não encontrada.'
              );
              return;
            }

            console.log(
              'TOKEN:',
              imagemParaExcluir.delete_token
            );

            if (!imagemParaExcluir.delete_token) {
              Alert.alert(
                'Erro',
                'A imagem não possui delete token.'
              );
              return;
            }

            const response = await fetch(
              `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/delete_by_token`,
              {
                method: 'POST',

                headers: {
                  'Content-Type':
                    'application/x-www-form-urlencoded',
                },

                body:
                  `token=${encodeURIComponent(
                    imagemParaExcluir.delete_token
                  )}`,
              }
            );

            const data = await response.json();

            console.log(
              'RESPOSTA DELETE CLOUDINARY:',
              data
            );

            if (!response.ok) {
              throw new Error(
                data?.error?.message ||
                data?.result ||
                'Erro ao excluir imagem'
              );
            }

            if (data.result !== 'ok') {
              throw new Error(
                data.result ||
                'Cloudinary não excluiu a imagem'
              );
            }

            setImagens((lista) =>
              lista.filter(
                (item) => item.id !== id
              )
            );

            Alert.alert(
              'Sucesso',
              'Imagem excluída do Cloudinary!'
            );

          } catch (error) {
            console.log(
              'ERRO COMPLETO:',
              error
            );

            Alert.alert(
              'Erro',
              error.message ||
              'Erro ao excluir imagem.'
            );
          }
        },
      },
    ]
  );
};

  // ==============================
  // BOTÃO
  // ==============================

  const Botao = ({
    titulo,
    onPress,
    disabled,
  }) => (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled}
      style={{
        backgroundColor: '#111',
        paddingVertical: 15,
        borderRadius: 12,
        alignItems: 'center',
        opacity: disabled ? 0.5 : 1,
      }}
    >
      <Text
        style={{
          color: '#fff',
          fontSize: 16,
          fontWeight: '600',
        }}
      >
        {titulo}
      </Text>
    </TouchableOpacity>
  );

  // ==============================
  // TELA
  // ==============================

  return (
    <ScrollView
      contentContainerStyle={{
        padding: 20,
        paddingTop: 60,
        paddingBottom: 60,
      }}
    >

      <Text
        style={{
          fontSize: 26,
          fontWeight: 'bold',
          marginBottom: 25,
        }}
      >
        Upload de imagens
      </Text>

      {/* SELECIONAR */}
      <Botao
        titulo="Selecionar imagem"
        onPress={selecionarImagem}
      />

      {/* PREVIEW */}
      {imagem && (
        <View
          style={{
            marginTop: 25,
            gap: 15,
          }}
        >

          <Text
            style={{
              fontSize: 16,
              fontWeight: '600',
            }}
          >
            Imagem selecionada
          </Text>

          <Image
            source={{
              uri: imagem.uri,
            }}
            style={{
              width: '100%',
              height: 280,
              borderRadius: 16,
            }}
          />

          <Botao
            titulo={
              enviando
                ? 'Enviando...'
                : 'Enviar imagem'
            }
            onPress={enviarCloudinary}
            disabled={enviando}
          />

        </View>
      )}

      {/* LOADING */}
      {enviando && (
        <View
          style={{
            marginVertical: 25,
            alignItems: 'center',
            gap: 8,
          }}
        >
          <ActivityIndicator size="large" />

          <Text>
            Enviando imagem...
          </Text>
        </View>
      )}

      {/* LISTA DE IMAGENS */}
      {imagens.length > 0 && (
        <View
          style={{
            marginTop: 40,
          }}
        >

          <Text
            style={{
              fontSize: 22,
              fontWeight: 'bold',
            }}
          >
            Imagens adicionadas
          </Text>

          <Text
            style={{
              opacity: 0.6,
              marginVertical: 8,
            }}
          >
            {imagens.length}{' '}
            {imagens.length === 1
              ? 'imagem'
              : 'imagens'}
          </Text>

          <View
            style={{
              flexDirection: 'row',
              flexWrap: 'wrap',
              gap: 10,
            }}
          >

            {imagens.map((item) => (
              <View
                key={item.id}
                style={{
                  width: '48%',
                  marginBottom: 15,
                }}
              >

                {/* IMAGEM */}
                <Image
                  source={{
                    uri: item.url,
                  }}
                  style={{
                    width: '100%',
                    height: 160,
                    borderRadius: 12,
                  }}
                />

                {/* EXCLUIR */}
                <TouchableOpacity
                  onPress={() =>
                    excluirImagem(item.id)
                  }
                  style={{
                    backgroundColor: '#d32f2f',
                    paddingVertical: 10,
                    borderRadius: 10,
                    marginTop: 8,
                    alignItems: 'center',
                  }}
                >

                  <Text
                    style={{
                      color: '#fff',
                      fontWeight: 'bold',
                    }}
                  >
                    Excluir
                  </Text>

                </TouchableOpacity>

              </View>
            ))}

          </View>
        </View>
      )}

    </ScrollView>
  );
}