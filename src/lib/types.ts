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
// Campos opcionais podem vir null/ausentes: a interface mostra "—" nesse caso.
// ---------------------------------------------------------------------------

export interface Categoria {
  id: number;
  nome: string;
}

export interface Livro {
  id: number;
  titulo: string;
  autor: string | null;
  idExterno: string | null; // id na API externa (Open Library: "OL1003040W")
  isbn?: string | null;
  capaUrl?: string | null; // URL da imagem da capa
  sinopse?: string | null;
  anoPublicacao?: number | null;
  editora?: string | null;
  paginas?: number | null;
  categoriaId: number | null; // categoria PRINCIPAL
  categoria: string | null; // nome da categoria principal
  categorias?: Categoria[]; // TODAS as categorias (N:N), principal primeiro
  estoque: number; // exemplares disponíveis
}

// Todas as categorias de um livro (usa a principal se a API não mandar a lista)
export function categoriasDoLivro(livro: Livro): Categoria[] {
  if (livro.categorias && livro.categorias.length > 0) return livro.categorias;
  return livro.categoriaId && livro.categoria ? [{ id: livro.categoriaId, nome: livro.categoria }] : [];
}

// GET /livros/externo/:isbn (pré-visualização, não grava)
export interface LivroExterno {
  fonte: string;
  idExterno: string | null;
  titulo: string;
  autor: string | null;
  isbn: string;
  capaUrl: string | null;
  sinopse: string | null;
  anoPublicacao: number | null;
  editora: string | null;
  paginas: number | null;
}

// "pendente" ainda não existe no backend (hoje: ativo | devolvido | atrasado)
export type StatusEmprestimo = "ativo" | "devolvido" | "atrasado" | "pendente";

export interface Emprestimo {
  id: number;
  usuarioId: number;
  usuario: string;
  obraId: number;
  livro: string;
  capaUrl?: string | null; // capa do livro emprestado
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
