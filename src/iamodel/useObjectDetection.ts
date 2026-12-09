import { useCallback, useState } from "react";
import type { RefObject } from "react";
import { CameraView } from "expo-camera";
import * as Speech from "expo-speech";
import { detectObjects } from "./detectionService";
import type { Detection } from "./types";

const INITIAL_MESSAGE = "Enfoca un objeto y toca analizar";

export function useObjectDetection(camera: RefObject<CameraView | null>) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(INITIAL_MESSAGE);
  const [detection, setDetection] = useState<Detection | null>(null);

  const analyze = useCallback(async () => {
    if (!camera.current || busy) return;

    setBusy(true);
    setMessage("Analizando imagen…");
    try {
      const photo = await camera.current.takePictureAsync({
        base64: true,
        quality: 0.65,
        skipProcessing: true,
      });
      if (!photo?.base64) throw new Error("No se pudo capturar la imagen.");

      const result = await detectObjects(photo.base64);
      const spoken = result.description ?? `Veo ${result.label}.`;
      setDetection(result.label ? result : null);
      setMessage(spoken);
      await Speech.stop();
      Speech.speak(spoken, { language: "es-ES", rate: 0.92 });
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "No se pudo analizar la imagen.");
    } finally {
      setBusy(false);
    }
  }, [busy, camera]);

  return { busy, message, detection, analyze };
}
