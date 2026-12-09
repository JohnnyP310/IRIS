This file is a merged representation of the entire codebase, combined into a single document by Repomix.

# File Summary

## Purpose
This file contains a packed representation of the entire repository's contents.
It is designed to be easily consumable by AI systems for analysis, code review,
or other automated processes.

## File Format
The content is organized as follows:
1. This summary section
2. Repository information
3. Directory structure
4. Repository files (if enabled)
5. Multiple file entries, each consisting of:
  a. A header with the file path (## File: path/to/file)
  b. The full contents of the file in a code block

## Usage Guidelines
- This file should be treated as read-only. Any changes should be made to the
  original repository files, not this packed version.
- When processing this file, use the file path to distinguish
  between different files in the repository.
- Be aware that this file may contain sensitive information. Handle it with
  the same level of security as you would the original repository.

## Notes
- Some files may have been excluded based on .gitignore rules and Repomix's configuration
- Binary files are not included in this packed representation. Please refer to the Repository Structure section for a complete list of file paths, including binary files
- Files matching patterns in .gitignore are excluded
- Files matching default ignore patterns are excluded
- Files are sorted by Git change count (files with more changes are at the bottom)

# Directory Structure
````
assets/
  expo.icon/
    Assets/
      expo-symbol 2.svg
      grid.png
    icon.json
  images/
    android-icon-background.png
    android-icon-foreground.png
    android-icon-monochrome.png
    favicon.png
    icon.png
    splash-icon.png
server/
  logicPY.py
  README.md
  requirements.txt
src/
  app/
    _layout.tsx
    index.tsx
  iamodel/
    detectionService.ts
    IrisVisionScreen.tsx
    styles.ts
    types.ts
    useObjectDetection.ts
.env.example
.gitignore
AGENTS.md
app.json
eas.json
eslint.config.js
LICENSE
package.json
README.md
tsconfig.json
````

# Files

## File: assets/expo.icon/Assets/expo-symbol 2.svg
````xml
<svg width="652" height="606" viewBox="0 0 652 606" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M353.554 0H298.446C273.006 0 249.684 14.6347 237.962 37.9539L4.37994 502.646C-1.04325 513.435 -1.45067 526.178 3.2716 537.313L22.6123 582.918C34.6475 611.297 72.5404 614.156 88.4414 587.885L309.863 222.063C313.34 216.317 319.439 212.826 326 212.826C332.561 212.826 338.659 216.317 342.137 222.063L563.559 587.885C579.46 614.156 617.352 611.297 629.388 582.918L648.728 537.313C653.451 526.178 653.043 513.435 647.62 502.646L414.038 37.9539C402.316 14.6347 378.994 0 353.554 0Z" fill="white"/>
</svg>
````

## File: assets/expo.icon/icon.json
````json
{
  "fill" : {
    "automatic-gradient" : "extended-srgb:0.00000,0.47843,1.00000,1.00000"
  },
  "groups" : [
    {
      "layers" : [
        {
          "image-name" : "expo-symbol 2.svg",
          "name" : "expo-symbol 2",
          "position" : {
            "scale" : 1,
            "translation-in-points" : [
              1.1008400065293245e-05,
              -16.046875
            ]
          }
        },
        {
          "image-name" : "grid.png",
          "name" : "grid"
        }
      ],
      "shadow" : {
        "kind" : "neutral",
        "opacity" : 0.5
      },
      "translucency" : {
        "enabled" : true,
        "value" : 0.5
      }
    }
  ],
  "supported-platforms" : {
    "circles" : [
      "watchOS"
    ],
    "squares" : "shared"
  }
}
````

## File: server/logicPY.py
````python
import base64
import binascii
import io
import os
import secrets

from fastapi import FastAPI, Header, HTTPException
from pydantic import BaseModel
from PIL import Image, UnidentifiedImageError
from ultralytics import YOLO

app = FastAPI(docs_url=None, redoc_url=None, openapi_url=None)
model = YOLO("yolo11n.pt")
LABELS = {
    "person": "una persona", "bicycle": "una bicicleta", "car": "un automóvil",
    "dog": "un perro", "cat": "un gato", "chair": "una silla",
    "bottle": "una botella", "cup": "una taza", "book": "un libro",
    "cell phone": "un teléfono", "laptop": "una computadora", "dining table": "una mesa",
    "tv": "un televisor", "backpack": "una mochila",
}

class ImageRequest(BaseModel):
    image: str
    mimeType: str

@app.post("/api/detect")
def detect(payload: ImageRequest, x_iris_key: str = Header(default="")):
    expected_key = os.environ.get("IRIS_DETECTION_KEY", "")
    if not expected_key or not secrets.compare_digest(x_iris_key, expected_key):
        raise HTTPException(status_code=401, detail="Acceso no autorizado")
    if payload.mimeType != "image/jpeg" or len(payload.image) > 10_000_000:
        raise HTTPException(status_code=400, detail="Imagen no válida")
    try:
        image = Image.open(io.BytesIO(base64.b64decode(payload.image, validate=True))).convert("RGB")
    except (ValueError, binascii.Error, UnidentifiedImageError, OSError):
        raise HTTPException(status_code=400, detail="Imagen no válida")
    result = model.predict(image, conf=0.5, verbose=False)[0]
    if not len(result.boxes):
        return {"label": "", "description": "No encontré ningún objeto con suficiente confianza."}
    box = max(result.boxes, key=lambda item: float(item.conf[0]))
    label = result.names[int(box.cls[0])]
    description = f"Veo {LABELS[label]}." if label in LABELS else f"Objeto detectado: {label}."
    return {"label": label, "description": description, "confidence": float(box.conf[0])}
````

## File: server/README.md
````markdown
# Servidor de detección para Expo Go

Desde la raíz del proyecto, en PowerShell:

```powershell
py -m venv .venv
.\.venv\Scripts\python -m pip install -r server/requirements.txt
$env:IRIS_DETECTION_KEY = "clave-de-prueba"
.\.venv\Scripts\python -m uvicorn server.logicPY:app --host 127.0.0.1 --port 8000
```

La primera ejecución descarga los pesos de YOLO11n. Mantén el servidor abierto. Crea un túnel HTTPS hacia el puerto 8000 y un archivo `.env.local` en la raíz, por ejemplo:

```text
EXPO_PUBLIC_IRIS_DETECTION_URL=https://tu-tunel.example/api/detect
EXPO_PUBLIC_IRIS_DETECTION_KEY=clave-de-prueba
```

Para redes distintas, utiliza un túnel HTTPS hacia `http://127.0.0.1:8000` y coloca su URL en `EXPO_PUBLIC_IRIS_DETECTION_URL`. Reinicia Expo con `npx expo start --go --tunnel` y abre el proyecto en Expo Go. Las variables `EXPO_PUBLIC_` quedan incluidas en la aplicación y no son secretos; esta clave solo sirve para pruebas, no para proteger un servicio de producción.
````

## File: server/requirements.txt
````
fastapi>=0.115,<1
uvicorn>=0.30,<1
ultralytics>=8.3,<9
````

## File: src/app/_layout.tsx
````typescript
import { Stack } from "expo-router";

export default function RootLayout() {
  return <Stack />;
}
````

## File: src/iamodel/detectionService.ts
````typescript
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
````

## File: src/iamodel/IrisVisionScreen.tsx
````typescript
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
````

## File: src/iamodel/styles.ts
````typescript
import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#07110f", paddingHorizontal: 22, paddingTop: 58, paddingBottom: 30 },
  permission: { flex: 1, backgroundColor: "#07110f", alignItems: "center", justifyContent: "center", padding: 28, gap: 20 },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 22 },
  brand: { color: "#e8fff6", fontSize: 29, fontWeight: "800", letterSpacing: 4 },
  subtitle: { color: "#90aaa1", fontSize: 13, marginTop: 3 },
  live: { flexDirection: "row", alignItems: "center", gap: 7, borderRadius: 20, paddingHorizontal: 12, paddingVertical: 8, backgroundColor: "#132520" },
  dot: { width: 7, height: 7, borderRadius: 4, backgroundColor: "#5be2ac" },
  liveText: { color: "#b6d6ca", fontSize: 10, fontWeight: "700", letterSpacing: 1 },
  cameraFrame: { flex: 1, minHeight: 300, overflow: "hidden", borderRadius: 28, backgroundColor: "#14221e" },
  camera: { ...StyleSheet.absoluteFill },
  focusFrame: { ...StyleSheet.absoluteFill, margin: 38 },
  corner: { position: "absolute", width: 30, height: 30, borderColor: "#b6ffde" },
  topLeft: { top: 0, left: 0, borderTopWidth: 3, borderLeftWidth: 3, borderTopLeftRadius: 8 },
  topRight: { top: 0, right: 0, borderTopWidth: 3, borderRightWidth: 3, borderTopRightRadius: 8 },
  bottomLeft: { bottom: 0, left: 0, borderBottomWidth: 3, borderLeftWidth: 3, borderBottomLeftRadius: 8 },
  bottomRight: { bottom: 0, right: 0, borderBottomWidth: 3, borderRightWidth: 3, borderBottomRightRadius: 8 },
  cameraHint: { position: "absolute", bottom: 16, alignSelf: "center", paddingHorizontal: 14, paddingVertical: 8, borderRadius: 16, backgroundColor: "#07110fbb" },
  hintText: { color: "white", fontSize: 12 },
  result: { paddingVertical: 22, minHeight: 108 },
  eyebrow: { color: "#72cba6", fontSize: 10, fontWeight: "700", letterSpacing: 1.7, marginBottom: 7 },
  resultText: { color: "#ecf8f3", fontSize: 17, lineHeight: 24 },
  confidence: { color: "#90aaa1", fontSize: 12, marginTop: 5 },
  action: { height: 58, backgroundColor: "#a7f3d0", alignItems: "center", justifyContent: "center", borderRadius: 18 },
  actionText: { color: "#071a17", fontWeight: "800", fontSize: 16 },
  disabled: { opacity: 0.7 },
  footer: { color: "#71877f", fontSize: 11, lineHeight: 16, textAlign: "center", marginTop: 13 },
  title: { color: "#e8fff6", fontSize: 18, textAlign: "center" },
});
````

## File: src/iamodel/types.ts
````typescript
export type Detection = {
  label: string;
  description?: string;
  confidence?: number;
};

export type DetectionViewState = {
  busy: boolean;
  message: string;
  detection: Detection | null;
};
````

## File: src/iamodel/useObjectDetection.ts
````typescript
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
````

## File: .env.example
````
EXPO_PUBLIC_IRIS_DETECTION_URL=https://tu-servidor.example/api/detect
EXPO_PUBLIC_IRIS_DETECTION_KEY=clave-de-prueba
````

## File: AGENTS.md
````markdown
This is an Expo/React Native mobile application. Prioritize mobile-first patterns, performance, and cross-platform compatibility.

## Expo has changed — do not trust your training data

Expo ships breaking changes every SDK release. APIs you remember are likely renamed, moved, or removed. Before writing any code that touches an Expo, EAS, or React Native API:

1. Read the major version of the `expo` package in `package.json`.
2. Fetch the matching versioned docs: `https://docs.expo.dev/versions/v<major>.0.0/`
3. For anything else, fetch https://docs.expo.dev/llms.txt — an index of all Expo docs with corrections to common LLM misconceptions. Follow its links to the specific page you need; never answer from memory.

## Commands

Use `bunx` instead of `npx` if the project uses bun (`bun.lock` present).

```bash
npx expo install <package>  # ALWAYS use instead of npm/yarn/pnpm/bun add — resolves SDK-compatible versions
npx expo start              # start the dev server
npx expo lint               # lint
npx tsc --noEmit            # typecheck
npx expo-doctor             # diagnose dependency and config issues
npx expo install --fix      # fix incompatible package versions
```

Run lint and typecheck before declaring any task done.

## Navigation & Routing

- Use **Expo Router** for all navigation. Routes live in `src/app/` — every file there is a screen, `_layout.tsx` files define navigators. Keep non-route code (components, hooks, utils) outside `src/app/`.
- Import `Link`, `router`, and `useLocalSearchParams` from `expo-router`.
- Docs: https://docs.expo.dev/router/introduction.md

## Building with EAS

Use EAS to build, sign, and submit the app in the cloud (`eas build`, `eas submit`) and to ship over-the-air updates (`eas update`) — no local Xcode or Android Studio required. Run EAS CLI as `bunx eas-cli <command>` in Bun projects, or `npx eas-cli@latest <command>` otherwise; substitute that for bare `eas` in docs examples.
Docs: https://docs.expo.dev/eas/index.md

## Rules

- If `ios/` and `android/` directories do not exist, they are generated (Continuous Native Generation). Never create or edit them by hand — configure native behavior in `app.json` and config plugins.
- Expo Go only includes its bundled native modules. After adding a library with native code, the app needs a development build: `npx expo run:ios|android` locally, or `eas build --profile development`.
- Prefer recommended Expo modules over third-party libraries, and check your available skills before adding dependencies. Docs: https://docs.expo.dev/versions/latest/index.md
````

## File: eas.json
````json
{
  "build": {
    "development": {
      "developmentClient": true,
      "distribution": "internal"
    }
  }
}
````

## File: eslint.config.js
````javascript
// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

module.exports = defineConfig([
  expoConfig,
  {
    ignores: ['dist/*'],
  },
]);
````

## File: LICENSE
````
The MIT License (MIT)

Copyright (c) 2015-present 650 Industries, Inc. (aka Expo)

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
````

## File: tsconfig.json
````json
{
  "extends": "expo/tsconfig.base",
  "compilerOptions": {
    "strict": true,
    "paths": {
      "@/*": [
        "./src/*"
      ],
      "@/assets/*": [
        "./assets/*"
      ]
    }
  },
  "include": [
    "**/*.ts",
    "**/*.tsx",
    ".expo/types/**/*.ts",
    "expo-env.d.ts"
  ]
}
````

## File: src/app/index.tsx
````typescript
import IrisVisionScreen from "../iamodel/IrisVisionScreen";

/** Punto de entrada temporal para probar el flujo de cámara y descripción. */
export default function Index() {
  return <IrisVisionScreen />;
}
````

## File: .gitignore
````
# Learn more https://docs.github.com/en/get-started/getting-started-with-git/ignoring-files

# dependencies
node_modules/
.python/
.venv/
python-installer.exe
cloudflared.exe
*.pt
__pycache__/

# Expo
.expo/
dist/
web-build/
expo-env.d.ts

# Native
.kotlin/
*.orig.*
*.jks
*.p8
*.p12
*.key
*.mobileprovision

# Metro
.metro-health-check*

# debug
npm-debug.*
yarn-debug.*
yarn-error.*

# macOS
.DS_Store
*.pem

# local env files
.env*.local

# typescript
*.tsbuildinfo

example

# generated native folders
/ios
/android
````

## File: app.json
````json
{
  "expo": {
    "name": "IRIS",
    "slug": "IRIS",
    "version": "1.0.0",
    "orientation": "portrait",
    "icon": "./assets/images/icon.png",
    "scheme": "iris",
    "userInterfaceStyle": "automatic",
    "ios": {
      "icon": "./assets/expo.icon"
    },
    "android": {
      "adaptiveIcon": {
        "backgroundColor": "#E6F4FE",
        "foregroundImage": "./assets/images/android-icon-foreground.png",
        "backgroundImage": "./assets/images/android-icon-background.png",
        "monochromeImage": "./assets/images/android-icon-monochrome.png"
      },
      "predictiveBackGestureEnabled": false
    },
    "web": {
      "output": "server",
      "favicon": "./assets/images/favicon.png"
    },
    "plugins": [
      "expo-router",
      [
        "expo-camera",
        {
          "cameraPermission": "IRIS necesita la cámara para reconocer objetos.",
          "microphonePermission": "IRIS no usa el micrófono para describir objetos.",
          "recordAudioAndroid": false
        }
      ],
      [
        "expo-splash-screen",
        {
          "backgroundColor": "#208AEF",
          "image": "./assets/images/splash-icon.png",
          "imageWidth": 76
        }
      ]
    ],
    "experiments": {
      "typedRoutes": true,
      "reactCompiler": true
    }
  }
}
````

## File: package.json
````json
{
  "name": "iris",
  "version": "1.0.0",
  "main": "expo-router/entry",
  "dependencies": {
    "@expo/ui": "~58.1.1",
    "expo": "~58.1.2",
    "expo-camera": "~58.0.14",
    "expo-constants": "~58.0.16",
    "expo-dev-client": "~58.0.22",
    "expo-device": "~58.0.5",
    "expo-font": "~58.0.12",
    "expo-glass-effect": "~58.0.6",
    "expo-image": "~58.0.19",
    "expo-linking": "~58.0.17",
    "expo-router": "~58.0.35",
    "expo-speech": "~58.0.4",
    "expo-splash-screen": "~58.0.15",
    "expo-status-bar": "~58.0.6",
    "expo-symbols": "~58.0.5",
    "expo-system-ui": "~58.0.7",
    "expo-web-browser": "~58.1.0",
    "react": "19.3.0",
    "react-dom": "19.3.0",
    "react-native": "0.88.2",
    "react-native-executorch": "^1.0.0",
    "react-native-gesture-handler": "~3.3.0",
    "react-native-nitro-modules": "^0.37.2",
    "react-native-reanimated": "4.7.1",
    "react-native-safe-area-context": "~5.11.1",
    "react-native-screens": "~4.31.0",
    "react-native-vision-camera": "^5.2.5",
    "react-native-vision-camera-resizer": "^5.2.5",
    "react-native-vision-camera-worklets": "^5.2.5",
    "react-native-web": "~0.21.4",
    "react-native-worklets": "0.13.0"
  },
  "devDependencies": {
    "@expo/ngrok": "^4.1.3",
    "@types/react": "~19.3.0",
    "eslint": "^9.0.0",
    "eslint-config-expo": "~58.0.4",
    "typescript": "~6.0.3"
  },
  "scripts": {
    "start": "expo start",
    "reset-project": "node ./scripts/reset-project.js",
    "android": "expo start --android",
    "ios": "expo start --ios",
    "web": "expo start --web",
    "lint": "expo lint"
  },
  "private": true,
  "allowScripts": {
    "react-native-executorch@1.0.0": true
  }
}
````

## File: README.md
````markdown
# Welcome to your Expo app 👋

This is an [Expo](https://expo.dev) project created with [`create-expo-app`](https://www.npmjs.com/package/create-expo-app).

## Get started

1. Install dependencies

   ```bash
   npm install
   ```

2. Start the app

   ```bash
   npx expo start
   ```

In the output, you'll find options to open the app in a

- [development build](https://docs.expo.dev/develop/development-builds/introduction/)
- [Android emulator](https://docs.expo.dev/workflow/android-studio-emulator/)
- [iOS simulator](https://docs.expo.dev/workflow/ios-simulator/)
- [Expo Go](https://expo.dev/go), a limited sandbox for trying out app development with Expo

You can start developing by editing the files inside the **src/app** directory. This project uses [file-based routing](https://docs.expo.dev/router/introduction).

## Get a fresh project

When you're ready, run:

```bash
npm run reset-project
```

This command will move the starter code to the **example** directory and create a blank **src/app** directory where you can start developing.

### Other setup steps

- To set up ESLint for linting, run `npx expo lint`, or follow our guide on ["Using ESLint and Prettier"](https://docs.expo.dev/guides/using-eslint/)
- If you'd like to set up unit testing, follow our guide on ["Unit Testing with Jest"](https://docs.expo.dev/develop/unit-testing/)
- Learn more about the TypeScript setup in this template in our guide on ["Using TypeScript"](https://docs.expo.dev/guides/typescript/)

## Learn more

To learn more about developing your project with Expo, look at the following resources:

- [Expo documentation](https://docs.expo.dev/): Learn fundamentals, or go into advanced topics with our [guides](https://docs.expo.dev/guides).
- [Learn Expo tutorial](https://docs.expo.dev/tutorial/introduction/): Follow a step-by-step tutorial where you'll create a project that runs on Android, iOS, and the web.

## Join the community

Join our community of developers creating universal apps.

- [Expo on GitHub](https://github.com/expo/expo): View our open source platform and contribute.
- [Discord community](https://chat.expo.dev): Chat with Expo users and ask questions.
````
