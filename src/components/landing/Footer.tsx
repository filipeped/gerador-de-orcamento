import { Link } from "react-router-dom";
import { Logo } from "@/components/Logo";

export function Footer() {
  const links = {
    product: [
      { label: "Funcionalidades", href: "#funcionalidades" },
      { label: "Precos", href: "#precos" },
      { label: "Depoimentos", href: "#depoimentos" },
    ],
    platform: [
      { label: "Login", href: "/login" },
      { label: "Criar Conta", href: "/cadastro" },
      { label: "Propostas", href: "/propostas" },
    ],
    legal: [
      { label: "Termos de Uso", href: "/termos" },
      { label: "Privacidade", href: "/privacidade" },
    ],
  };

  return (
    <footer className="bg-neutral-900 text-white overflow-hidden">
      <div className="container mx-auto px-4 py-12 md:py-16">
        {/* Top Section */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-8 pb-10 border-b border-neutral-800">
          {/* Logo & Description */}
          <div className="col-span-2 sm:col-span-4 md:col-span-1 mb-4 md:mb-0">
            <Logo variant="white" size="md" className="mb-4" />
            <p className="text-neutral-400 text-sm leading-relaxed max-w-xs">
              A forma mais facil de criar propostas profissionais e fechar mais orcamentos.
            </p>
          </div>

          {/* Product Links */}
          <div>
            <h4 className="font-medium mb-4 text-sm">Produto</h4>
            <ul className="space-y-3">
              {links.product.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    className="text-neutral-400 hover:text-white text-sm transition-colors"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Platform Links */}
          <div>
            <h4 className="font-medium mb-4 text-sm">Plataforma</h4>
            <ul className="space-y-3">
              {links.platform.map((link) => (
                <li key={link.label}>
                  <Link
                    to={link.href}
                    className="text-neutral-400 hover:text-white text-sm transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal Links */}
          <div>
            <h4 className="font-medium mb-4 text-sm">Legal</h4>
            <ul className="space-y-3">
              {links.legal.map((link) => (
                <li key={link.label}>
                  <Link
                    to={link.href}
                    className="text-neutral-400 hover:text-white text-sm transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom Section */}
        <div className="flex flex-col sm:flex-row justify-between items-center gap-4 pt-8">
          {/* Copyright */}
          <p className="text-neutral-500 text-sm">
            © {new Date().getFullYear()} JARDINEI. Todos os direitos reservados.
          </p>
        </div>
      </div>
    </footer>
  );
}
