# Skate Bogotá Pro

Juego 3D de skate en Bogotá que corre en el navegador, en computador y celular. Se patina con **JHXN** o **FERRU** por 16 escenarios: once skateparks reales de la ciudad, uno en la playa, la ciclovía de la Séptima y la Caracas bajo el metro.

Creado por **Jhon Valencia Santana**.

## Cómo abrirlo

El juego no se compila, pero necesita un servidor web (abrir `index.html` con doble clic no funciona):

```
python3 -m http.server 8000
```

Luego abre http://localhost:8000. Hace falta internet, porque Three.js y las letras se cargan desde la red.

## Controles

| Acción | Teclado | Celular |
| --- | --- | --- |
| Girar | Flechas | Pulgar izquierdo |
| Saltar | Espacio | Botón Saltar |
| Truco | J | Botón Truco |
| Agarre o manual | K | Botón Agarre |
| Especial (barra llena) | Abajo + J | Palanca abajo + Truco |
| Cambiar canción | M | Menú de pausa |

## Personajes

| | Velocidad | Control | Salto | Trucos | Resistencia | Especial |
| --- | --- | --- | --- | --- | --- | --- |
| JHXN | 80 | 85 | 78 | 92 | 75 | Bogotá Flip |
| FERRU | 78 | 80 | 82 | 88 | 76 | Riff Grind |

## Archivos principales

- `skate.js`: juego, cámara, misiones, trucos y pantalla de personajes
- `skater.js`: animación del personaje
- `traje.js`: personajes, ropa y accesorios
- `niveles.js`, `parque.js`, `bowl.js`, `sitio.js`, `playa.js`: escenarios
- `mundo.js`, `metro.js`, `modelos.js`: ciudad, metro y carga de modelos
- `sonido.js` y los `.mp3`: efectos y radio

## Créditos y licencias

- Datos y modelos adaptados de [Bogotown](https://github.com/juliannunezbarrero/bogotown) (MIT, ver `licencias/bogotown-MIT.txt`)
- Personas: Microsoft Rocketbox (MIT, ver `licencias/rocketbox-MIT.txt`)
- Calles © colaboradores de [OpenStreetMap](https://www.openstreetmap.org/copyright) (ODbL)
- Edificios, ortoimagen y metro: Catastro Distrital, SDP, IDECA y EMB
- Vehículos de Sketchfab (CC BY 4.0), con autores y enlaces en los créditos del menú del juego
- Texturas y cielo: Poly Haven y ambientCG (CC0). Motor: Three.js (MIT)

Las licencias de terceros cubren solo su material.
