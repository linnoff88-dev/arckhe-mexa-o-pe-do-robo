# 🦿 Move the robot's foot

[![Move the robot's foot](capa/capa.png)](https://linnoff88-dev.github.io/arckhe-mexa-o-pe-do-robo/guia/en/)

**🇧🇷 [Português](README.md) · 🇺🇸 [English](README.en.md) · 🇪🇸 [Español](README.es.md)**

## What it is

Move the robot's foot is a free simulator that shows how a humanoid robot tilts its foot without a motor in the foot itself. You turn two motors in the shin, they push or pull two rods, and the foot responds on screen. It’s for anyone who watches robot videos and wants to understand how they work, for teachers, and for people who enjoy building things. All you need is a browser. It uses a simplified model with example dimensions: it is not the design of a real robot.

📖 **User guide** https://linnoff88-dev.github.io/arckhe-mexa-o-pe-do-robo/guia/en/ · 🕹️ **Simulator** https://linnoff88-dev.github.io/arckhe-mexa-o-pe-do-robo/kit/?lang=en · 🛠️ **Build it from scratch** [PLAYBOOK.en.md](PLAYBOOK.en.md)

**Prompt to paste into your AI assistant (Claude Code or Codex)**

```text
Read the repository at https://github.com/linnoff88-dev/arckhe-mexa-o-pe-do-robo (the README and the kit/tornozelo.js file).
Explain in plain language how two motors in the shin move the robot’s foot.
Wait for my approval before installing or changing anything. Once I approve, download the kit, run the tests, and show me that they passed.
```

---

## The process from start to finish

🧠 = session (you, or you and the AI) · ⚙️ = script (zero tokens)

| # | Step | Command / what happens | Who |
|---|---|---|---|
| 1 | Download | `git clone https://github.com/linnoff88-dev/arckhe-mexa-o-pe-do-robo && cd mexa-o-pe-do-robo` | 🧠 |
| 2 | Check the math | `node --test tests/tornozelo.test.js` → 11 tests pass | ⚙️ |
| 3 | Open | open `kit/index.html?lang=en` in your browser (no server required) | 🧠 |
| 4 | Experiment | change a dimension in `G` in `kit/tornozelo.js` and reload the page | 🧠 |
| 5 | Publish | `git push` → GitHub Pages publishes automatically (`.github/workflows/pages.yml`) | ⚙️ |

## Technical setup

The simulator runs in your browser. The tests require Node 18 or later and run without additional packages. Tested on Linux on December 22, 2026. It runs without AI, APIs, or a server. The only resources it loads from the internet are Google Fonts.

| File | Purpose |
|---|---|
| `kit/tornozelo.js` | the math for foot → motors (direct formula) and motors → foot (iterative correction using Newton’s method) |
| `kit/simulador.js` | the 3D rendering on the canvas, the controls, the challenge, and the demos |
| `kit/textos.js` | the text in Portuguese, English, and Spanish |
| `kit/index.html` | the page |
| `tests/tornozelo.test.js` | 11 tests covering the neutral foot position, toe tilt, sideways tilt, mirroring, round trips, 961 combinations, rod rigidity, load sharing, and weight |

**URL options** (`kit/index.html?…`) · `lang=pt|en|es` · `modo=serial` · `a=25&b=-25` (motor angles in degrees) · `vista=iso|frente|lado` · `demo=ponta|lado|mistura|rampa|serial` · `desafio=1` (start) or `2` (answer) · `limpo=1` (diagram only) · `frase=0` · `rotulo=0`.

### How the math works

- The foot rotates about two axes at a joint without a motor. Each motor turns a crank connected to the foot by a rigid rod.
- **Foot → motors.** For each foot position, a direct formula gives the angle of each motor.
- **Motors → foot.** The program starts with a guess, measures the error, and adjusts its guess until it finds the foot position. This makes the ankle harder to control.
- **Leg swing.** The calculation uses only the two motors, multiplying each motor’s mass by the square of its distance from the knee, using the example dimensions.

### What the model leaves out

The model leaves out strength, mechanical play, speed, and balance. On a different robot with the rods behind the ankle, pushing can raise the toe.

## Sources

- [Parallel ankle mechanisms, Humanoid Guide](https://humanoid.guide/parallel-ankle-mechanisms-humanoid-robots/) (in English)
- [2025 study on parallel ankles, arXiv:2509.16469](https://arxiv.org/pdf/2509.16469) (in English)

Open content from [ARCKHÉ AI](https://arckhe). See the [LICENSE](LICENSE) file for licensing details.