import React, { useState } from 'react';
import { View, Text, Image, StyleSheet, ScrollView, ActivityIndicator, Alert, TouchableOpacity } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { useFonts, DancingScript_700Bold } from '@expo-google-fonts/dancing-script';
import AppLoading from 'expo-app-loading';

export default function App() {
  const [cup1, setCup1] = useState(null);
  const [cup2, setCup2] = useState(null);
  const [plate, setPlate] = useState(null);
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);

  // Google Fonts yükleme
  const [fontsLoaded] = useFonts({
    DancingScript_700Bold,
  });

  if (!fontsLoaded) return <AppLoading />;

  const pickImage = async (setter) => {
    let permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert("Hata", "Galeri izni gerekli!");
      return;
    }

    let pickerResult = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.7,
    });

    if (!pickerResult.canceled) {
      setter({ uri: pickerResult.assets[0].uri });
    }
  };

  const getFortune = async () => {
    if (!cup1 || !cup2 || !plate) {
      Alert.alert("Hata", "Lütfen tüm resimleri seçin!");
      return;
    }

    setLoading(true);

    try {
      const description = `
        1. Kahve Fincanı: koyu telve
        2. Kahve Fincanı: açık telve
        3. Tabak: boş
      `;

      const response = await fetch(
        "https://api-inference.huggingface.co/models/gpt2",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": "Bearer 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"
          },
          body: JSON.stringify({
            inputs: `Sen bir kahve falı uzmanısın. Kullanıcının yüklediği fincan ve tabak açıklamalarına göre mistik, eğlenceli ve detaylı bir fal yorumu oluştur: ${description}`,
            parameters: { max_new_tokens: 150, temperature: 0.8 }
          })
        }
      );

      const data = await response.json();
      let fortune = "Fal alınamadı.";
      if (data && data[0]?.generated_text) fortune = data[0].generated_text;

      setResult(`✨ FalPerisi der ki: ${fortune} ☕`);
    } catch (error) {
      console.error(error);
      setResult("Fal alınamadı. Hata oluştu.");
    }

    setLoading(false);
  };

  const renderAddButton = (imageState, setter) => (
    <View style={{ position: 'relative' }}>
      <TouchableOpacity onPress={() => pickImage(setter)} style={styles.addButton}>
        {imageState ? (
          <Image source={{ uri: imageState.uri }} style={styles.addButtonImage} />
        ) : (
          <Text style={styles.addButtonText}>+</Text>
        )}
      </TouchableOpacity>
      {imageState && (
        <TouchableOpacity
          style={styles.removeButton}
          onPress={() => setter(null)}
        >
          <Text style={styles.removeButtonText}>×</Text>
        </TouchableOpacity>
      )}
    </View>
  );

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {/* Başlık ve peri */}
      <View style={{ height: 0 }} />
      <View style={styles.header}>
        <Image
          source={{ uri: 'https://i.imgur.com/FE3E3bw.png' }}
          style={styles.fairy}
        />
        <Text style={styles.title}>FAL PERİSİ</Text>
      </View>

      {/* Başlık ile butonlar arası boşluk */}
      <View style={{ height: 70 }} />

      {/* + Kare Butonlar */}
      <View style={styles.buttonContainer}>
        {renderAddButton(cup1, setCup1)}
        {renderAddButton(cup2, setCup2)}
        {renderAddButton(plate, setPlate)}
      </View>

      {/* Gönder */}
      <View style={{ marginVertical: 70 }}>
        <TouchableOpacity onPress={getFortune} style={styles.fortuneButton}>
          <Text style={styles.fortuneButtonText}>Gönder</Text>
        </TouchableOpacity>
      </View>

      {loading && <ActivityIndicator size="large" color="#000" />}
      {result ? <Text style={styles.result}>{result}</Text> : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: 20,
    backgroundColor: '#fff',
    alignItems: 'center',
  },
  header: {
    alignItems: 'center',
    marginTop: 80,
  },
  fairy: {
    width: 300,
    height: 300,
    marginBottom: 10,
  },
  title: {
    fontSize: 48,
    fontFamily: 'DancingScript_700Bold', // Kalın el yazısı fontu
    color: '#000',
    textAlign: 'center',
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    marginVertical: 20,
  },
  addButton: {
    width: 50,
    height: 50,
    backgroundColor: '#000',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#000',
    marginHorizontal: 5,
    overflow: 'hidden',
  },
  addButtonText: {
    color: '#fff',
    fontSize: 30,
    fontWeight: 'bold',
  },
  addButtonImage: {
    width: '100%',
    height: '100%',
    borderRadius: 12,
  },
  removeButton: {
    position: 'absolute',
    top: -8,
    right: -8,
    backgroundColor: '#fff',
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#000',
    zIndex: 1,
  },
  removeButtonText: {
    color: '#000',
    fontSize: 16,
    fontWeight: 'bold',
  },
  fortuneButton: {
    backgroundColor: '#000',
    paddingVertical: 15,
    paddingHorizontal: 30,
    borderRadius: 12,
  },
  fortuneButtonText: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  result: {
    fontSize: 20,
    textAlign: 'center',
    marginTop: 30,
    fontWeight: '500',
    color: '#000',
  },
});
