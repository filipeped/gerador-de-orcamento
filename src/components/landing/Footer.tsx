import { Link } from "react-router-dom";
import { Logo } from "@/components/Logo";
import { ArrowRight } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-neutral-900 text-white">
      {/* Final CTA */}
      <div className="bg-emerald-600 py-8">
        <div className="container mx-auto px-5 sm:px-6 text-center">
          <p className="text-lg md:text-xl font-semibold text-white mb-2">
            Empresas de paisagismo que usam proposta profissional fecham o dobro.
          </p>
          <p className="text-emerald-100 text-sm mb-4">
            Voce esta pronto pra virar a excecao?
          </p>
          <Link
            to="/checkout?plan=pro"
            className="inline-flex items-center gap-2 bg-white text-emerald-600 font-semibold px-6 py-3 rounded-full hover:bg-emerald-50 transition-colors"
          >
            Acessar o Jardinei Agora
            <ArrowRight size={18} />
          </Link>
        </div>
      </div>

      <div className="container mx-auto px-5 sm:px-6 py-10 md:py-12">
        {/* Top */}
        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-8 mb-8">
          {/* Brand */}
          <div className="max-w-xs">
            <Logo variant="white" size="md" className="mb-3" />
            <p className="text-neutral-400 text-sm">
              Propostas profissionais para paisagismo e floricultura.
            </p>
          </div>

          {/* Links Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-8">
            {/* Produto */}
            <div>
              <h4 className="font-semibold text-sm mb-3">Produto</h4>
              <ul className="space-y-2">
                <li><a href="#precos" className="text-neutral-400 hover:text-white text-sm transition-colors">Precos</a></li>
                <li><a href="#depoimentos" className="text-neutral-400 hover:text-white text-sm transition-colors">Depoimentos</a></li>
              </ul>
            </div>

            {/* Conta */}
            <div>
              <h4 className="font-semibold text-sm mb-3">Conta</h4>
              <ul className="space-y-2">
                <li><Link to="/login" className="text-neutral-400 hover:text-white text-sm transition-colors">Entrar</Link></li>
                <li><Link to="/cadastro" className="text-neutral-400 hover:text-white text-sm transition-colors">Criar conta</Link></li>
              </ul>
            </div>

            {/* Legal */}
            <div>
              <h4 className="font-semibold text-sm mb-3">Legal</h4>
              <ul className="space-y-2">
                <li><Link to="/termos" className="text-neutral-400 hover:text-white text-sm transition-colors">Termos</Link></li>
                <li><Link to="/privacidade" className="text-neutral-400 hover:text-white text-sm transition-colors">Privacidade</Link></li>
              </ul>
            </div>

            {/* Contato */}
            <div>
              <h4 className="font-semibold text-sm mb-3">Contato</h4>
              <ul className="space-y-2">
                <li>
                  <a
                    href="https://www.instagram.com/jaardinei"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-neutral-400 hover:text-white text-sm transition-colors"
                  >
                    @jaardinei
                  </a>
                </li>
                <li>
                  <a
                    href="https://wa.me/5551992185607"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-neutral-400 hover:text-white text-sm transition-colors"
                  >
                    WhatsApp
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom */}
        <div className="pt-6 border-t border-neutral-800">
          <p className="text-neutral-500 text-sm">
            © {new Date().getFullYear()} JARDINEI. Todos os direitos reservados.
          </p>
        </div>
      </div>
    </footer>
  );
}
