# IRIS — Asistente visual

IRIS es una aplicación móvil (Android e iOS) que ayuda a personas con baja visión a reconocer los objetos que tienen delante: apuntan con la cámara, tocan un botón y la aplicación les dice en voz alta qué objeto ve.

## Integrantes

- Johnny Paredes
- Juan Mendez
- David Tenezaca

## Problemática social

Las personas con baja visión o ceguera encuentran barreras diarias para identificar objetos de su entorno sin ayuda de otra persona: distinguir una taza de una botella, encontrar el teléfono o el control remoto, o saber qué hay sobre una mesa. Esto limita su autonomía en casa y fuera de ella.

IRIS busca reducir esa dependencia con una herramienta sencilla en el teléfono: un solo botón grande, respuestas habladas en español y compatibilidad con los lectores de pantalla del sistema (VoiceOver y TalkBack).

## Módulos y funcionalidades completados

### Aplicación móvil (`src/`)

| Módulo | Archivo | Qué hace |
| --- | --- | --- |
| Navegación | [`src/app/_layout.tsx`](src/app/_layout.tsx) | Configura Expo Router a pantalla completa, sin cabecera y con la barra de estado en claro. |
| Pantalla principal | [`src/iamodel/IrisVisionScreen.tsx`](src/iamodel/IrisVisionScreen.tsx) | Vista de cámara, resultado de la detección con su porcentaje de confianza y botón "Analizar objeto". Respeta la zona segura de la pantalla. |
| Permisos de cámara | [`src/iamodel/IrisVisionScreen.tsx`](src/iamodel/IrisVisionScreen.tsx) | Solicita el permiso de cámara; si el usuario lo bloqueó, ofrece abrir los ajustes del teléfono. |
| Captura y detección | [`src/iamodel/useObjectDetection.ts`](src/iamodel/useObjectDetection.ts) | Toma la foto con la orientación corregida, la reduce a 640 px y la envía al servidor. Evita análisis duplicados y cancela la petición al salir de la pantalla. |
| Cliente del servicio | [`src/iamodel/detectionService.ts`](src/iamodel/detectionService.ts) | Envía la imagen al servidor con un tiempo límite de 15 s y convierte los fallos de red o del servidor en mensajes claros en español. |
| Voz y accesibilidad | [`src/iamodel/announce.ts`](src/iamodel/announce.ts) | Comunica el resultado, el estado "Analizando…" y los errores. Usa el lector de pantalla si está activo y, si no, la síntesis de voz en español. Los controles tienen etiquetas y pistas de accesibilidad. |

### Servidor de detección (`server/`)

| Módulo | Archivo | Qué hace |
| --- | --- | --- |
| API de detección | [`server/logicPY.py`](server/logicPY.py) | Servicio FastAPI con el endpoint `POST /api/detect`, protegido con una clave de prueba. Valida la imagen y la analiza con el modelo YOLO11n. |
| Descripciones en español | [`server/logicPY.py`](server/logicPY.py) | Traduce las 80 clases de objetos que reconoce el modelo (COCO) a frases en español, por ejemplo "Veo una taza.". |

## Tecnologías

- **App:** Expo (SDK 58), React Native, Expo Router, `expo-camera`, `expo-image-manipulator`, `expo-speech`, TypeScript.
- **Servidor:** Python, FastAPI, Uvicorn, Ultralytics YOLO11n.

## Cómo ejecutarlo

1. Instala las dependencias de la app:

   ```bash
   npm install
   ```

2. Levanta el servidor de detección y crea el archivo `.env.local` con la URL y la clave del servicio. Los pasos están en [`server/README.md`](server/README.md); las variables de ejemplo, en [`.env.example`](.env.example).

3. Inicia la app:

   ```bash
   npx expo start
   ```

   Ábrela en Expo Go o en una development build.

> Las variables `EXPO_PUBLIC_` quedan incluidas dentro de la aplicación, por lo que la clave actual sirve solo para pruebas y no protege un servicio en producción.
