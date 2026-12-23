export const LEGACY_OPTIONS = [
    { label: '👑👑👑', value: 10.0, risk: false },
    { label: '👑👑', value: 9.9, risk: false },
    { label: '👑', value: 9.5, risk: false },
    { label: '#', value: 9.0, risk: false },
    { label: '##', value: 8.5, risk: false },
    { label: '###', value: 7.5, risk: false },
    { label: 'good', value: 6.5, risk: false },
    { label: 'mid', value: 6.0, risk: false },
    { label: 'bad', value: 4.5, risk: false },
    { label: '~~bad~~', value: 3.0, risk: true },
    { label: '~~bad~~ 💀', value: 0.0, risk: true },
];

// Usadas quando as preferências da conta não carregam
export const DEFAULT_NUMERIC_SCORE = 5
export const DEFAULT_LEGACY_SCORE = 6.5 // good

// As cores ficam em style.css. Vão por style, e não por classe, porque a letra é dinâmica
const tierColors = (tier) => ({ bg: `rgb(var(--color-tier-${tier}))`, text: `rgb(var(--color-on-tier-${tier}))` })

export const TIER_CONFIG = {
    S: tierColors('s'),
    A: tierColors('a'),
    B: tierColors('b'),
    C: tierColors('c'),
    D: tierColors('d'),
    E: tierColors('e'),
}
