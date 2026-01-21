import { Link } from "react-router-dom";
import { Home, ArrowLeft, Leaf, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/Logo";

const NotFound = () => {
  return (
    <div className="min-h-screen bg-gradient-to-b from-emerald-50 via-white to-white flex flex-col">
      {/* Header */}
      <header className="p-6">
        <Link to="/">
          <Logo size="md" />
        </Link>
      </header>

      {/* Content */}
      <main className="flex-1 flex items-center justify-center px-4 pb-16">
        <div className="text-center max-w-lg">
          {/* Ilustração */}
          <div className="relative mb-8">
            <div className="w-32 h-32 bg-emerald-100 rounded-full flex items-center justify-center mx-auto">
              <Search className="w-16 h-16 text-emerald-300" />
            </div>
            {/* Folhinhas decorativas */}
            <Leaf className="absolute top-0 right-1/4 w-8 h-8 text-emerald-400 rotate-45 animate-pulse" />
            <Leaf className="absolute bottom-4 left-1/4 w-6 h-6 text-emerald-300 -rotate-12" />
          </div>

          {/* Texto */}
          <h1 className="text-8xl font-bold text-emerald-500 mb-2">404</h1>
          <h2 className="text-2xl font-semibold text-neutral-800 mb-3">
            Eita! Essa página se perdeu no jardim
          </h2>
          <p className="text-neutral-500 mb-10 max-w-sm mx-auto">
            Não encontramos o que você procura. Que tal voltar para um lugar seguro?
          </p>

          {/* Botões */}
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Button
              variant="outline"
              size="lg"
              className="rounded-full border-neutral-200 hover:bg-neutral-50"
              asChild
            >
              <Link to="/" className="gap-2">
                <ArrowLeft size={18} />
                Voltar ao site
              </Link>
            </Button>
            <Button
              size="lg"
              className="rounded-full bg-emerald-500 hover:bg-emerald-600"
              asChild
            >
              <Link to="/dashboard" className="gap-2">
                <Home size={18} />
                Ir para o Dashboard
              </Link>
            </Button>
          </div>

          {/* Links úteis */}
          <div className="mt-12 pt-8 border-t border-neutral-100">
            <p className="text-sm text-neutral-400 mb-4">Ou acesse diretamente:</p>
            <div className="flex flex-wrap justify-center gap-4 text-sm">
              <Link to="/propostas" className="text-emerald-600 hover:text-emerald-700 hover:underline">
                Minhas Propostas
              </Link>
              <span className="text-neutral-200">•</span>
              <Link to="/clientes" className="text-emerald-600 hover:text-emerald-700 hover:underline">
                Clientes
              </Link>
              <span className="text-neutral-200">•</span>
              <Link to="/catalogo" className="text-emerald-600 hover:text-emerald-700 hover:underline">
                Catálogo
              </Link>
              <span className="text-neutral-200">•</span>
              <Link to="/configuracoes" className="text-emerald-600 hover:text-emerald-700 hover:underline">
                Configurações
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default NotFound;
