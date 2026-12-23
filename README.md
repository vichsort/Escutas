# Escutas

Front do Escutas, um app para avaliar álbuns faixa a faixa, acompanhar a própria biblioteca e escrever posts sobre música. Feito com Vue 3, Vite, Pinia, Tailwind CSS e Tiptap.

Os dados vêm da API do Escutas (Flask), que fica em outro repositório; sem ela no ar, as telas abrem, mas nada carrega.

## Requisitos

- Node.js 20.19+ ou 22.12+
- A API do Escutas rodando, com um app do Spotify configurado (veja o README dela)

## Variáveis de ambiente

Copie `.env.example` para `.env`. As duas são opcionais:

| Variável | Para que serve | Padrão |
|---|---|---|
| `VITE_API_URL` | Endereço da API, com o `/api` no fim | `http://localhost:5000/api` |
| `VITE_REDIRECT_URL` | Para onde o Spotify volta depois do login; precisa estar cadastrada no app do Spotify | `http://127.0.0.1:5173/auth/callback` |

## Rodar

```bash
npm install
npm run dev
```

O app abre em `http://127.0.0.1:5173`.

## Build

```bash
npm run build     # gera a pasta dist/
npm run preview   # serve o build localmente
```

As variáveis `VITE_*` entram no build: para mudá-las, gere outro.

## Ligação com a API

- As chamadas passam por `src/services/api_service.js`, que envia o token do login em `Authorization: Bearer`.
- O login é pelo Spotify: a API devolve a URL de autorização, e a volta cai em `/auth/callback`.

## TODOS
- Skeletons melhores e pra mais coisas
