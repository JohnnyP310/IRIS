import { useRef, useState } from "react";
import { ActivityIndicator, Pressable, Text, View } from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
import { useObjectDetection } from "./useObjectDetection";
import { styles } from "./styles";

export default function IrisVisionScreen() {
  const camera = useRef<CameraView>(null);
  const [permission, requestPermission] = useCameraPermissions();
  const [ready, setReady] = useState(false);
  const { busy, message, detection, analyze } = useObjectDetection(camera);
  if (!permission) return <View style={styles.permission}><ActivityIndicator /></View>;
  if (!permission.granted) return <View style={styles.permission}><Text style={styles.title}>IRIS necesita acceso a la cámara</Text><Pressable style={styles.action} onPress={requestPermission}><Text style={styles.actionText}>Permitir cámara</Text></Pressable></View>;
  return <View style={styles.screen}>
    <View style={styles.header}><View><Text style={styles.brand}>IRIS</Text><Text style={styles.subtitle}>Asistente visual</Text></View></View>
    <View style={styles.cameraFrame}><CameraView ref={camera} style={styles.camera} facing="back" onCameraReady={() => setReady(true)} /></View>
    <View style={styles.result}><Text style={styles.eyebrow}>{detection ? "OBJETO DETECTADO" : "DESCRIPCIÓN"}</Text><Text accessibilityLiveRegion="polite" style={styles.resultText}>{message}</Text></View>
    <Pressable accessibilityRole="button" disabled={!ready || busy} style={[styles.action, (!ready || busy) && styles.disabled]} onPress={analyze}>{busy ? <ActivityIndicator color="#071a17" /> : <Text style={styles.actionText}>Analizar objeto</Text>}</Pressable>
  </View>;
}
