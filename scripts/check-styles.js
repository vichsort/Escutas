// Recusa cor ou medida escrita à mão em src/. Roda no começo do `npm run build`.
// As cores e medidas do sistema ficam em src/style.css; as classes, em tailwind.config.js.
import { readFileSync, readdirSync } from 'node:fs'
import { join, relative, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = fileURLToPath(new URL('..', import.meta.url))

// O único lugar em que as cores são escritas
const TOKENS_FILE = 'src/style.css'

// Medidas fora da escala, por arquivo, e o motivo de cada uma
const EXCEPTIONS = {
    // Imagens exportadas: o tamanho em pixels é o do PNG, e não muda com o tema nem com a tela
    'src/components/me/CalendarExportCard.vue': ['w-[540px]', 'h-[960px]', 'py-[120px]', 'w-[672px]'],
    'src/components/me/TierlistExport.vue': ['w-[1020px]', '-left-[9999px]'],
    'src/components/me/CalendarActions.vue': ['-left-[9999px]'],
    'src/components/review/ReviewExportCard.vue': [
        'min-w-[700px]', 'min-w-[220px]', 'max-w-[200px]', 'grid-cols-[32px_1fr_112px]', 'grid-cols-[32px_1fr_48px]'
    ],
    // Altura de uma capa mais as margens, igual na tela e na imagem
    'src/components/me/TierlistRow.vue': ['min-h-[88px]'],
    // Cinco linhas de texto dentro de uma capa de 80px na imagem
    'src/components/me/TierlistCover.vue': ['leading-[14px]']
}

const PALETTE = 'slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose'
const COLOR_PROPS = 'text|bg|border(?:-[trblxyse])?|ring|ring-offset|outline|from|via|to|fill|stroke|shadow|placeholder|divide|accent|caret|decoration'
// Trazem a própria opacidade (translucent no tailwind.config.js): com /10 a classe não faz nada
const TRANSLUCENT = 'soft|hover|chip|active|backdrop|primary-soft|danger-soft|danger-line|success-soft|success-line|warning-soft|info-soft|accent-soft'

// Começo de classe: depois de espaço, aspas, dois-pontos (hover:) ou ! (importante)
const START = '(?<=^|[\\s"\'`:!])-?'
const END = '(?![\\w-])'

const RULES = [
    {
        pattern: new RegExp(`${START}(?:${COLOR_PROPS})-(?:(?:${PALETTE})-\\d{2,3}|white|black)${END}(?:/\\d+)?`, 'g'),
        message: 'cor do Tailwind. Use uma do sistema, como bg-surface ou text-ink-muted'
    },
    {
        pattern: new RegExp(`${START}(?:${COLOR_PROPS})-(?:${TRANSLUCENT})/\\d+`, 'g'),
        message: 'esta cor já traz a opacidade dela e não aceita outra'
    },
    {
        pattern: /(?<![\w&/-])#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})(?![\w-])/gi,
        message: 'cor em hexadecimal. Crie uma variável em src/style.css'
    },
    {
        // rgb(var(--color-x)) é o jeito certo; os outros formatos também quebram o html2canvas
        pattern: /\b(?:rgba?|hsla?)\((?!\s*var\()|\b(?:color-mix|oklch|oklab|lab|lch|hwb)\(/g,
        message: 'cor escrita à mão. Crie uma variável em src/style.css, em rgb'
    },
    {
        pattern: new RegExp(`${START}(?:rounded(?:-(?:[trblse]|[tb][lr]|[se][se]))?(?:-(?:sm|md|lg|xl|2xl|3xl))?|shadow(?:-(?:sm|md|lg|xl|2xl|inner))?)(?=[\\s"'\`]|$)`, 'g'),
        message: 'canto ou sombra do Tailwind. Use rounded-tag, control, card ou field; shadow-card, raised ou overlay'
    },
    {
        // Proporções e limites da janela (fr, vh, %) não têm como sair da escala
        pattern: /(?<=^|[\s"'`:!])-?[a-z][a-z-]*-\[[^\]\s]+\]/g,
        accept: (match) => /\[(?:[\d.]+(?:vh|vw|dvh|%)|calc\(100d?v[hw][^\]]*|(?:repeat|minmax)\([^\]]*)\]$/.test(match),
        message: 'medida fora da escala. Use a do Tailwind ou crie uma variável em src/style.css'
    },
    {
        pattern: new RegExp(`${START}dark:(?!prose-invert)[\\w:!/[\\].-]+`, 'g'),
        message: 'o tema escuro já vem na variável. Mude o valor em .dark, no src/style.css'
    }
]

/** Apaga os comentários sem mudar a contagem de linhas */
const withoutComments = (source) => source
    .replace(/<!--[\s\S]*?-->|\/\*[\s\S]*?\*\//g, (comment) => comment.replace(/[^\n]/g, ' '))
    .replace(/(^|\s)\/\/.*$/gm, '$1')

const problems = []
const files = readdirSync(join(ROOT, 'src'), { recursive: true, withFileTypes: true })
    .filter(entry => entry.isFile() && /\.(vue|js|css)$/.test(entry.name))
    .map(entry => relative(ROOT, join(entry.parentPath, entry.name)).split(sep).join('/'))
    .concat('index.html')
    .sort()

const unusedExceptions = new Set(Object.entries(EXCEPTIONS).flatMap(([file, list]) => list.map(item => `${file} ${item}`)))

for (const file of files) {
    let source = withoutComments(readFileSync(join(ROOT, file), 'utf8'))
    // No style.css, só o que vem depois da definição das variáveis precisa seguir as regras
    if (file === TOKENS_FILE) source = source.replace(/^\s*--[\w-]+:.*$/gm, '')

    for (const { pattern, message, accept } of RULES) {
        for (const match of source.matchAll(pattern)) {
            const text = match[0]
            if (accept?.(text)) continue
            if (EXCEPTIONS[file]?.includes(text)) {
                unusedExceptions.delete(`${file} ${text}`)
                continue
            }
            problems.push({ file, line: source.slice(0, match.index).split('\n').length, text, message })
        }
    }
}

// Exceção que sobrou esconderia um problema futuro
for (const item of unusedExceptions) {
    problems.push({ file: 'scripts/check-styles.js', line: 1, text: item, message: 'exceção sem uso. Tire da lista' })
}

if (problems.length) {
    console.error(`Estilos fora do padrão: ${problems.length}\n`)
    for (const { file, line, text, message } of problems) console.error(`  ${file}:${line}  ${text}\n    ${message}`)
    process.exit(1)
}

console.log(`Estilos conferidos em ${files.length} arquivos.`)
