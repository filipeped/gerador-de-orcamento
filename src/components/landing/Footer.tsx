import { Link } from "react-router-dom";
import { Logo } from "@/components/Logo";
import { Instagram, Mail, MessageCircle } from "lucide-react";

export function Footer() {
  const links = {
    product: [
      { label: "Funcionalidades", href: "#funcionalidades" },
      { label: "Preços", href: "#precos" },
      { label: "Depoimentos", href: "#depoimentos" },
    ],
    platform: [
      { label: "Login", href: "/login" },
      { label: "Criar Conta", href: "/cadastro" },
      { label: "Dashboard", href: "/dashboard" },
    ],
    legal: [
      { label: "Termos de Uso", href: "/termos" },
      { label: "Privacidade", href: "/privacidade" },
    ],
    social: [
      { label: "Instagram", href: "#", icon: Instagram },
      { label: "WhatsApp", href: "#", icon: MessageCircle },
      { label: "E-mail", href: "mailto:contato@jardinei.com.br", icon: Mail },
    ],
  };

  return (
    <footer className="bg-foreground text-primary-foreground">
      <div className="container mx-auto px-4 py-8 sm:py-10 md:py-16">
        {/* Top Section */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6 md:gap-8 pb-6 sm:pb-8 md:pb-12 border-b border-primary-foreground/10">
          {/* Logo & Description */}
          <div className="col-span-2 sm:col-span-4 md:col-span-1 mb-2 sm:mb-4 md:mb-0">
            <Logo variant="white" size="md" className="mb-2 sm:mb-3 md:mb-4" />
            <p className="text-verde-200/80 text-[10px] sm:text-xs md:text-sm leading-relaxed max-w-xs">
              A forma mais fácil de criar propostas profissionais e fechar mais orçamentos.
            </p>
          </div>

          {/* Product Links */}
          <div>
            <h4 className="font-semibold mb-2 sm:mb-3 md:mb-4 text-xs sm:text-sm md:text-base">Produto</h4>
            <ul className="space-y-1.5 sm:space-y-2 md:space-y-3">
              {links.product.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    className="text-verde-200/80 hover:text-primary-foreground text-[10px] sm:text-xs md:text-sm transition-colors"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Platform Links */}
          <div>
            <h4 className="font-semibold mb-2 sm:mb-3 md:mb-4 text-xs sm:text-sm md:text-base">Plataforma</h4>
            <ul className="space-y-1.5 sm:space-y-2 md:space-y-3">
              {links.platform.map((link) => (
                <li key={link.label}>
                  <Link
                    to={link.href}
                    className="text-verde-200/80 hover:text-primary-foreground text-[10px] sm:text-xs md:text-sm transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal Links */}
          <div>
            <h4 className="font-semibold mb-2 sm:mb-3 md:mb-4 text-xs sm:text-sm md:text-base">Legal</h4>
            <ul className="space-y-1.5 sm:space-y-2 md:space-y-3">
              {links.legal.map((link) => (
                <li key={link.label}>
                  <Link
                    to={link.href}
                    className="text-verde-200/80 hover:text-primary-foreground text-[10px] sm:text-xs md:text-sm transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom Section */}
        <div className="flex flex-col sm:flex-row justify-between items-center gap-3 sm:gap-4 pt-4 sm:pt-6 md:pt-8">
          {/* Copyright */}
          <p className="text-verde-200/60 text-[10px] sm:text-xs md:text-sm order-2 sm:order-1">
            © {new Date().getFullYear()} JARDINEI. Todos os direitos reservados.
          </p>

          {/* Social Links */}
          <div className="flex items-center gap-2 sm:gap-3 md:gap-4 order-1 sm:order-2">
            {links.social.map((social) => (
              <a
                key={social.label}
                href={social.href}
                className="w-8 h-8 sm:w-9 sm:h-9 md:w-10 md:h-10 rounded-full bg-primary-foreground/10 flex items-center justify-center hover:bg-primary-foreground/20 transition-colors"
                aria-label={social.label}
              >
                <social.icon className="text-verde-200 w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
