import React from 'react';
import {Body, C, CurvePath, DottedPath, DoubleBar, Dot, FONT, Source, Tag, Title, p, pop, up} from '../ui';
import {SceneProps, Stage} from './Cases';

// ───────── K · Dinheiro caindo pelo ralo (metáfora visual)
export const Ralo: React.FC<SceneProps> = ({now, start, h}) => {
  const kT = p(now, start, 0.4);
  const kDrain = p(now, start + 0.1, 0.5);
  const stageH = h - 310;
  const drainY = stageH - 250;
  const coins = Array.from({length: 9}, (_, i) => ({x: 470 + Math.sin(i * 2.3) * 300, delay: 34.15 + i * 0.2}));
  const kWord = p(now, 35.44, 0.35); // "ralo"
  return (
    <Stage h={h}>
      <div style={{...up(kT), display: 'flex', alignItems: 'center', gap: 16}}>
        <DoubleBar k={kT} w={50} />
        <Title size={56}>Trabalho manual que a tecnologia faria =</Title>
      </div>
      {/* ralo */}
      <div style={{position: 'absolute', left: 470 - 170, top: drainY - 50, width: 340, height: 100, ...pop(kDrain)}}>
        <svg width={340} height={100} viewBox="0 0 340 100">
          <ellipse cx={170} cy={50} rx={166} ry={46} fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth={6} />
          <ellipse cx={170} cy={50} rx={130} ry={34} fill="#000" />
          {[-90, -45, 0, 45, 90].map((dx) => (
            <line key={dx} x1={170 + dx} y1={20} x2={170 + dx} y2={80} stroke="rgba(255,255,255,0.35)" strokeWidth={6} strokeLinecap="round" />
          ))}
          <g transform={`rotate(${(now - start) * 140} 170 50)`} opacity={0.6}>
            <ellipse cx={170} cy={50} rx={70} ry={18} fill="none" stroke={C.yellow} strokeWidth={3} strokeDasharray="4 14" />
          </g>
        </svg>
      </div>
      {coins.map((c, i) => {
        const t = now - c.delay;
        if (t < 0) return null;
        const fallT = Math.min(t, 0.9);
        const y = 190 + 0.5 * 1000 * fallT * fallT;
        const yEnd = drainY - 20;
        const into = Math.max(0, Math.min(1, (y - (yEnd - 40)) / 60));
        const yy = Math.min(y, yEnd + 20);
        const x = c.x + (470 - c.x) * Math.min(1, fallT / 0.9) ** 2;
        const sc = 1 - into * 0.85;
        if (into >= 1) return null;
        return (
          <div
            key={i}
            style={{
              position: 'absolute', left: x - 42, top: yy - 42, width: 84, height: 84, borderRadius: 84, background: C.yellow,
              border: `6px solid ${C.graphite}`, boxShadow: `0 0 0 3px ${C.yellow}`, display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontFamily: FONT, fontWeight: 900, fontSize: 30, color: C.graphite, transform: `scale(${sc}) rotate(${t * 260}deg)`, opacity: 1 - into * 0.6,
            }}
          >
            R$
          </div>
        );
      })}
      <div style={{position: 'absolute', left: 0, right: 0, top: drainY + 80, textAlign: 'center', ...pop(kWord)}}>
        <Title size={96} color={C.yellow} style={{textShadow: '0 10px 30px rgba(0,0,0,0.6)'}}>dinheiro pelo ralo</Title>
      </div>
    </Stage>
  );
};

// ───────── M · "A conta chega" (recibo impresso + carimbo) — fundo off-white
export const Conta: React.FC<SceneProps> = ({now, start, h}) => {
  const kR = p(now, start, 0.9);
  const items = ['Horas em tarefas repetitivas', 'Retrabalho e erros manuais', 'Decisões que atrasaram', 'Oportunidades perdidas'];
  const kS = p(now, 40.32, 0.28); // "chega"
  return (
    <Stage h={h} style={{display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden'}}>
      <div
        style={{
          width: 800, background: C.white, borderRadius: '10px 10px 0 0', padding: '40px 48px 46px', boxShadow: '0 26px 70px rgba(20,20,20,0.25)',
          transform: `translateY(${(1 - kR) * 520}px)`, position: 'relative',
          backgroundImage: 'radial-gradient(circle at 10px -4px, transparent 12px, #fff 13px)',
        }}
      >
        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
          <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 44, color: C.graphite}}>CONTA</div>
          <DoubleBar w={48} />
        </div>
        <div style={{borderTop: '3px dashed rgba(20,20,20,0.25)', margin: '18px 0'}} />
        {items.map((it, i) => (
          <div key={i} style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontFamily: FONT, fontWeight: 500, fontSize: 33, color: C.graphite, padding: '9px 0', opacity: p(now, start + 0.15 + i * 0.12, 0.25)}}>
            <span>{it}</span>
            <span style={{letterSpacing: 3, opacity: 0.5}}>· · ·</span>
          </div>
        ))}
        <div style={{borderTop: '3px dashed rgba(20,20,20,0.25)', margin: '18px 0 10px'}} />
        <div style={{display: 'flex', justifyContent: 'space-between', fontFamily: FONT, fontWeight: 900, fontSize: 42, color: C.graphite}}>
          <span>TOTAL</span>
          <span>?</span>
        </div>
        <div
          style={{
            position: 'absolute', right: 30, bottom: -70, padding: '14px 26px', border: `7px solid ${C.yellow}`, borderRadius: 14, color: C.graphite,
            background: 'rgba(242,183,5,0.92)', fontFamily: FONT, fontWeight: 900, fontSize: 64, letterSpacing: -0.5, whiteSpace: 'nowrap',
            transform: `rotate(-9deg) scale(${2.2 - 1.2 * kS})`, opacity: kS, boxShadow: '0 10px 30px rgba(20,20,20,0.25)',
          }}
        >
          A CONTA CHEGA
        </div>
      </div>
    </Stage>
  );
};

// ───────── O · Orçamento 2027 (virada de ano)
export const Ano2027: React.FC<SceneProps> = ({now, start, h}) => {
  const kT = p(now, 43.6, 0.4);   // "orçamento"
  const kFlip = p(now, 44.25, 0.5); // "2027"
  const kLine = p(now, 44.6, 0.6);
  return (
    <Stage h={h} style={{display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'}}>
      <div style={{...up(p(now, start, 0.4)), marginBottom: 10}}><Tag>Planejamento</Tag></div>
      <Title size={60} style={{...up(kT), marginBottom: 6}}>Orçamento</Title>
      <div style={{position: 'relative', height: 250, width: 760, overflow: 'hidden'}}>
        <div style={{position: 'absolute', inset: 0, display: 'flex', justifyContent: 'center', transform: `translateY(${-kFlip * 250}px)`}}>
          <Title size={250} color="rgba(255,255,255,0.25)" style={{letterSpacing: -8}}>2026</Title>
        </div>
        <div style={{position: 'absolute', inset: 0, display: 'flex', justifyContent: 'center', transform: `translateY(${(1 - kFlip) * 250}px)`}}>
          <Title size={250} color={C.yellow} style={{letterSpacing: -8}}>2027</Title>
        </div>
      </div>
      <div style={{position: 'relative', width: 700, height: 40}}>
        <CurvePath d="M10 20 C 200 40, 500 0, 690 18" w={700} h={40} k={kLine} width={7} />
      </div>
      <Body size={30} color={C.white} weight={600} style={{...up(p(now, 44.8, 0.4)), marginTop: 14}}>Hora de rever as prioridades</Body>
    </Stage>
  );
};

// ───────── P · IA como ponto crucial (alvo + conexões pontilhadas)
export const IaCrucial: React.FC<SceneProps> = ({now, start, h}) => {
  const kIA = p(now, 45.6, 0.45);   // "Inteligência Artificial"
  const kRing = p(now, 46.9, 0.5);  // "ponto crucial"
  const kTxt = p(now, 47.3, 0.4);
  const stageH = h - 310;
  const cx = 470;
  const cy = Math.min(330, stageH / 2 + 10);
  const sats = ['Pessoas', 'Processos', 'Dados', 'Clientes'];
  return (
    <Stage h={h}>
      <div style={{...up(p(now, start, 0.4)), textAlign: 'center'}}>
        <Title size={60}>No centro das decisões</Title>
      </div>
      {sats.map((s, i) => {
        const a = (-150 + i * 100) * (Math.PI / 180);
        const r = 300;
        const x = cx + Math.cos(a) * r * 1.05;
        const y = cy + Math.sin(a) * r * 0.55 + 40;
        const k = p(now, start + 0.25 + i * 0.12, 0.4);
        return (
          <React.Fragment key={s}>
            <DottedPath d={`M${cx} ${cy} L${x} ${y}`} w={940} h={stageH} k={p(now, 45.8 + i * 0.1, 0.5)} style={{left: 0, top: 0}} width={4} />
            <div style={{position: 'absolute', left: x - 95, top: y - 30, width: 190, textAlign: 'center', ...up(k, 20)}}>
              <div style={{display: 'inline-block', fontFamily: FONT, fontWeight: 700, fontSize: 31, color: C.white, background: C.graphite, border: '2px solid rgba(255,255,255,0.2)', borderRadius: 999, padding: '10px 20px'}}>{s}</div>
            </div>
          </React.Fragment>
        );
      })}
      <div style={{position: 'absolute', left: cx - 110, top: cy - 110, width: 220, height: 220}}>
        {[0, 1].map((i) => (
          <div key={i} style={{position: 'absolute', inset: -30 - i * 34, borderRadius: 999, border: `3px solid ${C.yellow}`, opacity: kRing * (0.6 - i * 0.25), transform: `scale(${1.25 - 0.25 * kRing})`}} />
        ))}
        <div style={{...pop(kIA), width: 220, height: 220, borderRadius: 220, background: C.yellow, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 80px rgba(242,183,5,0.35)'}}>
          <Title size={96} color={C.graphite}>IA</Title>
        </div>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: cy + 150 + 40, textAlign: 'center', ...up(kTxt)}}>
        <Tag>ponto crucial</Tag>
      </div>
    </Stage>
  );
};

// ───────── Q · Decisões em todos os níveis + assinatura
export const Niveis: React.FC<SceneProps> = ({now, start, h}) => {
  const kT = p(now, 48.4, 0.45);   // "tomar decisão"
  const tiers = [
    {t: 'Empresa', at: 50.9, sub: 'estratégia e orçamento'},
    {t: 'Liderança', at: 51.6, sub: 'prioridades e pessoas'},
    {t: 'Gestão', at: 52.5, sub: 'rotina e processos'},
  ];
  const kSign = p(now, 53.0, 0.45);
  const stageH = h - 310;
  return (
    <Stage h={h}>
      <div style={{opacity: 1 - kSign, transform: `translateY(${-kSign * 30}px)`, position: 'absolute', inset: 0}}>
        <div style={{...up(p(now, start, 0.4)), display: 'flex', alignItems: 'center', gap: 16, marginBottom: 6}}>
          <DoubleBar k={p(now, start, 0.5)} w={50} />
          <Tag>IA na tomada de decisão</Tag>
        </div>
        <Title size={56} style={{...up(kT), marginBottom: 30}}>Em <span style={{color: C.yellow}}>todos</span> os níveis</Title>
        <div style={{position: 'relative', display: 'flex', alignItems: 'center', gap: 0}}>
          <div style={{...pop(p(now, 48.1, 0.4)), width: 150, height: 150, borderRadius: 150, background: C.yellow, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, zIndex: 2}}>
            <Title size={62} color={C.graphite}>IA</Title>
          </div>
          <div style={{position: 'relative', width: 150, height: 420, flexShrink: 0}}>
            {tiers.map((tr, i) => {
              const y = 70 + i * 140;
              return <CurvePath key={i} d={`M0 210 C 80 210, 70 ${y}, 150 ${y}`} w={150} h={420} k={p(now, tr.at - 0.25, 0.4)} width={5} style={{left: 0, top: 0}} />;
            })}
          </div>
          <div style={{display: 'flex', flexDirection: 'column', gap: 22, flex: 1}}>
            {tiers.map((tr, i) => {
              const k = p(now, tr.at, 0.35);
              const pre = p(now, start + 0.3 + i * 0.12, 0.4);
              return (
                <div
                  key={i}
                  style={{
                    ...up(pre, 24), height: 118, borderRadius: 20, padding: '0 28px', display: 'flex', flexDirection: 'column', justifyContent: 'center',
                    background: k > 0 ? `rgba(242,183,5,${k})` : 'rgba(255,255,255,0.05)', border: `3px solid ${k > 0 ? C.yellow : 'rgba(255,255,255,0.14)'}`,
                    transform: `${up(pre, 24).transform} scale(${1 + Math.sin(k * Math.PI) * 0.05})`,
                  }}
                >
                  <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 44, color: k > 0.5 ? C.graphite : C.white}}>{tr.t}</div>
                  <div style={{fontFamily: FONT, fontWeight: 500, fontSize: 24, color: k > 0.5 ? 'rgba(20,20,20,0.7)' : 'rgba(255,255,255,0.5)'}}>{tr.sub}</div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
      {/* assinatura */}
      <div style={{position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'center', gap: 18, opacity: kSign, transform: `translateY(${(1 - kSign) * 40}px)`}}>
        <DoubleBar k={kSign} w={90} />
        <Title size={88}>Anna Clara Silva</Title>
        <div style={{display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap'}}>
          {['Gestão', 'Desenvolvimento profissional', 'Inteligência artificial'].map((s, i) => (
            <React.Fragment key={s}>
              {i > 0 && <Dot size={10} />}
              <Body size={30} color={C.white} weight={600}>{s}</Body>
            </React.Fragment>
          ))}
        </div>
        <div style={{position: 'relative', width: 700, height: 60}}>
          <DottedPath d="M0 30 C 220 0, 460 60, 700 30" w={700} h={60} k={kSign} />
        </div>
      </div>
    </Stage>
  );
};
