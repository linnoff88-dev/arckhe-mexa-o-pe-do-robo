# 🦿 Mexa o pé do robô

[![Mexa o pé do robô](capa/capa.png)](https://linnoff88-dev.github.io/arckhe-mexa-o-pe-do-robo/guia/)

**🇧🇷 [Português](README.md) · 🇺🇸 [English](README.en.md) · 🇪🇸 [Español](README.es.md)**

## O que é

Mexa o pé do robô é um simulador grátis que mostra como um robô humanoide inclina o pé sem ter motor nele. Você gira dois motores que ficam na canela, eles empurram ou puxam duas hastes, e o pé responde na tela. Serve para quem vê vídeo de robô e quer entender, para professor e para quem gosta de montar coisas. Precisa só de um navegador. É um modelo simplificado, com medidas de exemplo: não é o projeto de um robô real.

📖 **Guia de uso:** https://linnoff88-dev.github.io/arckhe-mexa-o-pe-do-robo/guia/ · 🕹️ **Simulador:** https://linnoff88-dev.github.io/arckhe-mexa-o-pe-do-robo/kit/ · 🛠️ **Construir do zero:** [PLAYBOOK.md](PLAYBOOK.md)

**Pedido para colar na sua IA (Claude Code ou Codex):**

```text
Leia o repositório https://github.com/linnoff88-dev/arckhe-mexa-o-pe-do-robo (o README e o arquivo kit/tornozelo.js).
Me explique em linguagem simples como dois motores na canela mexem o pé do robô.
Não instale nem mude nada antes do meu sim. Com o meu sim, baixe o kit, rode os testes e mostre que passaram.
```

---

## O processo, do início ao fim

🧠 = sessão (você, ou você com a IA) · ⚙️ = script (zero token)

| # | Passo | Comando / o que acontece | Quem |
|---|---|---|---|
| 1 | Baixar | `git clone https://github.com/linnoff88-dev/arckhe-mexa-o-pe-do-robo && cd mexa-o-pe-do-robo` | 🧠 |
| 2 | Conferir a conta | `node --test tests/tornozelo.test.js` → 11 testes passando | ⚙️ |
| 3 | Abrir | abrir `kit/index.html` no navegador (não precisa de servidor) | 🧠 |
| 4 | Experimentar | mudar uma medida em `G`, no `kit/tornozelo.js`, e recarregar a página | 🧠 |
| 5 | Publicar | `git push` → o GitHub Pages publica sozinho (`.github/workflows/pages.yml`) | ⚙️ |

## Instalação técnica

Para usar: nenhum pré-requisito além do navegador. Para os testes: Node 18 ou mais novo, sem pacotes. Testado em Linux em 22/12/2026. Não usa IA, API nem servidor; só as fontes do Google vêm da internet.

| Arquivo | Para quê |
|---|---|
| `kit/tornozelo.js` | a conta: pé → motores (fórmula) e motores → pé (tentativa e correção, método de Newton) |
| `kit/simulador.js` | o desenho em 3D no canvas, os controles, o desafio e as demonstrações |
| `kit/textos.js` | os textos em PT, EN e ES |
| `kit/index.html` | a página |
| `tests/tornozelo.test.js` | 11 testes: pé reto, ponta, lado, espelho, ida e volta, 961 combinações, haste rígida, divisão da carga (pé reto e inclinado) e peso |

**Endereços prontos** (`kit/index.html?…`): `lang=pt|en|es` · `modo=serial` · `a=25&b=-25` (graus dos motores) · `vista=iso|frente|lado` · `demo=ponta|lado|mistura|rampa|serial` · `desafio=1` (começa) ou `2` (resposta) · `limpo=1` (só o desenho) · `frase=0` · `rotulo=0`.

### Como a conta funciona

- O pé gira em dois eixos numa junta sem motor. Cada motor gira uma manivela, ligada ao pé por uma haste que não estica.
- **Pé → motores:** para cada posição do pé existe uma fórmula direta para o ângulo de cada motor.
- **Motores → pé:** não há fórmula simples. O programa chuta uma posição, mede o erro e corrige até acertar. É por isso que o controle desse tornozelo é mais difícil.
- **Balanço da perna:** conta só o peso dos dois motores, massa vezes distância do joelho ao quadrado, com as medidas de exemplo.

### O que ele não faz

Não calcula resistência, folga, velocidade nem equilíbrio. Em outro robô, com as hastes atrás do tornozelo, empurrar pode fazer a ponta subir.

## Fontes

- [Parallel ankle mechanisms, Humanoid Guide](https://humanoid.guide/parallel-ankle-mechanisms-humanoid-robots/) (em inglês)
- [Estudo de 2025 sobre tornozelos paralelos, arXiv:2509.16469](https://arxiv.org/pdf/2509.16469) (em inglês)

Conteúdo aberto do [ARCKHÉ AI](https://github.com/linnoff88-dev/arckhe-mexa-o-pe-do-robo). Licença no arquivo [LICENSE](LICENSE).
