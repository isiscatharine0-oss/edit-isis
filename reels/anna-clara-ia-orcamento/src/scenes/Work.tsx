import React from 'react';
import {Body, C, CurvePath, DoubleBar, Dot, FONT, Source, Tag, Title, p, pop, up} from '../ui';
import {SceneProps, Stage} from './Cases';

// ───────── F · Um dia comum: o que pode ser automatizado?
export const Agenda: React.FC<SceneProps> = ({now, start, h}) => {
  const rows = [
    {hr: '08:00', t: 'Responder e-mails com as mesmas dúvidas', auto: true},
    {hr: '09:30', t: 'Reunião de alinhamento do time', auto: false},
    {hr: '11:00', t: 'Copiar dados para a planilha de controle', auto: true},
    {hr: '14:00', t: 'Montar o relatório semanal', auto: true},
    {hr: '16:30', t: 'Conversa de feedback com a equipe', auto: false},
  ];
  const kT = p(now, start, 0.4);
  let ai = 0;
  return (
    <Stage h={h} style={{display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
      <div style={{...up(kT), display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 22}}>
        <Title size={58}>O dia a dia da equipe</Title>
        <Tag dark style={{border: `2px solid ${C.yellow}`, fontSize: 20}}>exemplos</Tag>
      </div>
      <div style={{position: 'relative', display: 'flex', flexDirection: 'column', gap: 14}}>
        {rows.map((r, i) => {
          const k = p(now, start + 0.12 + i * 0.13, 0.4);
          const ka = r.auto ? p(now, 15.76 + 0.22 * ai++, 0.35) : 0; // "automatizado"
          const dim = r.auto ? 1 : 1 - 0.45 * p(now, 15.76, 0.4);
          return (
            <div
              key={i}
              style={{
                ...up(k, 30), opacity: k * dim, display: 'flex', alignItems: 'center', gap: 22, borderRadius: 16, padding: '18px 22px',
                background: ka > 0 ? `rgba(242,183,5,${0.14 * ka})` : 'rgba(255,255,255,0.05)',
                border: `2px solid ${ka > 0 ? `rgba(242,183,5,${ka})` : 'rgba(255,255,255,0.1)'}`,
              }}
            >
              <div style={{fontFamily: FONT, fontWeight: 700, fontSize: 28, color: C.yellow, width: 92}}>{r.hr}</div>
              <div style={{flex: 1, fontFamily: FONT, fontWeight: 600, fontSize: 33, color: C.white}}>{r.t}</div>
              {r.auto && (
                <div style={{...pop(ka), fontFamily: FONT, fontWeight: 800, fontSize: 18, letterSpacing: 1.5, background: C.yellow, color: C.graphite, borderRadius: 999, padding: '7px 12px'}}>
                  AUTOMATIZÁVEL
                </div>
              )}
            </div>
          );
        })}
      </div>
    </Stage>
  );
};

// ───────── G · Auditoria rápida: manual → com tecnologia
export const Auditoria: React.FC<SceneProps> = ({now, start, h}) => {
  const tasks = ['Triagem de e-mails e mensagens', 'Atualização de planilhas', 'Relatórios recorrentes', 'Agendamentos e lembretes', 'Respostas a perguntas frequentes'];
  const kT = p(now, start, 0.4);
  const kHead = p(now, 19.02, 0.4); // "sua equipe faz hoje"
  return (
    <Stage h={h} style={{display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
      <div style={{...up(kT), display: 'flex', alignItems: 'center', gap: 16, marginBottom: 10}}>
        <DoubleBar k={kT} w={48} />
        <Tag>Faça o teste com a sua equipe</Tag>
      </div>
      <Title size={58} style={{...up(kT), marginBottom: 24}}>Quais tarefas já poderiam ser feitas <span style={{color: C.yellow}}>com tecnologia?</span></Title>
      <div style={{...up(kHead, 20), display: 'flex', fontFamily: FONT, fontWeight: 700, fontSize: 21, letterSpacing: 2, color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', padding: '0 20px 10px'}}>
        <div style={{flex: 1}}>Tarefa</div>
        <div style={{width: 250, textAlign: 'center'}}>Hoje → Possível</div>
      </div>
      <div style={{display: 'flex', flexDirection: 'column', gap: 10}}>
        {tasks.map((t, i) => {
          const k = p(now, 18.4 + i * 0.16, 0.4);
          const kf = p(now, 20.4 + i * 0.5, 0.35); // vira com "já poderiam estar sendo feitas… tecnologia"
          return (
            <div key={i} style={{...up(k, 24), display: 'flex', alignItems: 'center', background: 'rgba(255,255,255,0.05)', borderRadius: 14, padding: '17px 20px'}}>
              <div style={{flex: 1, fontFamily: FONT, fontWeight: 600, fontSize: 32, color: C.white}}>{t}</div>
              <div style={{width: 250, display: 'flex', justifyContent: 'center'}}>
                <div style={{position: 'relative', width: 220, height: 46, borderRadius: 999, background: kf > 0.5 ? C.yellow : 'rgba(255,255,255,0.12)', overflow: 'hidden'}}>
                  <div style={{position: 'absolute', top: 5, left: 5 + kf * 174, width: 36, height: 36, borderRadius: 36, background: kf > 0.5 ? C.graphite : C.white}} />
                  <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: kf > 0.5 ? 'flex-start' : 'flex-end', padding: '0 20px', fontFamily: FONT, fontWeight: 800, fontSize: 20, letterSpacing: 1, color: kf > 0.5 ? C.graphite : 'rgba(255,255,255,0.75)'}}>
                    {kf > 0.5 ? 'TECNOLOGIA' : 'MANUAL'}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </Stage>
  );
};

// ───────── H · Orçamento: nova linha "IA e automação" (fundo off-white)
export const Orcamento: React.FC<SceneProps> = ({now, start, h}) => {
  const rows = [
    {t: 'Pessoas', w: 0.86},
    {t: 'Estrutura', w: 0.5},
    {t: 'Marketing', w: 0.4},
    {t: 'Sistemas', w: 0.3},
  ];
  const kT = p(now, start, 0.4);
  const kNew = p(now, 24.32, 0.55); // "orçamento"
  return (
    <Stage h={h} style={{display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
      <div style={{...up(kT), display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 26}}>
        <Title size={66} color={C.graphite}>Orçamento da empresa</Title>
        <DoubleBar k={kT} w={60} />
      </div>
      <div style={{display: 'flex', flexDirection: 'column', gap: 16}}>
        {rows.map((r, i) => {
          const k = p(now, start + 0.1 + i * 0.1, 0.5);
          return (
            <div key={i} style={{...up(k, 20), display: 'flex', alignItems: 'center', gap: 22}}>
              <div style={{width: 240, fontFamily: FONT, fontWeight: 600, fontSize: 36, color: C.graphite}}>{r.t}</div>
              <div style={{flex: 1, height: 40, background: 'rgba(20,20,20,0.07)', borderRadius: 10}}>
                <div style={{height: '100%', width: `${r.w * k * 100}%`, background: C.graphite, borderRadius: 10, opacity: 0.85}} />
              </div>
            </div>
          );
        })}
        <div
          style={{
            ...up(kNew, 40), display: 'flex', alignItems: 'center', gap: 22, marginTop: 10, padding: '18px 18px', borderRadius: 18,
            background: C.graphite, boxShadow: '0 18px 40px rgba(20,20,20,0.25)',
          }}
        >
          <div style={{width: 222, fontFamily: FONT, fontWeight: 900, fontSize: 36, color: C.yellow, lineHeight: 1.05}}>IA e automação</div>
          <div style={{flex: 1, height: 34, background: 'rgba(255,255,255,0.1)', borderRadius: 10}}>
            <div style={{height: '100%', width: `${0.62 * p(now, 24.55, 0.8) * 100}%`, background: C.yellow, borderRadius: 10}} />
          </div>
          <div style={{...pop(p(now, 24.7, 0.35)), fontFamily: FONT, fontWeight: 800, fontSize: 18, letterSpacing: 1.5, background: C.yellow, color: C.graphite, borderRadius: 999, padding: '7px 12px'}}>NOVA LINHA</div>
        </div>
      </div>
      <Source dark style={{marginTop: 18}}>Representação ilustrativa, sem valores</Source>
    </Stage>
  );
};

// ───────── I · O investimento começa na mentalidade (pirâmide)
export const Mentalidade: React.FC<SceneProps> = ({now, start, h}) => {
  const kT = p(now, start, 0.4);
  const kInv = p(now, 25.98, 0.4);  // "investimento"
  const kMind = p(now, 27.2, 0.5);  // "mudança de mentalidade"
  const layers = [
    {t: 'Ferramentas', w: 480, k: p(now, start + 0.15, 0.4)},
    {t: 'Processos', w: 700, k: p(now, start + 0.3, 0.4)},
    {t: 'Mentalidade da equipe', w: 920, k: p(now, start + 0.45, 0.4), base: true},
  ];
  return (
    <Stage h={h} style={{display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'}}>
      <Title size={64} style={{...up(kT), textAlign: 'center', marginBottom: 34}}>
        Onde o <span style={{color: C.yellow}}>investimento</span> começa?
      </Title>
      <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, position: 'relative'}}>
        {layers.map((l, i) => {
          const on = l.base ? kMind : 0;
          const tried = !l.base ? kInv * (1 - kMind) : 0;
          return (
            <div
              key={i}
              style={{
                ...up(l.k, 30), width: l.w, padding: '24px 0', borderRadius: 16, textAlign: 'center', fontFamily: FONT, fontWeight: l.base ? 900 : 700,
                fontSize: l.base ? 50 : 38,
                background: on > 0 ? `rgba(242,183,5,${on})` : 'rgba(255,255,255,0.06)',
                color: on > 0.5 ? C.graphite : C.white,
                border: `3px solid ${on > 0 ? C.yellow : tried > 0 ? `rgba(255,255,255,${0.2 + tried * 0.4})` : 'rgba(255,255,255,0.14)'}`,
                opacity: l.k * (l.base ? 1 : 1 - 0.4 * kMind),
                transform: `${up(l.k, 30).transform} scale(${1 + (l.base ? on * 0.04 : 0)})`,
              }}
            >
              {l.t}
            </div>
          );
        })}
        <div style={{position: 'absolute', left: -10, bottom: -6, display: 'flex', alignItems: 'center', gap: 10, transform: `translateX(${-60 * (1 - kMind)}px)`, opacity: kMind}}>
          <Dot size={18} />
        </div>
      </div>
      <div style={{...up(p(now, 27.7, 0.4)), marginTop: 26, display: 'flex', alignItems: 'center', gap: 14}}>
        <Dot size={14} />
        <Body size={34} color={C.white} weight={700}>A mudança começa por aqui</Body>
      </div>
    </Stage>
  );
};

// ───────── J · Pessoa repetindo × tecnologia fazendo (comparação)
export const PessoaVsTec: React.FC<SceneProps> = ({now, start, h}) => {
  const kT = p(now, start, 0.4);
  const kL = p(now, 29.88, 0.45);   // "pessoa"
  const kR = p(now, 31.7, 0.45);    // "tecnologia"
  const loops = Math.max(0, Math.floor((now - 30.2) / 0.42));
  const spin = Math.max(0, now - 29.9) * 300;
  const steps = ['copiar', 'colar', 'conferir'];
  const activeStep = Math.max(0, Math.floor((now - 30.2) / 0.14)) % 3;
  const col: React.CSSProperties = {flex: 1, borderRadius: 24, padding: '30px 26px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18};
  return (
    <Stage h={h} style={{display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
      <Title size={60} style={{...up(kT), textAlign: 'center', marginBottom: 28}}>
        Tarefa <span style={{color: C.yellow}}>repetitiva</span>: quem deveria fazer?
      </Title>
      <div style={{display: 'flex', gap: 22, alignItems: 'stretch'}}>
        <div style={{...col, ...up(kL, 40), background: 'rgba(255,255,255,0.05)', border: '2px solid rgba(255,255,255,0.12)'}}>
          <Tag dark style={{border: '2px solid rgba(255,255,255,0.3)', color: C.white}}>Pessoa</Tag>
          <div style={{position: 'relative', width: 170, height: 170}}>
            <svg width={170} height={170} style={{position: 'absolute', transform: `rotate(${spin}deg)`}}>
              <circle cx={85} cy={85} r={70} stroke="rgba(255,255,255,0.25)" strokeWidth={8} fill="none" strokeDasharray="300 140" strokeLinecap="round" />
              <path d="M150 70 l8 22 l-22 -6 z" fill="rgba(255,255,255,0.6)" />
            </svg>
            <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 50, color: C.white}}>
              ×{loops}
            </div>
          </div>
          <div style={{display: 'flex', gap: 8}}>
            {steps.map((s, i) => (
              <div key={s} style={{fontFamily: FONT, fontWeight: 700, fontSize: 26, padding: '6px 14px', borderRadius: 999, background: i === activeStep && now > 30.2 ? 'rgba(255,255,255,0.22)' : 'rgba(255,255,255,0.06)', color: C.white}}>{s}</div>
            ))}
          </div>
          <Body size={28} style={{textAlign: 'center'}}>tempo da equipe preso na repetição</Body>
        </div>
        <div style={{...col, ...up(kR, 40), background: `rgba(242,183,5,${0.12 + 0.1 * kR})`, border: `2px solid ${C.yellow}`}}>
          <Tag>Tecnologia</Tag>
          <div style={{width: 170, height: 170, borderRadius: 170, background: C.yellow, display: 'flex', alignItems: 'center', justifyContent: 'center', ...pop(p(now, 32.0, 0.4))}}>
            <svg width={90} height={90} viewBox="0 0 90 90">
              <path d="M18 47 L38 66 L73 26" stroke={C.graphite} strokeWidth={12} fill="none" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={`${p(now, 32.15, 0.4)} 1`} />
            </svg>
          </div>
          <div style={{fontFamily: FONT, fontWeight: 800, fontSize: 32, color: C.white, textAlign: 'center'}}>executa no automático</div>
          <Body size={28} style={{textAlign: 'center'}}>equipe livre para o que exige gente</Body>
        </div>
      </div>
    </Stage>
  );
};

export {CurvePath};
