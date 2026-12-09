import type { Detection } from "./types";

const DETECTION_URL = process.env.EXPO_PUBLIC_IRIS_DETECTION_URL;
const DETECTION_KEY = process.env.EXPO_PUBLIC_IRIS_DETECTION_KEY;
const TIMEOUT_MS = 15_000;

/** Envía una imagen JPEG en base64 al servicio configurado para IRIS. */
export async function detectObjects(imageBase64: string, signal?: AbortSignal): Promise<Detection> {
  if (!DETECTION_URL || !DETECTION_KEY) {
    throw new Error("Falta configurar el servicio de detección de IRIS.");
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), TIMEOUT_MS);
  const onExternalAbort = () => controller.abort();
  signal?.addEventListener("abort", onExternalAbort);

  let response: Response;
  try {
    response = await fetch(DETECTION_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Iris-Key": DETECTION_KEY,
        // Evita la página de aviso HTML de los túneles gratuitos de ngrok.
        "ngrok-skip-browser-warning": "true",
      },
      body: JSON.stringify({ image: imageBase64, mimeType: "image/jpeg" }),
      signal: controller.signal,
    });
  } catch {
    if (controller.signal.aborted && !signal?.aborted) {
      throw new Error("El servidor de detección tardó demasiado en responder. Inténtalo de nuevo.");
    }
    throw new Error("No se pudo conectar con el servidor de detección. Comprueba la conexión entre el teléfono y la computadora.");
  } finally {
    clearTimeout(timeout);
    signal?.removeEventListener("abort", onExternalAbort);
  }

  if (response.status === 401) {
    throw new Error("La clave del servicio de detección no es válida.");
  }
  if (!response.ok) {
    throw new Error(`El servicio de detección respondió con un error (${response.status}).`);
  }

  let result: Detection;
  try {
    result = (await response.json()) as Detection;
  } catch {
    throw new Error("El servidor de detección devolvió una respuesta inesperada. Revisa la URL configurada.");
  }
  if (!result || typeof result.label !== "string") {
    throw new Error("El servicio no devolvió un objeto reconocido.");
  }

  return result;
}
