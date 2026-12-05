# Vídeo tutorial: site Cápua Consórcios

Vídeo vertical 1080 × 1920 (9:16), 30 fps, 60,5 s, feito em **Remotion**, com narração em PT-BR, trilha instrumental original e capturas reais da versão mobile de [capuaconsorcios.com.br](https://capuaconsorcios.com.br/) (capturadas em 05/12/2026).

**Vídeo final:** `out/capua-tutorial.mp4` (H.264 + AAC, yuv420p, áudio normalizado em −14 LUFS, pronto para Reels e feed do Instagram).

## Como rodar

```bash
npm install
npm run studio     # pré-visualização interativa
npm run render     # gera out/capua-tutorial.mp4
```

Em ambientes sem o Chrome do Remotion, passe `--browser-executable=<caminho do chrome-headless-shell>`.
Para a versão do Instagram, o render foi finalizado com:

```bash
ffmpeg -i out/capua-tutorial.mp4 -c:v libx264 -preset slow -crf 18 -pix_fmt yuv420p -movflags +faststart \
  -af loudnorm=I=-14:TP=-1.5:LRA=11 -c:a aac -b:a 192k out/capua-tutorial-final.mp4
```

## Roteiro (como ficou)

| Cena | Tempo | Narração | Navegação mostrada (site real) |
|---|---|---|---|
| 01 Gancho | 0–6,6 s | "Sabia que você pode dar o primeiro passo para conquistar seu carro, sua moto ou sua casa, sem sair de casa?" | Fundo vermelho, CARRO / MOTO / CASA com ícones de traço; o smartphone entra com a home |
| 02 Acesso | 6,6–12,6 s | "É só acessar capuaconsorcios.com.br pelo seu celular." | Toque na barra de endereço, teclado, digitação do endereço, carregamento. Lettering: *Tudo na palma da sua mão.* |
| 03 Modalidades | 12,6–21 s | "No menu Consórcios, você encontra opções para moto, carro e imóvel…" | Menu ☰ → **Consórcios** → cards Moto / Carro / Imóvel destacados → toque em Carro → página *Consórcio de carro* |
| 04 Cartas | 21–31 s | "Quer conhecer as cartas contempladas? Confira as opções disponíveis, com crédito, entrada e parcelas, e veja a lista completa." | Menu → **Cartas contempladas** → aba *Cartas contempladas* → destaques (crédito, entrada, parcelas) → lista. Lettering: *Conheça nossas cartas contempladas.* |
| 05 Depoimentos | 31–37,6 s | "Você também pode conhecer histórias de clientes…" | "← Voltar ao site" → seção *O que os clientes dizem*. Lettering: *Histórias reais. Grandes conquistas.* |
| 06 Cotação | 37,6–48 s | "Quer saber qual opção combina com seus planos? Digite quanto você tem de entrada e preencha o formulário…" | Simulador *Quanto você tem de entrada?*: digita 25.000, vê o resultado e preenche o formulário *Receba essas opções no WhatsApp* com dados fictícios (Ana Exemplo, 75900000000). **Nada é enviado.** |
| 07 WhatsApp | 48–54,4 s | "E, se tiver alguma dúvida, você também pode falar diretamente com a nossa equipe pelo WhatsApp." | Toque no botão flutuante do WhatsApp → simulação genérica da conversa com a mensagem que o próprio site preenche ("Olá! Vim pelo site da Cápua Consórcios."), **sem envio** |
| 08 CTA | 54,4–60,5 s | "Acesse o site da Cápua Consórcios e dê o primeiro passo para realizar sua próxima conquista." | Fundo vermelho, logo original, *Sua próxima conquista começa aqui.*, *capuaconsorcios.com.br*, botão **ACESSE AGORA** |

### Ajustes em relação ao briefing (para não inventar nada)

O site atual é diferente do que o briefing descreve. O roteiro seguiu o site real:

- **Menu de consórcios:** não existe submenu "Consórcios Automóveis / Imóveis / Yamaha". O item **Consórcios** leva aos cards *Moto, Carro, Imóvel, Caminhão e frota, Carta contemplada, Serviços*. A narração fala "moto, carro e imóvel". A Yamaha aparece no site como administradora, junto com Itaú e Gazin.
- **Cartas contempladas:** não há categorias "Cartas Autos / Cartas Imóveis". A página tem as abas *Buscar junções, Cartas contempladas, Pré-contempladas, Carta + moto*.
- **"Faça uma cotação":** essa seção não existe. O equivalente real é o simulador de entrada com o formulário de nome e WhatsApp. A narração da cena 6 foi adaptada.
- Os valores das cartas que aparecem são os da lista do site em 04/12/2026, sem nenhum número inventado. Um selo avisa: *sujeito à disponibilidade e aprovação da administradora*.

### Privacidade e dados

- Os nomes dos autores dos depoimentos estão desfocados (`tools/desfoque-nomes.py`). Os textos são os publicados no site.
- O formulário usa apenas dados fictícios e um selo na tela diz que nada foi enviado. O WhatsApp é uma simulação genérica, e nenhuma mensagem foi enviada.

## Estrutura

```
src/
  Video.tsx            timeline, narração por cena e trilha com ducking
  theme.ts             cores (#A70B17, #212220, off-white), Montserrat local, easing/keyframes
  site.ts              coordenadas medidas dos elementos do site
  components/          Phone (smartphone genérico), Browser, Page (rolagem, menu, toque, destaque),
                       Stage (câmera/zoom), Keyboard, Text (letterings, selos, efeitos)
  scenes/S1…S8         uma cena por arquivo
public/
  site/                capturas reais 3x (faixas da home, menu, páginas, estados de digitação)
  audio/               c1…c8.wav (narração), trilha.mp3, efeitos
  fonts/               Montserrat 400–800 (OFL)
tools/
  captura-*.js         capturas com Playwright (iPhone 13, 390×844, 3x)
  desfoque-nomes.py    privacidade nos depoimentos
  narracao.py          narração (Kokoro TTS, voz pf_dora, PT-BR, Apache-2.0)
  trilha.py            trilha e efeitos sintetizados (originais, sem samples de terceiros)
```

## Trocar a narração por locução profissional

Grave um arquivo por cena com os mesmos nomes (`public/audio/c1.wav` … `c8.wav`) e atualize `public/audio/duracoes.json` com a duração de cada um, em segundos. O ducking da trilha se ajusta sozinho. Se alguma fala ficar mais longa, ajuste as janelas em `SCENES` (`src/Video.tsx`).
