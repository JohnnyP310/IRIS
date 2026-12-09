import { AccessibilityInfo } from "react-native";
import * as Speech from "expo-speech";

/**
 * Comunica un mensaje al usuario. Si hay un lector de pantalla activo (VoiceOver/TalkBack)
 * se usa su anuncio para no hablar dos veces a la vez; si no, se lee con síntesis de voz.
 */
export async function announce(text: string) {
  await Speech.stop();
  if (await AccessibilityInfo.isScreenReaderEnabled()) {
    AccessibilityInfo.announceForAccessibility(text);
  } else {
    Speech.speak(text, { language: "es-ES", rate: 0.92 });
  }
}
