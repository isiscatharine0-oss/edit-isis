import React from 'react';
import {Body, C, CurvePath, DottedPath, DoubleBar, FONT, Highlight, Source, Tag, Title, p, pop, up} from '../ui';

export type SceneProps = {now: number; start: number; end: number; h: number};

/** Área útil do painel superior (respeita topo do Instagram e a faixa da legenda na divisória) */
export const Stage: React.FC<{h: number; children: React.ReactNode; style?: React.CSSProperties}> = ({h, children, style}) => (
  <div style={{position: 'absolute', left: 70, right: 70, top: 205, height: Math.max(200, h - 205 - 105), ...style}}>{children}</div>
);

// ───────── A · Caso real (gancho dos 3 primeiros segundos)
export const CasoReal: React.FC<SceneProps> = ({now, h}) => {
  const k0 = p(now, 0.0, 0.35);
  const k1 = p(now, 0.12, 0.5);
  const k2 = p(now, 0.55, 0.5); // "bilionário" ≈ 0.68
  const k3 = p(now, 1.0, 0.5);
  return (
    <Stage h={h} style={{display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 30}}>
      <div style={{...up(k0), display: 'flex', alignItems: 'center', gap: 18}}>
        <Tag>Caso real · 2025</Tag>
        <DoubleBar k={k1} w={70} />
      </div>
      <Title size={92} style={{...up(k1, 50)}}>
        Quer contratar?
        <br />
        <span style={{color: C.yellow}}>Prove antes</span> que a IA não faz.
      </Title>
      <div style={{...up(k2), display: 'flex', alignItems: 'center', gap: 22, marginTop: 8}}>
        <div style={{width: 6, alignSelf: 'stretch', background: C.yellow, borderRadius: 3}} />
        <div>
          <Body size={36} color={C.white} weight={700}>Tobi Lütke</Body>
          <Body size={28}>fundador e CEO da Shopify · empresário bilionário</Body>
        </div>
      </div>
      <Source style={{...up(k3)}}>Memorando interno divulgado publicamente por Tobi Lütke em abril de 2025</Source>
    </Stage>
  );
};

// ───────── B · Memorando (citação real + tradução, revelação progressiva)
export const Memo: React.FC<SceneProps> = ({now, start, h}) => {
  const kCard = p(now, start, 0.5);
  const kHL1 = p(now, 3.4, 1.2);  // "provasse" → marca-texto
  const kHL2 = p(now, 4.6, 1.2);  // "…feito com a IA"
  const kPT = p(now, 5.6, 0.5);   // tradução
  const lines = [0.92, 0.78, 0.86, 0.55];
  return (
    <Stage h={h} style={{display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
      <div
        style={{
          ...up(kCard, 80), background: C.offwhite, borderRadius: 26, padding: '38px 44px 36px',
          boxShadow: '0 30px 80px rgba(0,0,0,0.45)', position: 'relative',
        }}
      >
        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24}}>
          <div style={{fontFamily: FONT, fontWeight: 700, fontSize: 24, letterSpacing: 2.5, color: C.graphite, textTransform: 'uppercase'}}>
            Memorando interno · Shopify
          </div>
          <div style={{fontFamily: FONT, fontWeight: 500, fontSize: 22, color: C.graphiteSoft}}>abr. 2025</div>
        </div>
        <div style={{display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 26}}>
          {lines.map((w, i) => (
            <div key={i} style={{height: 12, width: `${w * 100 * p(now, start + 0.15 + i * 0.08, 0.4)}%`, background: 'rgba(20,20,20,0.12)', borderRadius: 6}} />
          ))}
        </div>
        <div style={{fontFamily: FONT, fontWeight: 700, fontSize: 46, lineHeight: 1.3, color: C.graphite, letterSpacing: -0.5}}>
          “Before asking for more headcount and resources, teams must <Highlight k={kHL1}>demonstrate why they cannot</Highlight>{' '}
          <Highlight k={kHL2}>get what they want done using AI.</Highlight>”
        </div>
        <div style={{...up(kPT, 20), marginTop: 22, display: 'flex', gap: 16}}>
          <div style={{width: 5, background: C.yellow, borderRadius: 3}} />
          <div style={{fontFamily: FONT, fontWeight: 500, fontSize: 31, lineHeight: 1.3, color: C.graphite}}>
            Antes de pedir mais pessoas e recursos, as equipes precisam <b>demonstrar por que não conseguem</b> fazer o que querem usando IA.
          </div>
        </div>
        <Source dark style={{marginTop: 20}}>Fonte: memorando de Tobi Lütke (CEO da Shopify), publicado por ele no X em 7/4/2025</Source>
      </div>
    </Stage>
  );
};

// ───────── C · Fluxo de aprovação de vaga (diagrama animado)
export const Gate: React.FC<SceneProps> = ({now, start, h}) => {
  const k1 = p(now, start, 0.4);
  const kL1 = p(now, start + 0.25, 0.4);
  const k2 = p(now, 7.45, 0.4);
  const kL2 = p(now, 7.7, 0.35);
  const k3 = p(now, 7.92, 0.4); // "contratar"
  const k4 = p(now, 8.4, 0.4);
  const box = (k: number, active = false): React.CSSProperties => ({
    ...pop(k), borderRadius: 22, padding: '26px 34px', fontFamily: FONT, fontWeight: 800, fontSize: 40, textAlign: 'center',
    background: active ? C.yellow : 'rgba(255,255,255,0.06)', color: active ? C.graphite : C.white,
    border: `3px solid ${active ? C.yellow : 'rgba(255,255,255,0.18)'}`,
  });
  return (
    <Stage h={h} style={{display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'}}>
      <div style={{...up(k1), marginBottom: 22}}><Tag dark style={{border: `2px solid ${C.yellow}`}}>A nova regra</Tag></div>
      <div style={{...box(k1), width: 800}}>Pedido de nova contratação</div>
      <div style={{position: 'relative', width: 10, height: 64}}>
        <DottedPath d="M5 0 L5 64" w={10} h={64} k={kL1} />
      </div>
      <div style={{...box(k2), width: 800, border: `3px dashed ${C.yellow}`, background: 'transparent'}}>
        A IA consegue fazer esse trabalho?
      </div>
      <div style={{position: 'relative', width: 800, height: 80}}>
        <CurvePath d="M400 0 C400 40, 190 30, 190 80" w={800} h={80} k={kL2} color="rgba(255,255,255,0.35)" />
        <CurvePath d="M400 0 C400 40, 610 30, 610 80" w={800} h={80} k={kL2} />
      </div>
      <div style={{display: 'flex', gap: 30, width: 860}}>
        <div style={{...box(k3), flex: 1, opacity: 0.55 * Math.min(1, k3 * 1.6), fontSize: 32}}>
          Sim → automatiza
        </div>
        <div style={{...box(k3, true), flex: 1, fontSize: 32}}>
          Não, comprovado → contrata
        </div>
      </div>
      <Body size={30} style={{...up(k4), marginTop: 24, textAlign: 'center'}}>Pedir mais gente passa a exigir prova</Body>
    </Stage>
  );
};

// ───────── D · Não é caso isolado (segunda referência real)
export const OutrosCasos: React.FC<SceneProps> = ({now, start, h}) => {
  const kA = p(now, start, 0.4);
  const kB = p(now, start + 0.35, 0.5);
  const kT = p(now, 10.12, 0.4); // "tempo todo"
  const card = (k: number, dy: number): React.CSSProperties => ({
    ...up(k, 60), background: C.offwhite, borderRadius: 22, padding: '26px 32px', boxShadow: '0 24px 60px rgba(0,0,0,0.4)',
    marginTop: dy,
  });
  const head = (name: string, date: string) => (
    <div style={{display: 'flex', justifyContent: 'space-between', marginBottom: 12}}>
      <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 38, color: C.graphite}}>{name}</div>
      <div style={{fontFamily: FONT, fontWeight: 500, fontSize: 22, color: C.graphiteSoft}}>{date}</div>
    </div>
  );
  return (
    <Stage h={h} style={{display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
      <div style={{...up(kT), display: 'flex', alignItems: 'center', gap: 16, marginBottom: 26}}>
        <DoubleBar k={kT} w={56} />
        <Title size={66}>Não é <span style={{color: C.yellow}}>caso isolado</span></Title>
      </div>
      <div style={{...card(kA, 0), transform: `${up(kA, 60).transform} rotate(-1.2deg)`, opacity: 0.9 * kA}}>
        {head('Shopify', 'abr. 2025')}
        <Body size={30} color={C.graphite}>Provar que a IA não faz antes de pedir mais gente.</Body>
      </div>
      <div style={{...card(kB, 18), transform: `${up(kB, 60).transform} rotate(0.8deg)`}}>
        {head('Duolingo', 'abr. 2025')}
        <Body size={30} color={C.graphite}>
          “Novas vagas só serão abertas se a equipe não puder automatizar mais o seu trabalho.”
        </Body>
        <Source dark style={{marginTop: 10}}>Comunicado de Luis von Ahn, CEO, divulgado publicamente — tradução livre</Source>
      </div>
    </Stage>
  );
};
