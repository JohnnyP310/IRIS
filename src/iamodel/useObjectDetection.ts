import { useCallback, useEffect, useRef, useState } from "react";
import type { RefObject } from "react";
import { CameraView } from "expo-camera";
import { ImageManipulator, SaveFormat } from "expo-image-manipulator";
import * as Speech from "expo-speech";
import { announce } from "./announce";
import { detectObjects } from "./detectionService";
import type { Detection } from "./types";

const INITIAL_MESSAGE = "Enfoca un objeto y toca analizar";
/** Tamaño de entrada de YOLO: enviar más resolución solo hace la subida más lenta. */
const MAX_SIDE = 640;

export function useObjectDetection(camera: RefObject<CameraView | null>) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(INITIAL_MESSAGE);
  const [detection, setDetection] = useState<Detection | null>(null);
  const busyRef = useRef(false);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => () => {
    abortRef.current?.abort();
    Speech.stop();
  }, []);

  const analyze = useCallback(async () => {
    if (!camera.current || busyRef.current) return;

    busyRef.current = true;
    setBusy(true);
    const controller = new AbortController();
    abortRef.current = controller;
    const analyzing = "Analizando imagen…";
    setMessage(analyzing);
    announce(analyzing);
    try {
      // Sin skipProcessing para que la foto venga con la orientación corregida.
      const photo = await camera.current.takePictureAsync({ quality: 0.8, shutterSound: false });
      if (!photo?.uri) throw new Error("No se pudo capturar la imagen.");

      const landscape = photo.width > photo.height;
      const image = await ImageManipulator.manipulate(photo.uri)
        .resize(landscape ? { width: MAX_SIDE } : { height: MAX_SIDE })
        .renderAsync();
      const resized = await image.saveAsync({ base64: true, compress: 0.7, format: SaveFormat.JPEG });
      if (!resized.base64) throw new Error("No se pudo procesar la imagen.");

      const result = await detectObjects(resized.base64, controller.signal);
      if (controller.signal.aborted) return;
      const spoken =
        result.description ?? (result.label ? `Veo ${result.label}.` : "No encontré ningún objeto.");
      setDetection(result.label ? result : null);
      setMessage(spoken);
      announce(spoken);
    } catch (error) {
      if (controller.signal.aborted) return;
      const text = error instanceof Error ? error.message : "No se pudo analizar la imagen.";
      setDetection(null);
      setMessage(text);
      announce(text);
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  }, [camera]);

  return { busy, message, detection, analyze };
}
