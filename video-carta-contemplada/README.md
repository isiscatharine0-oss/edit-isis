# O que é uma carta contemplada? | Cápua Consórcios

Vídeo vertical para Instagram (Reels / Stories), feito em Remotion.

- **Arquivo final:** `out/carta-contemplada.mp4`
- **Formato:** 1080×1920 (9:16), 30 fps, cerca de 76 s.
- **Codificação:** H.264 yuv420p com áudio AAC, normalizado em -14 LUFS.

## Estrutura

| Pasta / arquivo | Conteúdo |
|---|---|
| `src/scenes/` | As 9 cenas: `HookScene`, `ContemplatedCreditIntro`, `FinancialExample`, `TraditionalConsortiumTimeline`, `ContemplatedCreditComparison`, `AcquisitionSteps`, `WebsiteNavigation`, `AvailableCreditCards`, `CallToAction` |
| `src/components/` | `AnimatedCaptions`, `SoundEffects`, `BrandAssets` (logo, ilustrações, ícones), `Motion` (tipografia cinética, fundos, transições), `Phone`, `Site` |
| `src/Video.tsx` | Linha do tempo, transições, mixagem (ducking da trilha sob a voz) |
| `data/timestamps.json` | Tempo de cada palavra da narração. Toda a animação e as legendas são sincronizadas por ele. |
| `data/cartas.json` | As 62 cartas disponíveis no site em 07/12/2026 |
| `data/captura-site.json`, `data/captura-carta.json` | Posições reais dos elementos do site, usadas para os toques e destaques |
| `public/assets/brand` | Logo original do site, sem alteração, e a referência enviada |
| `public/assets/website` | Capturas reais do site (iPhone 390×844 @3x) |
| `public/assets/images` | Fotos de motos do próprio site da Cápua (fundo removido) |
| `public/assets/audio/voiceover/locucao.wav` | Narração |
| `public/assets/audio/music/trilha.wav` | Trilha instrumental |
| `public/assets/audio/sfx/*.wav` | Efeitos sonoros |
| `public/assets/fonts` | Montserrat 400 a 900 |
| `tools/` | Scripts que geraram locução, trilha/efeitos e capturas, e o renderizador de quadros de revisão |

## Como renderizar

```bash
npm install
npm run studio          # pré-visualização
npm run render          # gera out/carta-contemplada-bruto.mp4
./tools/finaliza.sh     # render + yuv420p + loudnorm em 2 passadas → out/carta-contemplada.mp4
```

## Fontes e data da coleta

Coleta feita em **07/12/2026**, em emulação de iPhone 13.

- https://capuaconsorcios.com.br/ — página inicial, menu e cartões de cartas em destaque (códigos 1075, 1081, 1205, 1089, 1221 e 1095).
- https://capuaconsorcios.com.br/contempladas/
  - Usada para a aba "Cartas contempladas", a tabela e a seleção da **carta 1211**.
  - A lista do site estava datada de 07/12/2026, 20:40.
  - Dados da carta 1211:

| Campo | Valor |
|---|---|
| Crédito | R$ 19.062,00 |
| Entrada | R$ 9.150,00 (48,00%) |
| Prazo | 52x |
| Parcela | R$ 379,00 |
| Vencimento | dia 12 |
| Administradora | Yamaha |

- https://capuaconsorcios.com.br/motos/img/ — fotos das motos Honda CB 300F e XR 300L, publicadas pela própria Cápua.

Os valores mudam conforme a disponibilidade. Antes de cada nova publicação, confira as cartas no site.

## Licenças dos áudios e imagens

- **Narração:** voz neural nativa em português do Brasil, gerada localmente com Piper TTS.
  - Voz `pt_BR-cadu-medium`; os dados de treino da voz são CC0 (domínio público).
  - Cada cena é falada como texto corrido, com a pontuação da copy, então a entonação segue vírgulas, perguntas e exclamações.
  - Os tempos de cada palavra vêm do alinhamento do próprio modelo.
  - Gerada com `python3 tools/locucao.py <pasta_modelos_piper> cadu 1.0`. Também existem as vozes `jeff` e `faber`; amostras em `out/amostras-vozes-cadu-faber-jeff.wav`.
  - A primeira versão usava Kokoro TTS (`tools/locucao_kokoro.py`) e foi substituída por soar com sotaque estrangeiro.
  - Para usar uma locução profissional gravada: substitua `locucao.wav` e gere um novo `data/timestamps.json`.
- **Trilha e efeitos:** originais, sintetizados por código em `tools/sons.py`. Não usam samples de terceiros e podem ser usados comercialmente.
- **Fonte:** Montserrat, SIL Open Font License.
- **Logo, capturas e fotos de motos:** material da própria Cápua Consórcios.
- **Mascote:** arquivo oficial enviado pela Cápua (`public/assets/brand/mascote.png`). Só foi recortado na área transparente, sem nenhuma alteração. Aparece como apresentador no "Olha só!" (site) e na tela final.
- **Carro e imóvel:** ilustrações vetoriais feitas para o vídeo (`BrandAssets.tsx`).
  - Não foi possível obter fotos licenciadas, porque o acesso a bancos de imagem foi bloqueado neste ambiente.
  - Para usar fotos reais, coloque PNGs recortados em `public/assets/images/` e preencha `FOTOS` em `src/components/BrandAssets.tsx`.

## Decisões de conteúdo

- **Identidade:** sem identidade de Natal, conforme pedido. Foram usados apenas vermelho, grafite, branco e prata da Cápua.
- **Copy aprovada:** narrada na íntegra, sem alterações. As legendas seguem palavra por palavra.
- **Cartas por categoria:** hoje, todas as cartas listadas no site são de **veículos** (administradora Yamaha).
  - Por isso, o vídeo não mostra uma "carta de imóvel".
  - A cena de categorias mostra os três universos com o aviso "A aquisição depende da categoria e das regras de cada carta".
- **Exemplo de R$ 80.000:** marcado como "EXEMPLO ILUSTRATIVO". A barra de progresso não mostra valor de entrada.
- **Consórcio tradicional:** sem prazos específicos. O lance aparece como "lance vencedor, conforme as regras do grupo".
- **Avisos:** a cena de aquisição mostra "Sujeito à aprovação e às condições contratuais da administradora". O vídeo não diz que as parcelas somem nem promete aprovação.
- **Termos do anúncio:** os valores usam os nomes do próprio site (CRÉDITO, ENTRADA, PRAZO, PARCELA).
- **WhatsApp:** o número não aparece no vídeo. O site mostra mais de um contato, então só foi usado o CTA "Fale com nossa equipe pelo WhatsApp".
- **Ícones de Direct e WhatsApp:** genéricos, sem as marcas registradas.
