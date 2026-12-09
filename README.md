# BookHub — Frontend

Frontend em [Next.js](https://nextjs.org) do BookHub, um sistema de gestão de biblioteca (livros, categorias, empréstimos, usuários e histórico).

## Contexto didático

Este frontend compõe a **aula de integração entre backend e frontend**. Ele apresenta os conceitos fundamentais dessa integração, que dão continuidade aos conceitos já vistos no projeto **DevHub**.

O frontend consome a API Express do BookHub (backend) e demonstra, na prática:

- **Server Components e Client Components:** quando cada um é usado e como acessam a API.
- **Server Actions:** envio de formulários (ex.: login) direto para o servidor.
- **Autenticação e sessão:** login contra a API e sessão mantida em cookie.
- **Proxy (`src/proxy.ts`):** proteção de rotas antes da renderização.
- **Variáveis de ambiente:** diferença entre `API_URL` (servidor) e `NEXT_PUBLIC_API_URL` (navegador).
- **CORS:** por que a chamada servidor → API não passa por CORS e a navegador → API passa (página `/cors`).
- **Camada de acesso à API:** `src/lib/api.ts`, `auth.ts`, `session.ts` e `data.ts`.

## Pré-requisitos

- Node.js 20 ou superior
- Backend do BookHub em execução (por padrão em `http://localhost:3000`)

## Como executar

1. Instale as dependências:

   ```bash
   npm install
   ```

2. Crie o arquivo de ambiente a partir do exemplo:

   ```bash
   cp .env.example .env.local
   ```

3. Ajuste as variáveis em `.env.local`, se necessário:

   | Variável              | Uso                                                                 |
   | --------------------- | ------------------------------------------------------------------- |
   | `API_URL`             | URL da API usada pelo servidor do Next (sem CORS).                  |
   | `NEXT_PUBLIC_API_URL` | URL da API usada pelo navegador. Exige liberar a origem no `CORS_ORIGINS` do backend. |

4. Inicie o servidor de desenvolvimento:

   ```bash
   npm run dev
   ```

   O frontend fica disponível em [http://localhost:3001](http://localhost:3001).

## Scripts

| Comando         | Descrição                                  |
| --------------- | ------------------------------------------ |
| `npm run dev`   | Servidor de desenvolvimento na porta 3001. |
| `npm run build` | Build de produção.                         |
| `npm start`     | Executa o build de produção na porta 3001. |
| `npm run lint`  | Executa o ESLint.                          |

## Estrutura

```
src/
├── app/
│   ├── login/        # Login (Server Action)
│   ├── dashboard/    # Área autenticada: livros, empréstimos, usuários etc.
│   └── cors/         # Demonstração de CORS
├── components/
│   ├── ui/           # Componentes base (Button, Modal, Table...)
│   ├── shell/        # Header, sidebar e tema
│   └── library/      # Componentes do domínio da biblioteca
├── lib/              # API, sessão, autenticação e tipos
└── proxy.ts          # Proteção de rotas
```

## Privacidade

O arquivo `.env.local` está no `.gitignore` e não deve ser versionado. Somente o `.env.example` (sem valores sensíveis) vai para o repositório.
