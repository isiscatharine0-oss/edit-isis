import React from 'react';
import { C } from '../theme';

/** Ícones de traço (24×24), desenhados para o vídeo. */
type IP = { s: number; cor?: string; sw?: number; rot?: number };
const Ico: React.FC<IP & { children: React.ReactNode }> = ({ s, cor = C.white, sw = 2, children }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={cor} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round">
    {children}
  </svg>
);

/** Relógio com ponteiros animáveis (rot em graus para o ponteiro dos minutos). */
export const IcoRelogio: React.FC<IP> = ({ rot = 0, ...p }) => (
  <Ico {...p}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 12V7.5" transform={`rotate(${rot / 12} 12 12)`} />
    <path d="M12 12V5.2" transform={`rotate(${rot} 12 12)`} />
  </Ico>
);
export const IcoTalheres: React.FC<IP> = (p) => (
  <Ico {...p}>
    <path d="M7 3v8M4.5 3v5a2.5 2.5 0 0 0 5 0V3M7 11v10" />
    <path d="M17 21V3c-2 1.2-3 3.6-3 6.5V13h3" />
  </Ico>
);
export const IcoSaida: React.FC<IP> = (p) => (
  <Ico {...p}>
    <path d="M14 4H6a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h8" />
    <path d="M11 12h10M17.5 8.5 21 12l-3.5 3.5" />
  </Ico>
);
export const IcoRetorno: React.FC<IP> = (p) => (
  <Ico {...p}>
    <path d="M10 4h8a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-8" />
    <path d="M3 12h10M9.5 8.5 13 12l-3.5 3.5" />
  </Ico>
);
export const IcoCalendario: React.FC<IP> = (p) => (
  <Ico {...p}>
    <rect x="3" y="5" width="18" height="16" rx="2.5" />
    <path d="M3 10h18M8 3v4M16 3v4" />
  </Ico>
);
export const IcoCheck: React.FC<IP> = (p) => (
  <Ico {...p}>
    <path d="M5 12.5l4.2 4.2L19 7" />
  </Ico>
);
export const IcoLua: React.FC<IP> = (p) => (
  <Ico {...p}>
    <path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z" />
  </Ico>
);
export const IcoSol: React.FC<IP> = (p) => (
  <Ico {...p}>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
  </Ico>
);
export const IcoFamilia: React.FC<IP> = (p) => (
  <Ico {...p}>
    <circle cx="8" cy="7" r="2.6" />
    <circle cx="16" cy="7" r="2.6" />
    <circle cx="12" cy="13.5" r="2" />
    <path d="M3.5 20c0-3.4 2-5.6 4.5-5.6M20.5 20c0-3.4-2-5.6-4.5-5.6M8.5 21c0-2.4 1.5-4 3.5-4s3.5 1.6 3.5 4" />
  </Ico>
);
export const IcoCoracao: React.FC<IP> = (p) => (
  <Ico {...p}>
    <path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.2 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z" />
    <path d="M7.5 12h2.5l1.2-2 1.8 4 1.2-2h2.3" />
  </Ico>
);
export const IcoAtencao: React.FC<IP> = (p) => (
  <Ico {...p}>
    <path d="M12 3 2.5 20h19z" />
    <path d="M12 10v4.5M12 17.5v.01" />
  </Ico>
);
export const IcoVendas: React.FC<IP> = (p) => (
  <Ico {...p}>
    <path d="M3 17l5-5 4 4 8-8" />
    <path d="M15 8h5v5" />
  </Ico>
);
export const IcoAdmin: React.FC<IP> = (p) => (
  <Ico {...p}>
    <rect x="3" y="7" width="18" height="13" rx="2" />
    <path d="M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M3 12h18" />
  </Ico>
);
export const IcoFinanceiro: React.FC<IP> = (p) => (
  <Ico {...p}>
    <ellipse cx="12" cy="6" rx="7" ry="2.8" />
    <path d="M5 6v6c0 1.5 3.1 2.8 7 2.8s7-1.3 7-2.8V6M5 12v6c0 1.5 3.1 2.8 7 2.8s7-1.3 7-2.8v-6" />
  </Ico>
);
export const IcoMoto: React.FC<IP> = (p) => (
  <Ico {...p}>
    <circle cx="5.5" cy="16.5" r="3.5" />
    <circle cx="18.5" cy="16.5" r="3.5" />
    <path d="M5.5 16.5 9 10h5l2.5 6.5M14 10l-1-3h3M9 10l3 6.5h4.5" />
  </Ico>
);
export const IcoLimpeza: React.FC<IP> = (p) => (
  <Ico {...p}>
    <path d="M14 3l-4 8M7 11h8l2 10H5z" />
    <path d="M9 15v4M13 15v4M19 4l.7 1.6L21 6.3l-1.3.7L19 8.6l-.7-1.6L17 6.3l1.3-.7z" />
  </Ico>
);

export const ICONE_SETOR: Record<string, React.FC<IP>> = {
  VENDAS: IcoVendas,
  ADMINISTRATIVO: IcoAdmin,
  FINANCEIRO: IcoFinanceiro,
  'SUPERVISÃO DAS MOTOS': IcoMoto,
  'SERVIÇOS GERAIS': IcoLimpeza,
};
