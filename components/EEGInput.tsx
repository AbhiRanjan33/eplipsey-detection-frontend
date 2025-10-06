import * as DocumentPicker from 'expo-document-picker';
import * as LegacyFileSystem from 'expo-file-system/legacy';
import React, { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { ActivityIndicator, Button } from 'react-native-paper';
import { useApi } from '../hooks/use-api';

interface EEGInputProps {
  onDataChange: (data: number[] | null) => void;
}

const EEGInput: React.FC<EEGInputProps> = ({ onDataChange }) => {
  const [manualInput, setManualInput] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [imageName, setImageName] = useState<string | null>(null);
  const [csvFileName, setCsvFileName] = useState<string | null>(null);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [showManualSubmit, setShowManualSubmit] = useState<boolean>(false);
  const { uploadImageAndExtract } = useApi();

  const pickFile = async () => {
    try {
      setLoading(true);
      setImageName(null); // Clear image name
      setShowManualSubmit(false); // Hide manual submit button
      const result = await DocumentPicker.getDocumentAsync({ type: 'text/csv' });
      console.log('CSV Picker Result:', result);
      if (!result.canceled && result.assets && result.assets.length > 0) {
        const fileUri = result.assets[0].uri;
        const fileName = result.assets[0].name;
        const content = await LegacyFileSystem.readAsStringAsync(fileUri);
        const values = content
          .split(',')
          .map((v) => parseFloat(v.trim()))
          .filter((v) => !isNaN(v));
        if (values.length === 178) {
          console.log('CSV Values:', values);
          setCsvFileName(fileName);
          setSelectedOption('csv');
          onDataChange(values);
        } else {
          alert('Invalid CSV file: Must contain exactly 178 numerical values.');
          setCsvFileName(null);
          onDataChange(null);
        }
      } else {
        alert('CSV file selection cancelled.');
        setCsvFileName(null);
        onDataChange(null);
      }
    } catch (err) {
      console.error('CSV File Error:', err);
      alert('Error reading CSV file: ' + err.message);
      setCsvFileName(null);
      onDataChange(null);
    } finally {
      setLoading(false);
    }
  };

  const handleManualInput = () => {
    const values = manualInput
      .split(',')
      .map((v) => parseFloat(v.trim()))
      .filter((v) => !isNaN(v));
    if (values.length === 178) {
      console.log('Manual Input Values:', values);
      setImageName(null); // Clear image name
      setCsvFileName(null); // Clear CSV file name
      setSelectedOption('manual');
      onDataChange(values);
    } else {
      alert('Invalid input: Must be exactly 178 comma-separated numbers.');
      onDataChange(null);
    }
  };

  const useDemoData = () => {
    const demoData = [
      -35.1, -12.6, -29.6, -61.7, -58.5, -49.8, -59.8, -44.5, -10.4, 4.9,
      -7.0, -35.7, -72.9, -83.6, -45.3, -13.7, 5.5, -10.8, -27.7, -14.5,
      11.0, 8.9, -27.1, -61.1, -65.7, -42.6, -14.1, -0.2, -10.8, -25.6,
      -22.6, 2.2, 12.6, -5.0, -34.8, -54.2, -53.4, -37.0, -19.5, -10.6,
      -11.0, -6.5, -2.8, -8.8, -25.8, -42.1, -38.8, -12.6, 16.5, 26.9,
      17.6, 10.8, 10.1, 8.9, 3.0, -8.5, -22.9, -28.0, -12.5, 5.8,
      22.7, 35.2, 58.5, 53.2, 30.4, 8.8, -3.5, -0.6, 17.0, 33.7, 36.2,
      21.2, -3.0, -28.5, -42.1, -42.0, -27.9, -5.0, 14.5, 25.3, 25.3,
      12.2, -0.7, -8.6, -11.6, -15.2, -22.8, -31.0, -37.7, -41.1, -37.5,
      -23.6, -4.0, 14.6, 24.0, 18.4, -2.3, -30.7, -58.1, -76.1, -78.8,
      -62.5, -31.8, -0.6, 22.9, 34.8, 35.6, 25.8, 8.7, -7.8, -17.0,
      -17.4, -13.0, -10.9, -16.7, -30.5, -44.8, -48.5, -36.6, -13.9, 8.7,
      25.8, 33.0, 29.0, 16.2, -0.6, -15.5, -28.2, -39.1, -46.8, -50.4,
      -47.6, -36.8, -20.3, -2.3, 9.9, 14.0, 9.4, -1.9, -16.2, -30.0,
      -40.2, -42.2, -34.2, -17.9, -0.8, 12.8, 22.0, 25.8, 23.0, 13.9,
      0.2, -14.8, -28.6, -38.0, -39.8, -33.7, -21.0, -5.3, 8.1, 17.0,
      20.0, 16.7, 7.9, -2.7, -14.0, -22.4, -27.0, -27.8, -25.4, -21.3,
      -17.7, -17.0, -19.9, -25.8, -31.6, -33.9, -29.5
    ];
    console.log('Demo Data Length:', demoData.length);
    setImageName(null); // Clear image name
    setCsvFileName(null); // Clear CSV file name
    setShowManualSubmit(false); // Hide manual submit button
    setSelectedOption('demo');
    onDataChange(demoData);
  };

  const pickImage = async () => {
    try {
      setLoading(true);
      setCsvFileName(null); // Clear CSV file name
      setShowManualSubmit(false); // Hide manual submit button
      const result = await DocumentPicker.getDocumentAsync({ type: 'image/png' });
      console.log('Image Picker Result:', result);
      if (!result.canceled && result.assets && result.assets.length > 0) {
        const fileUri = result.assets[0].uri;
        const fileName = result.assets[0].name;
        const fileInfo = await LegacyFileSystem.getInfoAsync(fileUri);
        console.log('Image File Info:', fileInfo);
        if (!fileInfo.exists) {
          alert('Image file not found.');
          setImageName(null);
          setSelectedOption(null);
          onDataChange(null);
          setLoading(false);
          return;
        }
        await extractEEGFromImage(fileUri, fileName);
      } else {
        alert('Image selection cancelled.');
        setImageName(null);
        setSelectedOption(null);
        onDataChange(null);
      }
    } catch (err) {
      console.error('Image Picker Error:', err);
      alert('Error selecting image: ' + err.message);
      setImageName(null);
      setSelectedOption(null);
      onDataChange(null);
    } finally {
      setLoading(false);
    }
  };

  const extractEEGFromImage = async (fileUri: string, fileName: string) => {
    try {
      console.log('📤 Uploading EEG image:', fileUri);
      const response = await uploadImageAndExtract(fileUri);
      console.log('📥 Backend Response:', response);

      if (response.error) {
        console.error('❌ Backend Error:', response.error);
        alert(`Backend error: ${response.error}`);
        setImageName(null);
        setSelectedOption(null);
        onDataChange(null);
        return;
      }

      const values = response.data;
      if (Array.isArray(values) && values.length === 178 && values.every(v => typeof v === 'number' && !isNaN(v))) {
        console.log('✅ Extracted EEG Values:', values);
        console.log('📊 First 5 values:', values.slice(0, 5));
        setImageName(fileName);
        setSelectedOption('image');
        onDataChange(values);
      } else {
        console.error('❌ Invalid EEG data: Expected 178 numerical values, got', values?.length || 'non-array');
        alert('Invalid EEG data extracted from image: Must contain exactly 178 numerical values.');
        setImageName(null);
        setSelectedOption(null);
        onDataChange(null);
      }
    } catch (err) {
      console.error('❌ Image Upload Error:', err);
      alert('Error uploading or processing image: ' + err.message);
      setImageName(null);
      setSelectedOption(null);
      onDataChange(null);
    }
  };

  return (
    <View style={styles.container}>
      <Button
        mode={selectedOption === 'csv' ? 'contained' : 'outlined'}
        onPress={pickFile}
        style={[styles.button, selectedOption === 'csv' && styles.selectedButton]}
        disabled={loading}
      >
        Upload CSV File
      </Button>
      {csvFileName && (
        <Text style={styles.fileNameText}>Uploaded: {csvFileName}</Text>
      )}
      <Button
        mode={selectedOption === 'demo' ? 'contained' : 'outlined'}
        onPress={useDemoData}
        style={[styles.button, selectedOption === 'demo' && styles.selectedButton]}
        disabled={loading}
      >
        Use Demo Data
      </Button>
      <Button
        mode={selectedOption === 'image' ? 'contained' : 'outlined'}
        onPress={pickImage}
        style={[styles.button, selectedOption === 'image' && styles.selectedButton]}
        loading={loading}
        disabled={loading}
      >
        Upload EEG Image
      </Button>
      {imageName && (
        <Text style={styles.fileNameText}>Uploaded: {imageName}</Text>
      )}
      {loading && <ActivityIndicator animating={true} size="small" color="#6200EE" style={styles.loader} />}
      <TextInput
        placeholder="Enter 178 comma-separated values..."
        placeholderTextColor="#B0B0B0"
        value={manualInput}
        onChangeText={(text) => {
          setManualInput(text);
          setShowManualSubmit(true);
          setImageName(null); // Clear image name
          setCsvFileName(null); // Clear CSV file name
        }}
        multiline
        style={styles.input}
      />
      {showManualSubmit && (
        <Button
          mode={selectedOption === 'manual' ? 'contained' : 'outlined'}
          onPress={handleManualInput}
          style={[styles.button, selectedOption === 'manual' && styles.selectedButton]}
          disabled={loading}
        >
          Submit Manual Input
        </Button>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { marginVertical: 10 },
  button: { marginVertical: 5 },
  selectedButton: {
    backgroundColor: '#6200EE',
  },
  input: {
    borderWidth: 1,
    borderColor: '#6200EE',
    padding: 10,
    borderRadius: 5,
    marginVertical: 10,
    color: '#FFFFFF',
    backgroundColor: '#333333',
  },
  fileNameText: {
    marginTop: 5,
    fontSize: 14,
    color: '#FFFFFF',
    textAlign: 'center',
  },
  loader: {
    marginVertical: 10,
  },
});

export default EEGInput;