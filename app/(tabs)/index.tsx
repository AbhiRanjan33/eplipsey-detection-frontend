import { Picker } from '@react-native-picker/picker';
import React, { useState } from 'react';
import { ScrollView, StyleSheet, useColorScheme } from 'react-native';
import { Button, Card, Text, Title } from 'react-native-paper';
import EEGInput from '../../components/EEGInput';
import { ThemedView } from '../../components/themed-view';
import { useApi } from '../../hooks/use-api';
import { useThemeColor } from '../../hooks/use-theme-color';

const HomeScreen: React.FC = () => {
  const [model, setModel] = useState<string>('cnn_binary');
  const [eegData, setEegData] = useState<number[] | null>(null);
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const { predictEpilepsy } = useApi();
  const errorColor = useThemeColor({ light: '#721c24', dark: '#f8d7da' }, 'text');
  const colorScheme = useColorScheme();
  const pickerTextColor = colorScheme === 'dark' ? '#FFFFFF' : '#000000';
  const pickerBackgroundColor = colorScheme === 'dark' ? '#333333' : '#FFFFFF';

  const handlePredict = async () => {
    console.log(eegData);
    if (!eegData || eegData.length !== 178) {
      setError('Invalid EEG data. Must be exactly 178 numerical values.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const prediction = await predictEpilepsy(model, eegData);
      setResult(prediction);
    } catch (err) {
      setError('Prediction failed. Check API connection or data.');
    }
    setLoading(false);
  };

  return (
    <ThemedView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <Title style={styles.title}>Epilepsy Detection</Title>

        <Card style={styles.card}>
          <Card.Content>
            <Text style={{ color: pickerTextColor }}>Select Model:</Text>
            <Picker
              selectedValue={model}
              onValueChange={(value: string) => setModel(value)}
              style={[
                styles.picker,
                { color: pickerTextColor, backgroundColor: pickerBackgroundColor },
              ]}
              itemStyle={{ color: pickerTextColor, fontSize: 16 }}
              dropdownIconColor={pickerTextColor}
            >
              <Picker.Item label="CNN Binary" value="cnn_binary" />
              <Picker.Item label="BiLSTM Binary" value="bilstm_binary" />
              <Picker.Item label="CNN 3-Class" value="cnn_3class" />
              <Picker.Item label="BiLSTM 3-Class" value="bilstm_3class" />
            </Picker>
          </Card.Content>
        </Card>

        <EEGInput onDataChange={setEegData} />

        <Button
          mode="contained"
          onPress={handlePredict}
          loading={loading}
          disabled={loading || !eegData}
          style={styles.button}
        >
          Predict
        </Button>

        {error && <Text style={[styles.error, { color: errorColor }]}>{error}</Text>}

        {result && (
          <Card style={styles.card}>
            <Card.Content>
              <Title>Result</Title>
              <Text>Label: {result.prediction.label}</Text>
              <Text>Confidence: {(result.prediction.confidence * 100).toFixed(2)}%</Text>
              {result.prediction.is_seizure !== undefined && (
                <Text>Seizure: {result.prediction.is_seizure ? 'Yes' : 'No'}</Text>
              )}
            </Card.Content>
          </Card>
        )}
      </ScrollView>
    </ThemedView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContainer: { padding: 20 },
  title: { textAlign: 'center', marginVertical: 20 },
  card: { marginVertical: 10 },
  picker: { height: 50, backgroundColor: '#fff' },
  button: { marginVertical: 20 },
  error: { textAlign: 'center', marginVertical: 10 },
});

export default HomeScreen;