import type { Metadata } from "next";
import { Inter, Lora } from "next/font/google";
import { ToastProvider } from "@/components/ui/Toast";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const lora = Lora({ variable: "--font-lora", subsets: ["latin"], style: ["normal", "italic"] });

export const metadata: Metadata = {
  title: "BookHub",
  description: "Gestão de acervo e empréstimos de livros",
};

// Roda ANTES da pintura da página: aplica tema e sidebar salvos no localStorage,
// evitando o "flash" do tema errado. Sem preferência salva = dark.
const preferenciasScript = `
try {
  var d = document.documentElement;
  var t = localStorage.getItem("bookhub-theme");
  if (t === "light" || t === "dark") d.dataset.theme = t;
  if (localStorage.getItem("bookhub-sidebar") === "collapsed") d.dataset.sidebar = "collapsed";
} catch (e) {}
`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="pt-BR"
      data-theme="dark"
      className={`${inter.variable} ${lora.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: preferenciasScript }} />
      </head>
      {/* suppressHydrationWarning: extensões do navegador costumam injetar classes no <body> */}
      <body suppressHydrationWarning>
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
