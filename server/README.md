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
