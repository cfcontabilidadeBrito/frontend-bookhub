import { Navbar } from "@/components/Navbar";
import { Hero } from "@/components/Hero";
import { Features } from "@/components/Features";
import { ApiStatus } from "@/components/ApiStatus";

// Landing page (Server Component).
// ApiStatus é um Client Component que chama a API direto do navegador (CORS!).
export default function Home() {
  return (
    <>
      <Navbar />
      <main>
        <Hero status={<ApiStatus />} />
        <Features />
      </main>
    </>
  );
}
