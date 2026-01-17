import { Link } from "react-router-dom";
import { ArrowRight, Check, Clock, Sparkles } from "lucide-react";

export function CTASection() {
  return (
    <section className="py-16 md:py-20 overflow-hidden">
      <div className="container mx-auto px-4">
        <div className="relative max-w-4xl mx-auto">
          {/* Card */}
          <div className="relative bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-2xl shadow-2xl shadow-emerald-500/20 p-8 md:p-12 text-center text-white overflow-hidden">
            {/* Background decoration */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl" />
            <div className="absolute bottom-0 left-0 w-64 h-64 bg-white/5 rounded-full blur-3xl" />

            {/* Content */}
            <div className="relative z-10">
              {/* Urgency badge */}
              <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full text-sm font-medium mb-6">
                <Sparkles size={16} className="text-amber-300" />
                <span>Oferta por tempo limitado: Primeiro mes gratis</span>
              </div>

              <h2 className="text-2xl md:text-3xl lg:text-4xl font-semibold tracking-tight mb-4">
                Pare de perder orcamentos
              </h2>

              <p className="text-emerald-100 text-lg mb-8 max-w-2xl mx-auto">
                Jardineiros que usam o JARDINEI fecham <strong className="text-white">67% mais orcamentos</strong>.
                Comece gratis e veja a diferenca.
              </p>

              <div className="flex flex-col sm:flex-row gap-3 justify-center mb-8">
                <Link
                  to="/cadastro"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-white text-emerald-600 font-medium rounded-full transition-colors hover:bg-emerald-50 shadow-lg"
                >
                  Criar Minha Conta Gratis
                  <ArrowRight size={18} />
                </Link>
              </div>

              {/* Trust Badges */}
              <div className="flex flex-wrap items-center justify-center gap-6 text-sm text-emerald-100">
                <span className="flex items-center gap-2">
                  <Check size={16} className="text-amber-300" />
                  Gratis para sempre
                </span>
                <span className="flex items-center gap-2">
                  <Check size={16} className="text-amber-300" />
                  Sem cartao
                </span>
                <span className="flex items-center gap-2">
                  <Clock size={16} className="text-amber-300" />
                  2 min setup
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
