import type { Detection } from "./types";

const DETECTION_URL = process.env.EXPO_PUBLIC_IRIS_DETECTION_URL;
const DETECTION_KEY = process.env.EXPO_PUBLIC_IRIS_DETECTION_KEY;

/** Envía una imagen JPEG en base64 al servicio configurado para IRIS. */
export async function detectObjects(imageBase64: string): Promise<Detection> {
  if (!DETECTION_URL || !DETECTION_KEY) {
    throw new Error("Falta configurar el servicio de detección de IRIS.");
  }

  let response: Response;
  try {
    response = await fetch(DETECTION_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Iris-Key": DETECTION_KEY },
      body: JSON.stringify({ image: imageBase64, mimeType: "image/jpeg" }),
    });
  } catch {
    throw new Error("No se pudo conectar con el servidor de detección. Comprueba la conexión entre el teléfono y la computadora.");
  }

  if (!response.ok) {
    throw new Error(`El servicio respondió ${response.status}.`);
  }

  const result = (await response.json()) as Detection;
  if (typeof result.label !== "string") {
    throw new Error("El servicio no devolvió un objeto reconocido.");
  }

  return result;
}
