// ═══════════════════════════════════════
//  CONFIG — Equipes, hierarquias e constantes
// ═══════════════════════════════════════

const DEFAULT_TEAMS = {
  redacao:    { name: 'Redação / Roteiro',       color: '#2f8f41', bg: 'rgba(47,143,65,.12)'  },
  video:      { name: 'Edição de Vídeo',         color: '#7c3aed', bg: 'rgba(124,58,237,.12)' },
  foto:       { name: 'Fotografia',              color: '#0891b2', bg: 'rgba(8,145,178,.12)'  },
  midia:      { name: 'Redes Sociais / Mídia',   color: '#d97706', bg: 'rgba(217,119,6,.12)'  },
  entrevista: { name: 'Entrevista / Reportagem', color: '#dc2626', bg: 'rgba(220,38,38,.12)'  },
};

// Cópia mutável (pode ser alterada pelas configurações de cor)
let TEAMS = JSON.parse(JSON.stringify(DEFAULT_TEAMS));

const HIER_META = {
  superadmin: { label: 'Superadmin',  cls: 'hb-sa'  },
  professor:  { label: 'Professor',   cls: 'hb-prof' },
  lider:      { label: 'Líder',        cls: 'hb-ld'  },
  membro:     { label: 'Membro',      cls: 'hb-mb'  },
};
