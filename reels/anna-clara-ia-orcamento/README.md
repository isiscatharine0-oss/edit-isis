# Reels · Anna Clara Silva — "IA no orçamento de 2027"

Edição completa em **Remotion** (React → MP4), 1080 × 1920, 9:16, 30 fps, tela dividida.

- **Vídeo final:** `out/anna-clara-reels-1080x1920.mp4`
- **Duração:** 53,8 s (a gravação original tinha 64,5 s)

## Como renderizar e editar

```bash
npm install
npm run studio   # pré-visualização e ajustes com linha do tempo
npm run render   # gera out/anna-clara-reels-1080x1920.mp4
```

| O que mudar | Onde |
|---|---|
| Ordem, tempo e divisão de tela de cada cena | `src/timeline.ts` → `SCENES` (`split` = altura do painel superior; `'full'` = Anna em tela cheia) |
| Efeitos sonoros (momento e volume) | `src/timeline.ts` → `SFX` |
| Conteúdo de cada cena | `src/scenes/Cases.tsx`, `Work.tsx`, `Money.tsx` |
| Texto das legendas e palavras em amarelo | `scripts/03_dados_edicao.py` (`fix`, `hi`, `chunks`) e depois `python3 scripts/03_dados_edicao.py` |
| Cores, tipografia e elementos da marca | `src/ui.tsx` |
| Enquadramento de Anna | `src/Anna.tsx` |
| Volume da trilha | `src/Main.tsx` |

## 1. Transcrição (fala original)

> O empresário bilionário pediu pra que todo funcionário líder, que provasse que o trabalho não poderia ser feito com a IA, fosse validado antes de pedir pra contratar mais gente. Isso tem acontecido o tempo todo e muita empresa ainda não parou pra fazer uma conta básica. O que é que pode ser automatizado no dia a dia? ~~Eu vou melhorar e vou trazer pro bate-pronto.~~ Quais são as tarefas que a sua equipe faz hoje que já poderiam estar sendo feitas através do auxílio da tecnologia? Isso precisa entrar no orçamento da tua empresa e esse investimento precisa começar na mudança de mentalidade da tua equipe. Porque uma vez que a pessoa está fazendo uma tarefa repetitiva enquanto a tecnologia poderia estar fazendo, você está deixando o dinheiro cair pelo ralo. E toda vez que o empresário deixa o dinheiro cair pelo ralo, uma hora ele sente essa falta e a conta chega. Mas você, que está vendo esse vídeo, vai mudar o seu orçamento em 2027, vai colocar a Inteligência Artificial como ponto crucial para tomar decisão de todos os seus níveis de empresa, de liderança e de gestão.

Transcrição feita localmente com Whisper (`data/transcricao/`).

## 2. Edição da fala

- **Removidos:** 1,9 s de espera antes da fala e a autocorreção "Eu vou melhorar e vou trazer pro bate-pronto" (3,8 s), que comenta a própria fala. A pergunta seguinte já reformula a ideia.
- **Hesitações encurtadas:** "muita… empresa", "uma vez… que", "decisão de… todos", "níveis de… empresa", além das pausas longas entre frases. Respiros curtos foram mantidos nas vírgulas para preservar a naturalidade.
- **Sem aceleração:** nenhum trecho teve a velocidade alterada.
- **Pontos de corte:** ficam no silêncio, com base na energia do áudio a cada 10 ms, alinhados à grade de quadros e com micro-fades de 8–12 ms. Cortes menores que 0,2 s foram descartados porque gerariam saltos de imagem sem ganho de ritmo.
- **Disfarce dos jump cuts:** o zoom alterna (100% ↔ 109%) a cada corte, com aproximação sutil dentro de cada trecho.
- **Tratamento da voz:** passa-alta de 75 Hz, redução de ruído (afftdn), compressão leve 2,5:1, presença suave em 3,5 kHz e normalização para −15 LUFS (pico −1,5 dBTP).
- **Validação:** a fala editada foi retranscrita para confirmar que nenhuma palavra foi cortada.
- **Arquivos:** os trechos mantidos estão em `data/keep.json`, e os scripts em `scripts/01_cortes.py` e `scripts/filtro_audio.txt`.

## 3. Roteiro visual (painel superior)

| Tempo | Fala | Visual |
|---|---|---|
| 0–2 s | "O empresário bilionário…" | **Gancho:** "Quer contratar? Prove antes que a IA não faz." com o caso real (Tobi Lütke, Shopify) |
| 2–7 s | "…provasse que o trabalho não poderia ser feito com a IA" | Memorando com a **citação original** em inglês; o marca-texto acompanha a fala, seguido da tradução e da fonte |
| 7–9 s | "antes de pedir pra contratar mais gente" | Fluxo animado: pedido de vaga → "A IA consegue?" → contrata só se comprovado |
| 9–11 s | "Isso tem acontecido o tempo todo" | "Não é caso isolado": cartões Shopify e Duolingo (2025) |
| 11–15 s | "…uma conta básica" | **Anna em tela cheia** |
| 15–18 s | "O que pode ser automatizado no dia a dia?" | Agenda de um dia comum com as tarefas repetitivas marcadas como "automatizável" (exemplos) |
| 18–23 s | "Quais são as tarefas…" | Teste da equipe: as chaves viram de MANUAL para TECNOLOGIA |
| 23–25 s | "…no orçamento da tua empresa" | Planilha de orçamento ganha a nova linha "IA e automação" (ilustrativa, sem valores) |
| 25–29 s | "…mudança de mentalidade" | Pirâmide Ferramentas / Processos / **Mentalidade**: "a mudança começa por aqui" |
| 29–33 s | "tarefa repetitiva × tecnologia" | Comparação: pessoa em loop (contador ×N) × tecnologia no automático |
| 33–36 s | "…dinheiro cair pelo ralo" | Moedas caindo num ralo (metáfora) |
| 36–40 s | "E toda vez que o empresário…" | **Anna em tela cheia** |
| 40–41 s | "e a conta chega." | Recibo impresso com o carimbo "A CONTA CHEGA" |
| 41–43 s | "Mas você, que está vendo esse vídeo" | **Anna em tela cheia** (fala direta com o espectador) |
| 43–45 s | "…orçamento em 2027" | O ano vira de 2026 para 2027 |
| 45–48 s | "…a IA como ponto crucial" | IA no centro, com conexões pontilhadas |
| 48–54 s | "…empresa, liderança e gestão" | Os três níveis acendem junto com cada palavra; no final, assinatura "Anna Clara Silva" |

## 4. Referências reais usadas — confira antes de publicar

A fala **não cita nomes**. Associei o caso ao memorando de **Tobi Lütke (CEO da Shopify, abril de 2025)**, que é o episódio mais conhecido com exatamente essa regra: provar que a IA não resolve antes de pedir contratações.

- **Citação usada:** "Before asking for more headcount and resources, teams must demonstrate why they cannot get what they want done using AI." Memorando publicado por Lütke no X em 7/4/2025.
- **Cartão do Duolingo:** comunicado de Luis von Ahn (abril de 2025), "Headcount will only be given if a team cannot automate more of their work.", em tradução livre.

**Se Anna se referia a outro empresário**, troque os textos em `src/scenes/Cases.tsx` (`CasoReal`, `Memo`, `OutrosCasos`).

Agenda, tarefas, linhas do orçamento e itens do recibo são **exemplos ilustrativos**, sinalizados como tal e sem números inventados.

**Imagens reais:** a rede deste ambiente não permitia baixar logotipos, fotos ou capturas de tela (Wikimedia e sites de notícias bloqueados). Por isso, as referências foram reconstruídas em tipografia, sem imitar a marca das empresas. Para incluir o print real do memorando ou a foto do executivo, coloque o arquivo em `public/` e use `<Img src={staticFile('...')} />` na cena.

## 5. Identidade visual

- **Cores:** apenas a paleta da marca (#F2B705, #141414, #FFFFFF, #F6F3EC), com variações de opacidade.
- **Tipografia:** Archivo (900 em títulos e palavras-chave; 400/500/700 nos complementos), embutida em `public/fonts` (licença OFL).
- **Elementos gráficos:** barras duplas amarelas, linhas curvas e pontilhadas, pontos de destaque e grade de pontos discreta.
- **Legendas:** até 2 linhas, brancas sobre faixa grafite, palavras estratégicas em amarelo e leve "pop" apenas nas palavras-chave.
- **Posição das legendas:** sobre a divisória da tela; em tela cheia, abaixo do rosto.
- **Margens de segurança do Instagram:** topo 200 px, base 380 px e coluna direita livres de informação essencial.

## 6. Imagem de Anna

Somente recorte, reposicionamento e redimensionamento **proporcional**, a partir da gravação original em 4K. Não há filtro, suavização, correção de cor nem alteração por IA.

O enquadramento segue o rosto, detectado com OpenCV e suavizado ao longo de 2 s (`scripts/02_rosto.py`, `data/faces.json`).

## 7. Design sonoro

- **Trilha instrumental:** sintetizada para este vídeo (`scripts/04_trilha_e_efeitos.py`), portanto livre de direitos autorais. É um pad suave a 96 BPM, com baixo e pluck discretos, mantido a cerca de 8% sob a voz e um pouco mais alto na assinatura final.
- **Efeitos sutis:** whoosh nas trocas de cena, pop/tick na entrada de dados, moedas no "ralo", impacto em "a conta chega" e "2027", e chime na assinatura.
