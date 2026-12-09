import { useRef, useState } from "react";
import { ActivityIndicator, Linking, Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { CameraView, useCameraPermissions } from "expo-camera";
import { useObjectDetection } from "./useObjectDetection";
import { styles } from "./styles";

export default function IrisVisionScreen() {
  const camera = useRef<CameraView>(null);
  const insets = useSafeAreaInsets();
  const [permission, requestPermission] = useCameraPermissions();
  const [ready, setReady] = useState(false);
  const { busy, message, detection, analyze } = useObjectDetection(camera);
  const safeArea = { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 16 };

  if (!permission) {
    return (
      <View style={[styles.permission, safeArea]}>
        <ActivityIndicator accessibilityLabel="Cargando" />
      </View>
    );
  }

  if (!permission.granted) {
    // Si el usuario lo denegó de forma permanente, el sistema ya no muestra el diálogo.
    const blocked = !permission.canAskAgain;
    return (
      <View style={[styles.permission, safeArea]}>
        <Text accessibilityRole="header" style={styles.title}>
          {blocked
            ? "El acceso a la cámara está bloqueado. Actívalo en los ajustes del teléfono."
            : "IRIS necesita acceso a la cámara"}
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityHint={blocked ? "Abre los ajustes de la aplicación" : "Muestra la solicitud de permiso de cámara"}
          style={styles.action}
          onPress={blocked ? () => Linking.openSettings() : requestPermission}
        >
          <Text style={styles.actionText}>{blocked ? "Abrir ajustes" : "Permitir cámara"}</Text>
        </Pressable>
      </View>
    );
  }

  const disabled = !ready || busy;

  return (
    <View style={[styles.screen, safeArea]}>
      <View style={styles.header}>
        <View>
          <Text accessibilityRole="header" style={styles.brand}>IRIS</Text>
          <Text style={styles.subtitle}>Asistente visual</Text>
        </View>
      </View>

      <View style={styles.cameraFrame} accessible accessibilityLabel="Vista de la cámara">
        <CameraView ref={camera} style={styles.camera} facing="back" onCameraReady={() => setReady(true)} />
      </View>

      <View style={styles.result} accessible>
        <Text style={styles.eyebrow}>{detection ? "OBJETO DETECTADO" : "DESCRIPCIÓN"}</Text>
        <Text style={styles.resultText}>{message}</Text>
        {detection?.confidence != null && (
          <Text style={styles.confidence}>Confianza: {Math.round(detection.confidence * 100)} %</Text>
        )}
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Analizar objeto"
        accessibilityHint="Toma una foto y describe en voz alta el objeto que tienes delante"
        accessibilityState={{ disabled, busy }}
        disabled={disabled}
        style={[styles.action, disabled && styles.disabled]}
        onPress={analyze}
      >
        {busy ? <ActivityIndicator color="#071a17" /> : <Text style={styles.actionText}>Analizar objeto</Text>}
      </Pressable>
    </View>
  );
}
