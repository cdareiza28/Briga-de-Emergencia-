# Emergencias: Casos Reales

Juego educativo en 3D para colaboradores de **Unisys**. El participante recorre 6 escenarios, encuentra pistas, toma decisiones junto a la **brigada de emergencias** y, al terminar, recibe un **certificado de participación**.

> Contenido educativo. No reemplaza una capacitación formal. Ante una emergencia, avisa a la brigada y usa la línea **123** cuando la gravedad lo amerite.

## Escenarios
1. 🔥 Incendio en una oficina
2. ❤️ Persona inconsciente
3. 🩹 Accidente con una herida
4. ⚡ Accidente eléctrico
5. 🌎 Sismo
6. 🧪 Derrame químico (productos de limpieza en la cafetería)

## Controles
| Acción | Mouse | Teclado | Celular |
|---|---|---|---|
| Caminar | Clic en el piso | W A S D / flechas | Joystick |
| Ir a una pista | Clic en **!** | — | Tocar **!** |
| Investigar | Botón *Investigar* | E | Botón *Investigar* |
| Girar cámara | Arrastrar | Q / R | Arrastrar |
| Acercar / alejar | Rueda | — | Botones + / − |
| Responder | Clic en la opción | 1 – 4 | Tocar la opción |
| Ver FPS | — | F | — |

## Estructura del proyecto
```
index.html            Página principal
css/styles.css        Estilos
js/brand.js           Logo de Unisys (PNG integrado en base64)
js/engine3d.js        Motor 3D ligero (CSS 3D, sin librerías)
js/worlds.js          Escenarios, muebles y objetos
js/walker.js          Movimiento del personaje, choques y radar
js/scenarios.js       Preguntas, respuestas y explicaciones
js/audio.js           Sonidos (Web Audio)
js/game.js            Niveles, puntos y guardado
js/certificate.js     Certificado de participación
js/app.js             Flujo del juego e interfaz
assets/unisys-logo.png  Logo de respaldo (el juego no depende de él)
README.md
```

## Cómo jugar en el computador
Abre `index.html` con el navegador (Edge o Chrome). No necesita internet ni instalar nada.

## Publicar en GitHub Pages
1. Sube `index.html`, `README.md` y las carpetas `css`, `js` y `assets` a la **raíz** del repositorio.
2. En el repositorio: **Settings → Pages → Branch: main / (root) → Save**.
3. Espera 1–2 minutos y abre el enlace que muestra GitHub.

> Antes de compartir el enlace, valida la publicación con TI o Seguridad de la Información.

## Cambiar el logo
El logo está dentro de `js/brand.js` en tres variables: `LOGO_COLOR`, `LOGO_WHITE` y `LOGO_ICON` (texto `data:image/png;base64,...`). Reemplaza esos textos por la nueva imagen en base64.

## Si los cambios no se ven
1. En `index.html`, cambia el número de versión `?v=...` de los archivos (por ejemplo `?v=20261204c`).
2. Sube los cambios y espera 1–2 minutos.
3. Abre el juego con **Ctrl + F5**.

## Ajustes rápidos
- Tiempos y velocidad: objeto `CFG` al inicio de `js/app.js` (situación 5 s, pregunta 40 s).
- Preguntas y respuestas: `js/scenarios.js` (10 = adecuada, 3 = incompleta, 0 = peligrosa).
- Para reiniciar el progreso guardado se cambia `STORAGE_KEY` en `js/game.js`.
