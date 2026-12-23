import html2canvas from 'html2canvas'

// Largura mínima da página na captura, para a imagem sair igual no celular
const MIN_CAPTURE_WIDTH = 1280

// Acima disto alguns navegadores devolvem uma imagem vazia: o Safari do iPhone para em 16 milhões
// de pixels. Uma tierlist longa sai com menos resolução em vez de não sair
const MAX_PIXELS = 16_000_000
const MAX_SIDE = 16_000

const IMAGE_TIMEOUT = 10_000

const getScale = ({ offsetWidth: width, offsetHeight: height }) =>
    Math.min(2, Math.sqrt(MAX_PIXELS / (width * height)), MAX_SIDE / Math.max(width, height))

/**
 * Endereços que carregam com permissão de leitura (CORS), os únicos que podem entrar na imagem
 */
export async function findLoadableImages(urls) {
    const load = (url) => new Promise(resolve => {
        const image = new Image()
        const finish = (isLoaded) => {
            clearTimeout(timeout)
            resolve(isLoaded ? url : null)
        }
        const timeout = setTimeout(() => finish(false), IMAGE_TIMEOUT)
        image.onload = () => finish(true)
        image.onerror = () => finish(false)
        image.crossOrigin = 'anonymous'
        image.src = url
    })
    const loaded = await Promise.all([...new Set(urls.filter(Boolean))].map(load))
    return new Set(loaded.filter(Boolean))
}

/**
 * Gera um PNG do elemento e baixa com o nome informado
 */
export async function downloadAsImage(element, filename) {
    // O html2canvas mede a linha do texto com uma <img> dentro de uma <div> no body. O Tailwind
    // deixa toda imagem como bloco, o que estraga a medida e desce os textos
    const style = document.createElement('style')
    style.textContent = 'body > div > img { display: inline !important; }'
    document.head.appendChild(style)

    try {
        const canvas = await html2canvas(element, {
            backgroundColor: null,
            scale: getScale(element),
            useCORS: true,
            logging: false,
            windowWidth: Math.max(window.innerWidth, MIN_CAPTURE_WIDTH),
            // O html2canvas copia a página inteira e espera todas as imagens dela: sem isto, uma capa
            // travada em outra parte da tela seguraria a exportação
            ignoreElements: (el) => document.body.contains(el) && !el.contains(element) && !element.contains(el)
        })
        const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'))
        if (!blob) throw new Error('O navegador não gerou a imagem')

        const link = document.createElement('a')
        link.download = filename
        link.href = URL.createObjectURL(blob)
        link.click()
        setTimeout(() => URL.revokeObjectURL(link.href), 60_000)
    } finally {
        style.remove()
    }
}
