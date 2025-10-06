import axios from 'axios';
import { API_URL } from '../constants/api';

export const useApi = () => {
  const predictEpilepsy = async (model: string, features: number[]) => {
    const endpoint = model.includes('binary') ? '/predict/binary' : '/predict';
    const response = await axios.post(`${API_URL}${endpoint}`, {
      features,
      model,
    });
    return response.data;
  };

  const uploadImageAndExtract = async (fileUri: string) => {
    try {
      console.log('📤 Uploading EEG image:', fileUri);
      const formData = new FormData();
      formData.append('file', {
        uri: fileUri,
        name: 'eeg_plot.png',
        type: 'image/png',
      } as any);

      const response = await axios.post(`${API_URL}/extract_eeg`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          Accept: 'application/json',
        },
      });

      console.log('📥 Backend Response:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Image Upload Error:', error);
      throw error;
    }
  };

  return { predictEpilepsy, uploadImageAndExtract };

};