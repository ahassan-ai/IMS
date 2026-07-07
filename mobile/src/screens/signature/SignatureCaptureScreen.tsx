import React from 'react';
import { Alert } from 'react-native';
import { SignaturePad } from '@/components/SignaturePad';
import { signatureService } from '@/api/signature.service';
import { useAuthStore } from '@/store/authStore';

export const SignatureCaptureScreen: React.FC<any> = ({ route, navigation }) => {
  const { sourceType, sourceId } = route.params;
  const user = useAuthStore((s) => s.user);

  const handleSave = async (signatureData: string) => {
    if (!user) {
      Alert.alert('Error', 'You must be logged in to sign');
      return;
    }
    try {
      await signatureService.create({
        userId: user.id,
        sourceType,
        sourceId,
        signatureData,
        signatureType: 'approval',
      });
      Alert.alert('Success', 'Signature saved successfully', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch {
      Alert.alert('Error', 'Failed to save signature');
    }
  };

  return (
    <SignaturePad
      onSave={handleSave}
      onCancel={() => navigation.goBack()}
      title={
        sourceType === 'finding'
          ? 'Sign Finding'
          : sourceType === 'ncr'
          ? 'Sign NCR'
          : 'Sign Document'
      }
    />
  );
};
