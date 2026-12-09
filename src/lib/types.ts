// Tipos que espelham as respostas do backend (backend/src/services/*.service.js)

export type Papel = "admin" | "leitor";

export interface Usuario {
  id: number;
  nome: string;
  email: string;
  criadoEm: string;
}

export interface Empresa {
  id: number;
  nome: string;
  cnpj: string;
  ativo: boolean;
  papel: Papel;
  vinculoAtivo: boolean;
}

// POST /auth/login -> usuário com 1 empresa (já entra direto)
interface LoginDireto {
  token: string;
  usuario: Usuario;
  empresa: Empresa;
  precisaEscolherEmpresa: false;
}

// POST /auth/login -> usuário com várias empresas (precisa escolher)
interface LoginComEscolha {
  token: string;
  usuario: Usuario;
  empresas: Empresa[];
  precisaEscolherEmpresa: true;
}

export type LoginResponse = LoginDireto | LoginComEscolha;

// POST /auth/empresa
export interface EscolherEmpresaResponse {
  token: string;
  empresa: Empresa;
}

// GET /auth/me
export interface MeResponse extends Usuario {
  empresaAtual: Empresa | null;
  empresas: Empresa[];
}

// ---------------------------------------------------------------------------
// Entidades do acervo (backend/src/services/livros|categorias|emprestimos)
// Campos marcados como opcionais ainda NÃO existem no backend: a interface
// já está preparada e mostra "—" enquanto a API não os enviar.
// ---------------------------------------------------------------------------

export interface Categoria {
  id: number;
  nome: string;
}

export interface Livro {
  id: number;
  titulo: string;
  autor: string;
  idExterno: string | null;
  categoriaId: number | null;
  categoria: string | null;
  estoque: number; // exemplares disponíveis
  isbn?: string | null; // ainda não existe no backend
  capaUrl?: string | null; // ainda não existe no backend
}

// "pendente" ainda não existe no backend (hoje: ativo | devolvido | atrasado)
export type StatusEmprestimo = "ativo" | "devolvido" | "atrasado" | "pendente";

export interface Emprestimo {
  id: number;
  usuarioId: number;
  usuario: string;
  obraId: number;
  livro: string;
  status: StatusEmprestimo;
  emprestadoEm: string;
  devolvidoEm: string | null;
  devolucaoPrevista?: string | null; // ainda não existe no backend
}

// GET /usuarios (usuários da empresa atual — somente admin)
export interface UsuarioEmpresa {
  id: number;
  nome: string;
  email: string;
  papel: Papel;
  ativo: boolean;
  vinculadoEm: string;
}
