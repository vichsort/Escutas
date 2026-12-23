import html2canvas from 'html2canvas'

// Largura mínima da página na captura, para a imagem sair igual no celular
const MIN_CAPTURE_WIDTH = 1280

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
            scale: 2,
            useCORS: true,
            logging: false,
            windowWidth: Math.max(window.innerWidth, MIN_CAPTURE_WIDTH)
        })
        const link = document.createElement('a')
        link.download = filename
        link.href = canvas.toDataURL('image/png')
        link.click()
    } finally {
        style.remove()
    }
}
