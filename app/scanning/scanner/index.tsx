import { CameraView, useCameraPermissions } from 'expo-camera';
import { SafeAreaView, StyleSheet, Text, View, TouchableOpacity, Platform, StatusBar, Linking, AppState } from 'react-native';
import { Stack } from 'expo-router';
import { useEffect, useRef, useState } from 'react';

export default function Home() {
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false); // better than just a ref lock in many cases
  const qrLock = useRef(false);
  const appState = useRef(AppState.currentState);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (nextAppState) => {
      if (
        appState.current.match(/inactive|background/) &&
        nextAppState === 'active'
      ) {
        qrLock.current = false;
        setScanned(false); // reset scanned state when coming back to foreground
      }
      appState.current = nextAppState;
    });

    return () => {
      subscription.remove();
    };
  }, []);

  // Request permission on mount if not determined
  useEffect(() => {
    if (!permission) {
      requestPermission();
    }
  }, [permission, requestPermission]);

  if (!permission) {
    // Still loading permission status
    return (
      <SafeAreaView style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <Text>Requesting camera permission...</Text>
      </SafeAreaView>
    );
  }

  if (!permission.granted) {
    // Permission denied or not yet asked
    return (
      <SafeAreaView style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 }}>
        <Text style={{ textAlign: 'center', marginBottom: 20 }}>
          We need camera access to scan QR codes
        </Text>
        <TouchableOpacity
          onPress={requestPermission}
          style={{
            backgroundColor: '#2196F3',
            paddingVertical: 12,
            paddingHorizontal: 24,
            borderRadius: 8,
          }}
        >
          <Text style={{ color: 'white', fontWeight: 'bold' }}>Grant Camera Permission</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  const handleBarcodeScanned = ({ data }: { data: string }) => {
    if (data && !qrLock.current && !scanned) {
      qrLock.current = true;
      setScanned(true);

      console.log('QR DATA:', data);

      setTimeout(async () => {
        try {
          await Linking.openURL(data);
        } catch (e) {
          console.log('Cannot open URL:', e);
        }
        // Optional: reset after navigation or delay
        // qrLock.current = false;
        // setScanned(false);
      }, 500);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <Stack.Screen options={{ headerShown: false }} />

      {Platform.OS === 'android' && <StatusBar hidden />}

      <CameraView
        style={StyleSheet.absoluteFillObject}
        facing="back"
        onBarcodeScanned={scanned ? undefined : handleBarcodeScanned}
        // Optional: limit to QR only → better performance & less false triggers
        barcodeScannerSettings={{
          barcodeTypes: ['qr'],
        }}
      />

      {/* Optional overlay UI - success message like your screenshot */}
      {scanned && (
        <View
          style={{
            ...StyleSheet.absoluteFillObject,
            backgroundColor: 'rgba(0,0,0,0.7)',
            justifyContent: 'center',
            alignItems: 'center',
          }}
        >
          <View
            style={{
              backgroundColor: '#22c55e',
              padding: 30,
              borderRadius: 16,
              alignItems: 'center',
              width: '80%',
            }}
          >
            <Text style={{ fontSize: 48, color: 'white' }}>✓</Text>
            <Text style={{ fontSize: 24, color: 'white', marginTop: 12, fontWeight: 'bold' }}>
              Order Delivered Successfully
            </Text>
            {/* You can show real order info here after parsing the QR data */}
            <Text style={{ color: 'white', marginTop: 20 }}>ORD-2847</Text>
            <TouchableOpacity
              onPress={() => {
                setScanned(false);
                qrLock.current = false;
              }}
              style={{
                marginTop: 30,
                backgroundColor: 'white',
                paddingVertical: 12,
                paddingHorizontal: 24,
                borderRadius: 8,
              }}
            >
              <Text style={{ color: '#22c55e', fontWeight: 'bold' }}>Back to Orders →</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </SafeAreaView>
  );
}