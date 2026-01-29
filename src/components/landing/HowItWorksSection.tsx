import { memo, useState, useEffect, useRef } from "react";
import { ArrowRight, Sparkles, X, Check } from "lucide-react";

export const HowItWorksSection = memo(function HowItWorksSection() {
  const [isVisible, setIsVisible] = useState(false);
  const [showTransform, setShowTransform] = useState(false);
  const sectionRef = useRef<HTMLDivElement>(null);

  // Detectar quando a seção entra na tela
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !isVisible) {
          setIsVisible(true);
          // Iniciar transformação após 1s
          setTimeout(() => setShowTransform(true), 1000);
        }
      },
      { threshold: 0.3 }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => observer.disconnect();
  }, [isVisible]);

  return (
    <section id="como-funciona" ref={sectionRef} className="py-12 md:py-16 bg-white overflow-hidden">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-8">
          <p className="text-xs font-medium text-red-500 uppercase tracking-wider mb-2">
            O problema
          </p>
          <h2 className="text-2xl md:text-3xl font-semibold text-neutral-900">
            De <span className="text-red-400">amador</span> para{" "}
            <span className="text-emerald-600">profissional</span>
          </h2>
        </div>

        {/* Transformação animada */}
        <div className="max-w-4xl mx-auto">
          <div className="relative flex flex-col md:flex-row items-center justify-center gap-4 md:gap-8">

            {/* ANTES - Mensagem bagunçada */}
            <div
              className={`w-full max-w-[280px] transition-all duration-700 ${
                isVisible ? "opacity-100 translate-x-0" : "opacity-0 -translate-x-10"
              } ${showTransform ? "md:scale-90 opacity-60" : ""}`}
            >
              <div className="bg-[#DCF8C6] rounded-2xl rounded-bl-sm p-3 shadow-lg">
                <p className="text-[13px] text-neutral-800 leading-relaxed">
                  oi tudo bem? entao ficou assim:<br/>
                  - grama 50m = 750<br/>
                  - mao de obra = 400<br/>
                  - plantas = umas 6 muda de palmeira 180 cada<br/>
                  - terra e adubo = 200<br/>
                  total uns 2400 + ou -<br/>
                  <span className="text-neutral-500">me avisa se fecha 👍</span>
                </p>
                <p className="text-[10px] text-neutral-500 text-right mt-1">14:32</p>
              </div>
              <p className="text-xs text-neutral-400 text-center mt-3">Mensagem comum</p>
            </div>

            {/* Seta animada */}
            <div
              className={`flex-shrink-0 transition-all duration-500 ${
                isVisible ? "opacity-100 scale-100" : "opacity-0 scale-50"
              }`}
              style={{ transitionDelay: "0.3s" }}
            >
              <ArrowRight className={`w-8 h-8 rotate-90 md:rotate-0 transition-colors duration-500 ${
                showTransform ? "text-emerald-500" : "text-neutral-300"
              }`} />
            </div>

            {/* DEPOIS - Proposta profissional */}
            <div
              className={`w-full max-w-[280px] transition-all duration-700 ${
                showTransform
                  ? "opacity-100 translate-x-0 scale-100"
                  : "opacity-40 translate-x-10 md:scale-95"
              }`}
            >
              <div className={`bg-white rounded-2xl border-2 shadow-xl overflow-hidden transition-all duration-500 ${
                showTransform ? "border-emerald-500 shadow-emerald-500/20" : "border-neutral-200"
              }`}>
                {/* Header da proposta */}
                <div className="bg-emerald-500 p-3 flex items-center gap-2">
                  <img
                    src="https://www.encontraresende.com.br/wp-content/uploads/2016/10/Logo%20-%20Whatsapp%20e%20facebook-1476053595.png"
                    alt="Jardino"
                    className="w-8 h-8 rounded-lg object-cover bg-white"
                  />
                  <div>
                    <p className="text-white text-sm font-semibold">Jardino Paisagismo</p>
                    <p className="text-emerald-100 text-[10px]">Proposta #0042</p>
                  </div>
                </div>

                {/* Conteúdo */}
                <div className="p-3 space-y-2">
                  {/* Item com foto */}
                  <div className="flex items-center gap-2 py-1.5 border-b border-neutral-100">
                    <img
                      src="https://static.wixstatic.com/media/87deb3_bc1924ec21d841c680da29b35405509a~mv2.jpg/v1/fit/w_500,h_500,q_90/file.jpg"
                      alt="Grama"
                      className="w-8 h-8 rounded-lg object-cover"
                    />
                    <div className="flex-1">
                      <p className="text-xs font-medium text-neutral-800">Grama Esmeralda 50m²</p>
                    </div>
                    <p className="text-xs font-bold text-neutral-900">R$ 750</p>
                  </div>
                  <div className="flex items-center gap-2 py-1.5 border-b border-neutral-100">
                    <img
                      src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRkOTUN8sF6NBvTvkJ0E8wzNxC0MUt3Ng2xNQ&s"
                      alt="Palmeira"
                      className="w-8 h-8 rounded-lg object-cover"
                    />
                    <div className="flex-1">
                      <p className="text-xs font-medium text-neutral-800">Palmeira Phoenix 6un</p>
                    </div>
                    <p className="text-xs font-bold text-neutral-900">R$ 1.080</p>
                  </div>

                  {/* Total */}
                  <div className="bg-emerald-50 rounded-lg p-2 flex items-center justify-between">
                    <span className="text-xs text-neutral-600">Total</span>
                    <span className="text-base font-bold text-emerald-600">R$ 2.430</span>
                  </div>

                  {/* Botão */}
                  <button className="w-full py-2 bg-emerald-500 text-white text-xs font-semibold rounded-lg">
                    Aceitar Proposta
                  </button>
                </div>
              </div>
              <div className="flex items-center justify-center gap-1.5 mt-3">
                <div className="w-4 h-4 bg-emerald-100 rounded-full flex items-center justify-center">
                  <Check className="w-2.5 h-2.5 text-emerald-600" />
                </div>
                <p className="text-xs text-emerald-600 font-medium">Proposta profissional</p>
              </div>
            </div>
          </div>

          {/* Texto de impacto */}
          <div
            className={`text-center mt-8 transition-all duration-500 ${
              showTransform ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
            }`}
            style={{ transitionDelay: "0.5s" }}
          >
            <p className="text-neutral-500 text-sm">
              Em <span className="font-semibold text-emerald-600">1 minuto</span> voce transforma qualquer orcamento
            </p>
          </div>
        </div>
      </div>
    </section>
  );
});
