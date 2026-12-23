# 🦿 Mueve el pie del robot

[![Mueve el pie del robot](capa/capa.png)](https://linnoff88-dev.github.io/arckhe-mexa-o-pe-do-robo/guia/es/)

**🇧🇷 [Português](README.md) · 🇺🇸 [English](README.en.md) · 🇪🇸 [Español](README.es.md)**

## Qué es

Mueve el pie del robot es un simulador gratuito que muestra cómo un robot humanoide inclina el pie sin llevar un motor en él. Tú haces girar dos motores situados en la parte inferior de la pierna. Los motores empujan o tiran de dos varillas y el pie responde en la pantalla. Está pensado para quienes ven videos de robots y quieren entender cómo funcionan, para docentes y para quienes disfrutan armando cosas. Solo necesitas un navegador. Es un modelo simplificado con medidas de ejemplo. Un robot real requiere su propio diseño.

📖 **Guía de uso:** https://linnoff88-dev.github.io/arckhe-mexa-o-pe-do-robo/guia/es/ · 🕹️ **Simulador:** https://linnoff88-dev.github.io/arckhe-mexa-o-pe-do-robo/kit/?lang=es · 🛠️ **Construir desde cero:** [PLAYBOOK.es.md](PLAYBOOK.es.md)

**Instrucciones para pegar en tu IA (Claude Code o Codex):**

```text
Lee el repositorio https://github.com/linnoff88-dev/arckhe-mexa-o-pe-do-robo (el README y el archivo kit/tornozelo.js).
Explícame con palabras sencillas cómo dos motores en la parte inferior de la pierna mueven el pie del robot.
No instales ni cambies nada hasta que te diga que sí. Cuando te dé permiso, descarga el kit, ejecuta las pruebas y muéstrame que se superaron.
```

---

## El proceso, de principio a fin

🧠 = sesión (tú, o tú con la IA) · ⚙️ = script (cero tokens)

| # | Paso | Comando / qué sucede | Quién |
|---|---|---|---|
| 1 | Descargar | `git clone https://github.com/linnoff88-dev/arckhe-mexa-o-pe-do-robo && cd mexa-o-pe-do-robo` | 🧠 |
| 2 | Verificar el cálculo | `node --test tests/tornozelo.test.js` → 11 pruebas superadas | ⚙️ |
| 3 | Abrir | abrir `kit/index.html?lang=es` en el navegador (sin necesidad de servidor) | 🧠 |
| 4 | Experimentar | cambiar una medida en `G`, en `kit/tornozelo.js`, y recargar la página | 🧠 |
| 5 | Publicar | `git push` → GitHub Pages publica automáticamente (`.github/workflows/pages.yml`) | ⚙️ |

## Instalación técnica

Para usar el simulador solo necesitas un navegador. Para ejecutar las pruebas necesitas Node 18 o posterior, sin paquetes adicionales. Probado en Linux el 22/12/2026. Funciona sin IA, API ni servidor. Solo las fuentes de Google se cargan desde internet.

| Archivo | Para qué sirve |
|---|---|
| `kit/tornozelo.js` | el cálculo del pie → motores (fórmula) y de los motores → pie (estimación y corrección mediante el método de Newton) |
| `kit/simulador.js` | el dibujo en 3D en el canvas, los controles, el reto y las demostraciones |
| `kit/textos.js` | los textos en PT, EN y ES |
| `kit/index.html` | la página |
| `tests/tornozelo.test.js` | 11 pruebas de pie recto, punta, inclinación lateral, simetría, ida y vuelta, 961 combinaciones, varilla rígida, reparto de la carga y peso |

**Direcciones listas para usar** (`kit/index.html?…`): `lang=pt|en|es` · `modo=serial` · `a=25&b=-25` (grados de los motores) · `vista=iso|frente|lado` · `demo=ponta|lado|mistura|rampa|serial` · `desafio=1` (inicia el reto) o `2` (muestra la respuesta) · `limpo=1` (solo el dibujo) · `frase=0` · `rotulo=0`.

### Cómo funciona el cálculo

- El pie gira en dos ejes en una articulación sin motor. Cada motor hace girar una manivela unida al pie por una varilla que no se estira.
- **Pie → motores.** Para cada posición del pie hay una fórmula que da directamente el ángulo de cada motor.
- **Motores → pie.** No hay una fórmula sencilla. El programa estima una posición, mide el error y la corrige hasta acertar. Por eso es más difícil controlar este tobillo.
- **Balanceo de la pierna.** Solo se tiene en cuenta el peso de los dos motores. Con las medidas de ejemplo, se multiplica la masa por el cuadrado de la distancia a la rodilla.

### Qué queda fuera del modelo

El cálculo excluye la resistencia, la holgura, la velocidad y el equilibrio. En otro robot, con las varillas detrás del tobillo, empujar puede hacer que suba la punta del pie.

## Fuentes

- [Mecanismos de tobillo paralelo, Humanoid Guide](https://humanoid.guide/parallel-ankle-mechanisms-humanoid-robots/) (en inglés)
- [Estudio de 2025 sobre tobillos paralelos, arXiv:2509.16469](https://arxiv.org/pdf/2509.16469) (en inglés)

Contenido abierto de [ARCKHÉ AI](https://arckhe). Licencia en el archivo [LICENSE](LICENSE).