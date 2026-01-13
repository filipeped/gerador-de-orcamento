import { Link } from "react-router-dom";
import { Logo } from "@/components/Logo";
import { Instagram, Facebook, Youtube, MessageCircle } from "lucide-react";

export function Footer() {
  const links = {
    product: [
      { label: "Funcionalidades", href: "#funcionalidades" },
      { label: "Preços", href: "#precos" },
      { label: "Depoimentos", href: "#depoimentos" },
      { label: "Catálogo", href: "/catalogo" },
    ],
    platform: [
      { label: "Login", href: "/login" },
      { label: "Criar Conta", href: "/cadastro" },
      { label: "Dashboard", href: "/dashboard" },
    ],
    legal: [
      { label: "Termos de Uso", href: "/termos" },
      { label: "Política de Privacidade", href: "/privacidade" },
    ],
    social: [
      { label: "Instagram", href: "https://instagram.com/jardinei", icon: Instagram },
      { label: "Facebook", href: "https://facebook.com/jardinei", icon: Facebook },
      { label: "YouTube", href: "https://youtube.com/jardinei", icon: Youtube },
      { label: "WhatsApp", href: "https://wa.me/5511999999999", icon: MessageCircle },
    ],
  };

  return (
    <footer className="bg-foreground text-primary-foreground">
      <div className="container mx-auto px-4 py-16">
        {/* Top Section */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 pb-12 border-b border-primary-foreground/10">
          {/* Logo & Description */}
          <div className="col-span-2 md:col-span-1">
            <Logo variant="white" size="md" className="mb-4" />
            <p className="text-verde-200/80 text-sm leading-relaxed">
              A forma mais fácil de criar propostas profissionais e fechar mais orçamentos.
            </p>
          </div>

          {/* Product Links */}
          <div>
            <h4 className="font-semibold mb-4">Produto</h4>
            <ul className="space-y-3">
              {links.product.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    className="text-verde-200/80 hover:text-primary-foreground text-sm transition-colors"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Platform Links */}
          <div>
            <h4 className="font-semibold mb-4">Plataforma</h4>
            <ul className="space-y-3">
              {links.platform.map((link) => (
                <li key={link.label}>
                  <Link
                    to={link.href}
                    className="text-verde-200/80 hover:text-primary-foreground text-sm transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal Links */}
          <div>
            <h4 className="font-semibold mb-4">Legal</h4>
            <ul className="space-y-3">
              {links.legal.map((link) => (
                <li key={link.label}>
                  <Link
                    to={link.href}
                    className="text-verde-200/80 hover:text-primary-foreground text-sm transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom Section */}
        <div className="flex flex-col md:flex-row justify-between items-center gap-4 pt-8">
          {/* Copyright */}
          <p className="text-verde-200/60 text-sm">
            © {new Date().getFullYear()} JARDINEI. Feito com 💚 no Brasil.
          </p>

          {/* Social Links */}
          <div className="flex items-center gap-4">
            {links.social.map((social) => (
              <a
                key={social.label}
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 rounded-full bg-primary-foreground/10 flex items-center justify-center hover:bg-primary-foreground/20 transition-colors"
                aria-label={social.label}
              >
                <social.icon size={18} className="text-verde-200" />
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
