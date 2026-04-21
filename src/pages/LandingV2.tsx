import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Check,
  ChevronDown,
  X,
  Search,
  Bell,
  Leaf,
  FileText,
  Sparkles,
  TrendingUp,
  Star,
  Send,
  ShieldCheck,
} from "lucide-react";
import { Logo } from "@/components/Logo";
import { useAuth } from "@/contexts/AuthContext";
import { trackPageView, trackViewContent } from "@/services/metaPixel";

const CTA_URL = "/checkout?plan=pro";

export default function LandingV2() {
  const { isAuthenticated, isLoading } = useAuth();
  const navigate = useNavigate();
  const hasTracked = useRef(false);

  useEffect(() => {
    if (!hasTracked.current) {
      hasTracked.current = true;
      trackPageView();
      const t = setTimeout(() => trackViewContent(), 2000);
      return () => clearTimeout(t);
    }
  }, []);

  useEffect(() => {
    if (!isLoading && isAuthenticated) navigate("/propostas");
  }, [isAuthenticated, isLoading, navigate]);

  return (
    <div className="min-h-screen w-full bg-white text-neutral-950 overflow-x-hidden antialiased selection:bg-emerald-500 selection:text-white">
      <Nav />
      <main>
        <Hero />
        <TrustBar />
        <PainMath />
        <Transformation />
        <ForWho />
        <Plan />
        <ProductPreview />
        <Proof />
        <Offer />
        <FAQ />
        <FinalCTA />
      </main>
      <Footer />
      <StickyMobileCTA />
    </div>
  );
}

// =============================================================================
// STICKY MOBILE CTA — fixed bottom bar on mobile after scroll
// =============================================================================
function StickyMobileCTA() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 600);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div
      className={`md:hidden fixed bottom-0 inset-x-0 z-40 px-4 pb-4 pt-3 bg-white/95 backdrop-blur-xl border-t border-neutral-200 transition-all duration-300 ${
        visible ? "translate-y-0 opacity-100" : "translate-y-full opacity-0 pointer-events-none"
      }`}
      style={{ paddingBottom: "max(1rem, env(safe-area-inset-bottom))" }}
    >
      <Link
        to={CTA_URL}
        className="flex items-center justify-between gap-2 w-full pl-5 pr-2 py-2.5 bg-neutral-950 hover:bg-neutral-800 text-white font-bold rounded-full shadow-md transition-all"
      >
        <span className="flex flex-col items-start leading-tight">
          <span className="text-sm">Começar agora</span>
          <span className="text-[10px] font-normal opacity-80">R$97/mês · 7 dias de garantia</span>
        </span>
        <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center flex-shrink-0">
          <ArrowRight size={16} strokeWidth={2.5} />
        </div>
      </Link>
    </div>
  );
}

// =============================================================================
// NAV — ultra minimal, only logo + 1 CTA
// =============================================================================
function Nav() {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-500 ${
        scrolled
          ? "bg-white/70 backdrop-blur-xl border-b border-neutral-200/60 py-2"
          : "bg-transparent py-3"
      }`}
    >
      <div className="max-w-6xl mx-auto px-5 sm:px-6 flex items-center justify-between">
        <Link to="/v2" aria-label="Jardinei">
          <Logo />
        </Link>
        <div className="flex items-center gap-2">
          <Link
            to="/login"
            className="hidden sm:inline-flex px-3 py-1.5 text-sm font-medium text-neutral-600 hover:text-neutral-900 transition-colors"
          >
            Entrar
          </Link>
          <Link
            to={CTA_URL}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-neutral-950 hover:bg-neutral-800 rounded-full transition-all"
          >
            Começar agora
            <ArrowRight size={14} strokeWidth={2.5} />
          </Link>
        </div>
      </div>
    </header>
  );
}

// =============================================================================
// HERO — dramatic, editorial, personality
// =============================================================================
function Hero() {
  return (
    <section className="relative pt-24 md:pt-28 pb-10 md:pb-14 overflow-hidden">
      {/* Backdrop: soft green glow */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_50%_40%_at_50%_30%,rgba(16,185,129,0.08),transparent)] pointer-events-none" />

      <div className="relative max-w-4xl mx-auto px-5 sm:px-6">
        {/* Context pill */}
        <div className="flex justify-center mb-6">
          <div className="inline-flex items-center gap-2 bg-white border border-neutral-200 rounded-full px-3 py-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            <span className="text-[11px] text-neutral-700 font-medium">
              Para paisagistas, jardineiros e floriculturas
            </span>
          </div>
        </div>

        {/* Main headline */}
        <h1 className="text-center font-semibold tracking-[-0.04em] leading-[1.05] text-neutral-950 mb-5 text-4xl sm:text-5xl md:text-6xl lg:text-7xl max-w-4xl mx-auto">
          Envie uma proposta profissional de paisagismo em <span className="text-emerald-600">menos de 3 minutos</span>.
        </h1>

        {/* Sub */}
        <p className="text-center text-sm md:text-lg text-neutral-600 max-w-2xl mx-auto leading-relaxed mb-8">
          Escolhe as plantas do catálogo com <strong className="text-neutral-900 font-semibold">mais de 800 espécies</strong>, coloca o preço e manda o <strong className="text-neutral-900 font-semibold">link ou o PDF</strong> pelo WhatsApp. O cliente abre no celular e vê tudo organizado.
        </p>

        {/* Vídeo VSL (VTurb) */}
        <div className="relative max-w-md mx-auto mb-8">
          <VTurbPlayer />
        </div>

        {/* CTA cluster — abaixo do vídeo */}
        <div className="flex flex-col items-center gap-3 mb-10">
          <Link
            to={CTA_URL}
            className="inline-flex items-center gap-2 px-6 py-3 bg-neutral-950 hover:bg-neutral-800 text-white font-semibold rounded-full transition-all text-base"
          >
            <span>Começar agora</span>
            <ArrowRight size={16} strokeWidth={2.5} />
          </Link>

          <div className="flex items-center gap-2 text-xs text-neutral-500">
            <div className="flex items-center gap-1">
              <Check size={12} className="text-emerald-600" strokeWidth={3} />
              <span>R$97/mês</span>
            </div>
            <span className="text-neutral-300">·</span>
            <div className="flex items-center gap-1">
              <Check size={12} className="text-emerald-600" strokeWidth={3} />
              <span>Garantia de 7 dias</span>
            </div>
            <span className="text-neutral-300">·</span>
            <div className="flex items-center gap-1">
              <Check size={12} className="text-emerald-600" strokeWidth={3} />
              <span>Cancele quando quiser</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// =============================================================================
// TRUST BAR — Logos/stats after hero
// =============================================================================
function TrustBar() {
  const avatars = [
    { initials: "CO", bg: "bg-emerald-600" },
    { initials: "AF", bg: "bg-neutral-700" },
    { initials: "JM", bg: "bg-emerald-700" },
    { initials: "RS", bg: "bg-neutral-800" },
    { initials: "PL", bg: "bg-emerald-500" },
  ];

  return (
    <section className="py-8 md:py-12 border-y border-neutral-200 bg-neutral-50/60">
      <div className="max-w-4xl mx-auto px-5 sm:px-6">
        <div className="flex flex-col items-center gap-2.5 mb-6">
          <div className="flex items-center -space-x-2">
            {avatars.map((a, i) => (
              <div
                key={i}
                className={`w-8 h-8 rounded-full border-2 border-white flex items-center justify-center text-white text-[10px] font-bold ${a.bg}`}
              >
                {a.initials}
              </div>
            ))}
          </div>
          <p className="text-center text-[10px] md:text-xs font-semibold uppercase tracking-[0.2em] text-neutral-500">
            Paisagistas, jardineiros e floriculturas de todo Brasil
          </p>
        </div>
        <div className="grid grid-cols-3 gap-y-4 gap-x-4 items-center max-w-2xl mx-auto">
          <TrustStat value="800+" label="espécies no catálogo" highlight />
          <TrustStat value="3 min" label="pra montar proposta" />
          <TrustStat value="12 meses" label="de acesso no Anual" />
        </div>
      </div>
    </section>
  );
}

function TrustStat({ value, label, highlight = false }: { value: string; label: string; highlight?: boolean }) {
  return (
    <div className="text-center">
      <p className={`text-2xl md:text-3xl font-bold tabular-nums tracking-tight ${highlight ? "text-emerald-600" : "text-neutral-950"}`}>
        {value}
      </p>
      <p className="text-[11px] md:text-xs text-neutral-500 mt-0.5 leading-tight">{label}</p>
    </div>
  );
}

// =============================================================================
// PAIN MATH — Big number as hero, receipt style
// =============================================================================
function PainMath() {
  return (
    <section className="py-14 md:py-24 bg-white relative">
      <div className="max-w-4xl mx-auto px-5 sm:px-6">
        <div className="grid md:grid-cols-[1fr,1.2fr] gap-8 md:gap-14 items-center">
          {/* Left: Big number statement */}
          <div>
            <p className="text-[11px] font-semibold text-emerald-600 uppercase tracking-[0.2em] mb-3">
              → A diferença no fim do mês
            </p>
            <h2 className="font-semibold tracking-[-0.04em] leading-[1] mb-5">
              <span className="block text-2xl md:text-4xl text-neutral-950">Até</span>
              <span className="block text-[3.5rem] md:text-[6rem] text-emerald-600 tabular-nums leading-[0.95] my-1.5">
                +R$14k
              </span>
              <span className="block text-2xl md:text-4xl text-neutral-950">por mês.</span>
              <span className="block text-2xl md:text-4xl text-neutral-400 font-normal">Mesmos orçamentos.</span>
            </h2>
            <p className="text-sm md:text-base text-neutral-600 leading-relaxed max-w-md">
              Não é mais trabalho, não é mais cliente. É o <strong className="text-neutral-900">mesmo orçamento com um jeito que o cliente confia</strong>.
            </p>
          </div>

          {/* Right: Receipt visual */}
          <div className="relative">
            <div className="relative bg-white border border-neutral-200/60 rounded-2xl shadow-md overflow-hidden">
              <div className="bg-gradient-to-r from-neutral-900 to-neutral-800 text-white px-4 py-3 flex items-center justify-between">
                <p className="text-[11px] font-semibold uppercase tracking-wider flex items-center gap-1.5">
                  <Sparkles size={11} className="text-emerald-400" />
                  Seu mês, lado a lado
                </p>
                <p className="text-[10px] text-neutral-400">Este mês</p>
              </div>
              <div className="p-4 md:p-5 space-y-3">
                <ReceiptRow label="Orçamentos enviados" value="10" Icon={Send} iconBg="bg-neutral-100" iconColor="text-neutral-500" />
                <ReceiptRow label="Fechados no WhatsApp" sub="~15% dos casos" value="2" Icon={X} iconBg="bg-red-50" iconColor="text-red-500" muted />
                <ReceiptRow label="Fechados com Jardinei" sub="~45% de média dos clientes" value="5" Icon={Check} iconBg="bg-emerald-50" iconColor="text-emerald-600" emerald />

                {/* Mini comparison bars */}
                <div className="pt-2 space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-semibold text-neutral-500 w-16">WhatsApp</span>
                    <div className="flex-1 bg-neutral-100 rounded-full h-1.5 overflow-hidden">
                      <div className="bg-red-400 h-full rounded-full" style={{ width: "15%" }} />
                    </div>
                    <span className="text-[10px] font-bold text-neutral-500 tabular-nums w-8 text-right">15%</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-semibold text-emerald-700 w-16">Jardinei</span>
                    <div className="flex-1 bg-neutral-100 rounded-full h-1.5 overflow-hidden">
                      <div className="bg-gradient-to-r from-emerald-500 to-emerald-600 h-full rounded-full" style={{ width: "45%" }} />
                    </div>
                    <span className="text-[10px] font-bold text-emerald-600 tabular-nums w-8 text-right">45%</span>
                  </div>
                </div>

                <div className="pt-3 mt-2 border-t border-neutral-100 flex items-start justify-between gap-4">
                  <div>
                    <p className="text-sm font-bold text-neutral-950">Serviços a mais</p>
                    <p className="text-[11px] text-neutral-500 mt-0.5">+3 fechamentos · R$ 4.800 ticket médio</p>
                  </div>
                  <span className="text-xl md:text-2xl font-bold text-emerald-600 tabular-nums">+R$14.4k</span>
                </div>
              </div>
              <div className="bg-emerald-50 px-4 py-2.5 border-t border-emerald-100 flex items-center justify-center gap-1.5">
                <TrendingUp size={11} className="text-emerald-700" strokeWidth={2.5} />
                <p className="text-[11px] font-semibold text-emerald-700">
                  Todo mês. No ano: <span className="tabular-nums">+R$ 172.800</span>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function ReceiptRow({ label, sub, value, muted = false, emerald = false, Icon, iconBg, iconColor }: { label: string; sub?: string; value: string; muted?: boolean; emerald?: boolean; Icon?: React.ComponentType<{ size?: number; className?: string; strokeWidth?: number }>; iconBg?: string; iconColor?: string }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <div className="flex items-center gap-2.5 min-w-0 flex-1">
        {Icon && (
          <div className={`w-7 h-7 rounded-lg ${iconBg || "bg-neutral-100"} flex items-center justify-center flex-shrink-0`}>
            <Icon size={13} className={iconColor || "text-neutral-500"} strokeWidth={2.5} />
          </div>
        )}
        <div className="min-w-0">
          <p className={`text-sm ${muted ? "text-neutral-500" : "text-neutral-800"}`}>{label}</p>
          {sub && <p className="text-[11px] text-neutral-400 mt-0.5">{sub}</p>}
        </div>
      </div>
      <span className={`text-xl font-bold tabular-nums flex-shrink-0 ${emerald ? "text-emerald-600" : muted ? "text-neutral-500" : "text-neutral-950"}`}>{value}</span>
    </div>
  );
}

// =============================================================================
// TRANSFORMATION — Asymmetric, bolder contrast
// =============================================================================
function Transformation() {
  return (
    <section id="como-funciona" className="py-16 md:py-28 bg-white relative overflow-hidden scroll-mt-20">
      <div className="relative max-w-6xl mx-auto px-5 sm:px-6">
        {/* Section header — editorial, asymmetric */}
        <div className="max-w-3xl mb-12 md:mb-20">
          <p className="text-[11px] font-semibold text-emerald-600 uppercase tracking-[0.25em] mb-4">
            A diferença está em como chega
          </p>
          <h2 className="font-semibold tracking-[-0.04em] leading-[0.95] text-4xl md:text-6xl text-neutral-950">
            Mesmo preço.
            <br />
            <span className="text-neutral-400">Outra percepção.</span>
          </h2>
          <p className="mt-6 text-base md:text-lg text-neutral-600 leading-relaxed max-w-xl">
            A Rafaela pediu orçamento pro jardim dela. Recebeu duas respostas de dois paisagistas. Veja qual ela mostrou pro marido.
          </p>
        </div>

        {/* Comparison — dramatic split, altura igualada */}
        <div className="grid md:grid-cols-2 gap-5 md:gap-8 items-stretch">
          {/* BEFORE — WhatsApp caótico */}
          <div className="relative flex flex-col">
            <div className="flex items-center gap-2 mb-3">
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-neutral-400">Paisagista 1</span>
              <span className="flex-1 h-px bg-neutral-200" />
              <span className="text-[10px] font-semibold text-red-500">Sumiu</span>
            </div>
            <div className="relative bg-[#e5ddd5] rounded-xl overflow-hidden border border-neutral-200 flex-1 flex flex-col">
              <div className="bg-[#075e54] text-white px-4 py-3 flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-neutral-300 flex items-center justify-center text-neutral-600 text-xs font-bold">RS</div>
                <div className="flex-1 min-w-0">
                  <p className="text-[13px] font-semibold leading-tight">Rafaela Santos</p>
                  <p className="text-[10px] text-white/60">online há 3 dias</p>
                </div>
              </div>
              <div className="p-3 space-y-2 flex-1">
                <Bubble from="client" text="oi boa tarde, quanto fica pro meu jardim?" time="14:32" />
                <Bubble from="me" text={"1500 com grama e umas plantinhas"} time="14:45" />
                <Bubble from="client" text="que tipo de planta?" time="14:46" />
                <Bubble from="me" text={"vou ver e te mando"} time="15:58" />
                <Bubble from="client" text="ah tá vou pensar" time="16:02" />
              </div>
              <div className="bg-neutral-700 text-white px-4 py-3">
                <p className="text-[11px] leading-relaxed">
                  <span className="text-red-300 font-bold">Ela não respondeu mais.</span> Fechou com outro paisagista que mandou proposta bonita.
                </p>
              </div>
            </div>
          </div>

          {/* AFTER — Documento profissional */}
          <div className="relative flex flex-col">
            <div className="flex items-center gap-2 mb-3">
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-emerald-600">Paisagista 2</span>
              <span className="flex-1 h-px bg-emerald-200" />
              <span className="text-[10px] font-semibold text-emerald-700">Fechou o serviço</span>
            </div>
            <div className="relative bg-white rounded-xl overflow-hidden border-2 border-emerald-500/20 flex-1 flex flex-col">
              {/* Header do documento — cinza escuro, não preto puro */}
              <div className="bg-neutral-800 text-white px-5 py-4">
                <div className="flex items-start justify-between gap-3 mb-2">
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.2em] text-emerald-300 font-semibold mb-1">Proposta de Paisagismo</p>
                    <p className="text-base font-bold leading-tight">Carlos Paisagismo &amp; Jardins</p>
                    <p className="text-[10px] text-white/60 mt-0.5">CNPJ 45.892.103/0001-20 · (11) 98765-4321</p>
                  </div>
                  <div className="text-right">
                    <p className="text-[9px] uppercase tracking-wider text-white/60">Para</p>
                    <p className="text-sm font-semibold">Rafaela Santos</p>
                    <p className="text-[10px] text-white/60">12 abr · #0042</p>
                  </div>
                </div>
              </div>
              {/* Corpo */}
              <div className="p-5 space-y-2.5 bg-neutral-50/40 flex-1">
                {[
                  { name: "Implantação de Jardim", sci: "Preparo do solo, plantio e irrigação", price: "R$ 1.800" },
                  { name: "Grama Esmeralda", sci: "Zoysia japonica · 50m²", price: "R$ 750" },
                  { name: "Guaimbé", sci: "Philodendron bipinnatifidum · 4 un", price: "R$ 320" },
                ].map((it, i) => (
                  <div key={i} className="flex items-start justify-between gap-3 pb-2.5 border-b border-neutral-200 last:border-0">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-neutral-900 leading-tight">{it.name}</p>
                      <p className="text-[11px] italic text-neutral-500 mt-0.5">{it.sci}</p>
                    </div>
                    <p className="text-sm font-bold tabular-nums text-neutral-900 flex-shrink-0">{it.price}</p>
                  </div>
                ))}
              </div>
              {/* Total */}
              <div className="px-5 py-4 bg-white flex items-center justify-between border-t-2 border-neutral-800">
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-neutral-500 font-semibold">Valor total</p>
                  <p className="text-[10px] text-neutral-500 mt-0.5">Válida por 7 dias</p>
                </div>
                <p className="text-3xl font-bold tabular-nums text-neutral-900">R$ 2.870</p>
              </div>
              {/* Footer — WhatsApp action */}
              <div className="bg-emerald-50 px-5 py-3 border-t border-emerald-100">
                <p className="text-[11px] text-emerald-800 leading-relaxed">
                  <span className="font-semibold">Rafaela recebeu esse documento</span> no WhatsApp, abriu no celular, mostrou pro marido e respondeu <span className="font-bold">"pode fechar"</span> em 2 horas.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom tension — no stat fabricado, só verdade */}
        <div className="mt-12 md:mt-16 max-w-2xl">
          <p className="text-lg md:text-xl text-neutral-700 leading-relaxed">
            O Paisagista 1 cobrou o mesmo preço. Fez o mesmo serviço. <strong className="text-neutral-950">Perdeu o cliente por causa de como o orçamento chegou.</strong>
          </p>
        </div>
      </div>
    </section>
  );
}

function Bubble({ from, text, time }: { from: "me" | "client"; text: string; time: string }) {
  return (
    <div className={`flex ${from === "me" ? "justify-end" : ""}`}>
      <div className={`${from === "me" ? "bg-[#dcf8c6]" : "bg-white"} rounded-lg ${from === "me" ? "rounded-tr-none" : "rounded-tl-none"} px-2.5 py-1.5 shadow-sm max-w-[85%]`}>
        <p className="text-[11px] text-neutral-800 whitespace-pre-line leading-snug">{text}</p>
        <p className="text-[9px] text-neutral-400 text-right mt-0.5">{time}</p>
      </div>
    </div>
  );
}

// =============================================================================
// FOR WHO — Qualification filter (pra quem é / pra quem não é)
// =============================================================================
function ForWho() {
  const fits = [
    { bold: "Você é paisagista, jardineiro, floricultor ou trabalha com horticultura", rest: "" },
    { bold: "Você manda orçamento pelo WhatsApp", rest: "e perde cliente porque chega mal apresentado" },
    { bold: "Você cobra o preço justo", rest: "mas parece caro porque o cliente não entende o que tá comprando" },
    { bold: "Você monta orçamento à mão em cada cliente", rest: "e cansa de digitar planta por planta" },
    { bold: "Você quer um painel", rest: "pra saber o que mandou, pra quem, quanto e quando" },
  ];
  const notFits = [
    { bold: "Você fecha a maioria dos orçamentos", rest: "que manda hoje no WhatsApp" },
    { bold: "Você vende só no balcão", rest: "e não manda proposta pra cliente fora" },
    { bold: "Você não mexe com plantas", rest: "nem com paisagismo ou jardinagem" },
    { bold: "Você não quer mudar nada", rest: "em como já trabalha hoje" },
  ];

  return (
    <section className="py-16 md:py-24 bg-neutral-50/60">
      <div className="max-w-5xl mx-auto px-5 sm:px-6">
        {/* Header — editorial, assimétrico */}
        <div className="max-w-3xl mb-12 md:mb-16">
          <p className="text-[11px] font-semibold text-emerald-600 uppercase tracking-[0.25em] mb-4">
            Leia antes de assinar
          </p>
          <h2 className="font-semibold tracking-[-0.04em] leading-[0.95] text-4xl md:text-5xl text-neutral-950">
            Não é pra todo mundo.
            <br />
            <span className="text-neutral-400">Mas pode ser pra você.</span>
          </h2>
        </div>

        <div className="grid md:grid-cols-[1.3fr,1fr] gap-5 md:gap-6">
          {/* Fits — card dominante */}
          <div className="relative bg-white rounded-2xl overflow-hidden border border-emerald-500/30">
            {/* Accent top bar */}
            <div className="h-1 bg-emerald-500" />
            <div className="p-6 md:p-8">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-full bg-emerald-500 flex items-center justify-center">
                  <Check size={18} strokeWidth={3} className="text-white" />
                </div>
                <div>
                  <p className="text-[10px] font-bold text-emerald-700 uppercase tracking-[0.2em]">Faz sentido se</p>
                  <p className="text-sm text-neutral-500">Você se reconhece em pelo menos 2 abaixo</p>
                </div>
              </div>
              <ul className="space-y-4">
                {fits.map((f, i) => (
                  <li key={i} className="flex items-start gap-3 pb-4 border-b border-neutral-100 last:border-0 last:pb-0">
                    <span className="flex-shrink-0 w-6 h-6 rounded-md bg-emerald-50 flex items-center justify-center mt-0.5">
                      <Check size={12} strokeWidth={3} className="text-emerald-700" />
                    </span>
                    <p className="text-[15px] text-neutral-800 leading-relaxed">
                      <strong className="text-neutral-950 font-semibold">{f.bold}</strong>
                      {f.rest && <span className="text-neutral-600"> — {f.rest}</span>}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Not fits — satélite menor, sóbrio */}
          <div className="relative bg-neutral-100/80 rounded-2xl p-6 md:p-7">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-full bg-neutral-300 flex items-center justify-center">
                <X size={18} strokeWidth={3} className="text-neutral-600" />
              </div>
              <div>
                <p className="text-[10px] font-bold text-neutral-500 uppercase tracking-[0.2em]">Não serve se</p>
                <p className="text-sm text-neutral-500">Seja honesto</p>
              </div>
            </div>
            <ul className="space-y-3.5">
              {notFits.map((f, i) => (
                <li key={i} className="flex items-start gap-2.5">
                  <span className="flex-shrink-0 w-5 h-5 rounded-md bg-neutral-200 flex items-center justify-center mt-0.5">
                    <X size={10} strokeWidth={3} className="text-neutral-500" />
                  </span>
                  <p className="text-sm text-neutral-500 leading-relaxed">
                    <strong className="text-neutral-700 font-semibold">{f.bold}</strong>
                    {f.rest && <span> {f.rest}</span>}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

// =============================================================================
// PLAN — Vertical timeline with connecting line
// =============================================================================
function Plan() {
  const steps = [
    {
      n: "01",
      time: "1 minuto",
      title: "Assine e entra direto",
      desc: "Pix na hora ou cartão. Sem fila, sem cadastro de 10 páginas. Você entra e já começa.",
    },
    {
      n: "02",
      time: "3 minutos",
      title: "Monta a proposta",
      desc: "Catálogo com 800+ plantas prontas. Arrasta, coloca o valor, põe o nome do cliente. Envia o link.",
    },
    {
      n: "03",
      time: "Horas depois",
      title: "Cliente aprova",
      desc: "Chega notificação no seu celular. Cliente clicou em 'Aprovar'. Você fecha o serviço, cobra o preço justo.",
    },
  ];

  return (
    <section className="py-14 md:py-24 bg-white relative overflow-hidden">
      <div className="max-w-3xl mx-auto px-5 sm:px-6">
        <div className="text-center mb-10 md:mb-14">
          <p className="text-[11px] font-semibold text-emerald-600 uppercase tracking-[0.2em] mb-3">
            → Em 3 passos
          </p>
          <h2 className="font-semibold tracking-[-0.035em] leading-[1.1] text-3xl md:text-5xl text-neutral-950">
            Escolhe, manda,
            <br />
            <span className="text-emerald-600">cliente aprova</span>.
          </h2>
        </div>

        {/* Timeline */}
        <div className="relative">
          {/* Vertical line */}
          <div className="absolute left-[22px] top-5 bottom-5 w-px bg-gradient-to-b from-emerald-500 via-emerald-400 to-emerald-200" />

          <div className="space-y-5 md:space-y-8">
            {steps.map((s, i) => (
              <div key={s.n} className="relative flex gap-4 md:gap-6 items-start group">
                {/* Number badge */}
                <div className="flex-shrink-0 relative">
                  <div className="w-11 h-11 rounded-xl bg-neutral-900 group-hover:bg-emerald-500 transition-colors flex items-center justify-center text-white font-bold text-xs shadow-md">
                    {s.n}
                  </div>
                  {i === steps.length - 1 && (
                    <div className="absolute -inset-1 rounded-xl border-2 border-emerald-500/50 animate-pulse" />
                  )}
                </div>

                {/* Content */}
                <div className="flex-1 pb-2 md:pb-4">
                  <div className="flex items-center gap-3 mb-1.5">
                    <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-[0.15em] bg-emerald-50 px-2 py-0.5 rounded-full">
                      {s.time}
                    </span>
                  </div>
                  <h3 className="text-base md:text-xl font-semibold text-neutral-950 tracking-tight mb-1.5">{s.title}</h3>
                  <p className="text-sm text-neutral-600 leading-relaxed max-w-md">{s.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Inline CTA */}
        <div className="mt-10 md:mt-12 text-center">
          <Link
            to={CTA_URL}
            className="inline-flex items-center gap-2 px-5 py-3 bg-emerald-500 hover:bg-emerald-600 text-white font-semibold rounded-full text-sm transition-all shadow-sm hover:shadow-md"
          >
            Começar pelo passo 01
            <ArrowRight size={14} />
          </Link>
        </div>
      </div>
    </section>
  );
}

// =============================================================================
// PRODUCT PREVIEW — mockups estilizados do app (dashboard, editor, proposta)
// =============================================================================
function ProductPreview() {
  const [tab, setTab] = useState<"dashboard" | "editor" | "proposta">("dashboard");

  return (
    <section className="py-14 md:py-24 bg-neutral-50/60 relative overflow-hidden">
      <div className="relative max-w-5xl mx-auto px-5 sm:px-6">
        <div className="max-w-2xl mx-auto text-center mb-10 md:mb-12">
          <p className="text-[11px] font-semibold text-emerald-600 uppercase tracking-[0.2em] mb-3">
            Como é por dentro
          </p>
          <h2 className="font-semibold tracking-[-0.035em] leading-[1.1] text-3xl md:text-5xl text-neutral-950">
            Bonito. Simples. <span className="text-emerald-600">Seu cliente vê.</span>
          </h2>
          <p className="mt-4 text-sm md:text-base text-neutral-600">
            3 telas. Sem curso, sem tutorial. Clica e usa.
          </p>
        </div>

        {/* Tabs */}
        <div className="flex justify-center mb-6 md:mb-8">
          <div className="inline-flex items-center gap-1 bg-white border border-neutral-200 rounded-full p-1 shadow-sm max-w-full overflow-x-auto">
            {[
              { id: "dashboard" as const, label: "Painel" },
              { id: "editor" as const, label: "Editor" },
              { id: "proposta" as const, label: "Cliente vê" },
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`px-3.5 md:px-4 py-1.5 text-xs md:text-sm font-semibold rounded-full transition-all whitespace-nowrap ${
                  tab === t.id
                    ? "bg-neutral-900 text-white"
                    : "text-neutral-600 hover:text-neutral-900"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {/* Mockup */}
        <div className="relative max-w-4xl mx-auto">
          <div className="relative bg-white border border-neutral-200 rounded-2xl shadow-sm overflow-hidden">
            {/* Browser chrome */}
            <div className="bg-neutral-100 border-b border-neutral-200 px-4 py-2.5 flex items-center gap-2">
              <div className="flex gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full bg-red-400" />
                <div className="w-2.5 h-2.5 rounded-full bg-yellow-400" />
                <div className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
              </div>
              <div className="flex-1 flex justify-center">
                <div className="bg-white border border-neutral-200 rounded-md px-3 py-1 text-[10px] text-neutral-500 font-mono">
                  app.jardinei.com.br/{tab}
                </div>
              </div>
            </div>

            {tab === "dashboard" && <MockDashboard />}
            {tab === "editor" && <MockEditor />}
            {tab === "proposta" && <MockProposta />}
          </div>
        </div>
      </div>
    </section>
  );
}

function MockDashboard() {
  return (
    <div className="grid md:grid-cols-[200px,1fr] bg-white">
      {/* Sidebar */}
      <aside className="hidden md:block border-r border-neutral-200 bg-neutral-50 p-4">
        <div className="flex items-center gap-2 mb-6">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-500 to-emerald-700 flex items-center justify-center">
            <Leaf size={16} className="text-white" />
          </div>
          <span className="font-bold text-sm text-neutral-900">Jardinei</span>
        </div>
        <nav className="space-y-1 text-sm">
          {[
            { label: "Painel", active: true },
            { label: "Propostas" },
            { label: "Clientes" },
            { label: "Catálogo" },
            { label: "Agenda" },
            { label: "Configurações" },
          ].map((item) => (
            <div
              key={item.label}
              className={`px-3 py-2 rounded-lg ${
                item.active
                  ? "bg-emerald-500 text-white font-semibold"
                  : "text-neutral-600"
              }`}
            >
              {item.label}
            </div>
          ))}
        </nav>
      </aside>

      {/* Content */}
      <div className="p-5 md:p-7">
        <div className="flex items-center justify-between mb-6">
          <div>
            <p className="text-xs text-neutral-500">Bem-vindo, Carlos 👋</p>
            <h3 className="text-xl md:text-2xl font-bold text-neutral-950">Seu mês em números</h3>
          </div>
          <div className="flex items-center gap-2">
            <Bell size={16} className="text-neutral-400" />
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-emerald-500 to-emerald-700 flex items-center justify-center text-white text-xs font-bold">CO</div>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
          {[
            { label: "Propostas enviadas", value: "18", trend: "+4" },
            { label: "Taxa de fechamento", value: "45%", trend: "+12%", highlight: true },
            { label: "Faturamento", value: "R$ 11.4k", trend: "+R$3k" },
            { label: "A aprovar", value: "3", trend: "hoje" },
          ].map((s) => (
            <div key={s.label} className={`rounded-xl p-3.5 ${s.highlight ? "bg-emerald-500 text-white" : "bg-neutral-50 border border-neutral-100"}`}>
              <p className={`text-[10px] uppercase tracking-wider font-semibold ${s.highlight ? "text-emerald-100" : "text-neutral-500"}`}>
                {s.label}
              </p>
              <p className={`text-xl md:text-2xl font-bold mt-1 tabular-nums ${s.highlight ? "text-white" : "text-neutral-950"}`}>
                {s.value}
              </p>
              <p className={`text-[10px] mt-0.5 ${s.highlight ? "text-emerald-100" : "text-emerald-600 font-semibold"}`}>
                {s.trend}
              </p>
            </div>
          ))}
        </div>

        <div className="bg-white border border-neutral-200 rounded-xl overflow-hidden">
          <div className="px-4 py-3 border-b border-neutral-100 flex items-center justify-between">
            <p className="text-sm font-semibold text-neutral-900">Últimas propostas</p>
            <span className="text-[10px] text-neutral-500">hoje</span>
          </div>
          <div className="divide-y divide-neutral-100">
            {[
              { cliente: "Rafaela Santos", valor: "R$ 2.870", status: "Aprovada", statusColor: "bg-emerald-50 text-emerald-700" },
              { cliente: "Marcos Silva", valor: "R$ 4.200", status: "Enviada", statusColor: "bg-neutral-100 text-neutral-600" },
              { cliente: "Cond. Jardim Sul", valor: "R$ 12.5k", status: "Aprovada", statusColor: "bg-emerald-50 text-emerald-700" },
            ].map((p, i) => (
              <div key={i} className="px-4 py-3 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-neutral-100 flex items-center justify-center">
                    <FileText size={14} className="text-neutral-500" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-neutral-900">{p.cliente}</p>
                    <p className="text-[11px] text-neutral-500 tabular-nums">{p.valor}</p>
                  </div>
                </div>
                <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${p.statusColor}`}>
                  {p.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function MockEditor() {
  return (
    <div className="grid md:grid-cols-[240px,1fr] bg-white">
      {/* Catalog */}
      <aside className="border-r border-neutral-200 bg-neutral-50 p-4 hidden md:block">
        <div className="flex items-center gap-2 mb-3 px-2 py-1.5 bg-white rounded-lg border border-neutral-200">
          <Search size={14} className="text-neutral-400" />
          <span className="text-xs text-neutral-400">buscar planta...</span>
        </div>
        <p className="text-[10px] uppercase tracking-wider text-neutral-500 font-semibold mb-2 mt-4 px-1">Catálogo</p>
        {[
          { name: "Grama Esmeralda", price: "R$ 15/m²", emoji: "🌱" },
          { name: "Guaimbé", price: "R$ 80", emoji: "🪴" },
          { name: "Palmeira Areca", price: "R$ 320", emoji: "🌴" },
          { name: "Buxinho topiaria", price: "R$ 180", emoji: "🌿" },
          { name: "Lavanda", price: "R$ 45", emoji: "💜" },
        ].map((p, i) => (
          <div
            key={i}
            className="flex items-center gap-2.5 px-2 py-2 rounded-lg hover:bg-white cursor-grab transition-colors group"
          >
            <div className="w-8 h-8 rounded-md bg-gradient-to-br from-emerald-100 to-emerald-50 flex items-center justify-center text-base">
              {p.emoji}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-neutral-900 truncate">{p.name}</p>
              <p className="text-[10px] text-neutral-500 tabular-nums">{p.price}</p>
            </div>
          </div>
        ))}
        <p className="text-[10px] text-neutral-400 text-center mt-3">800+ itens</p>
      </aside>

      {/* Editor canvas */}
      <div className="p-5 md:p-7 bg-neutral-50">
        <div className="bg-white rounded-xl border border-neutral-200 p-5 md:p-6">
          <div className="flex items-center justify-between mb-5 pb-4 border-b border-neutral-100">
            <div>
              <p className="text-[10px] uppercase tracking-wider text-neutral-500 font-semibold">Proposta #0042</p>
              <input
                type="text"
                defaultValue="Jardim da Rafaela Santos"
                className="text-lg md:text-xl font-bold text-neutral-950 outline-none bg-transparent w-full"
                readOnly
              />
            </div>
            <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-full bg-neutral-100 text-neutral-600">
              Rascunho
            </span>
          </div>

          <div className="space-y-2">
            {[
              { name: "Implantação de Jardim", qty: "1", price: "R$ 1.800" },
              { name: "Grama Esmeralda", qty: "50 m²", price: "R$ 750" },
              { name: "Guaimbé", qty: "4 un", price: "R$ 320" },
            ].map((item, i) => (
              <div
                key={i}
                className="flex items-center gap-3 bg-neutral-50 rounded-lg px-3 py-2.5 hover:bg-emerald-50 transition-colors group"
              >
                <div className="w-8 h-8 rounded-md bg-gradient-to-br from-emerald-100 to-emerald-50 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-neutral-900 truncate">{item.name}</p>
                  <p className="text-[10px] text-neutral-500">{item.qty}</p>
                </div>
                <p className="text-sm font-bold tabular-nums text-neutral-900">{item.price}</p>
              </div>
            ))}

            <div className="flex items-center justify-center gap-2 py-3 border-2 border-dashed border-neutral-200 rounded-lg text-xs text-neutral-400 font-medium">
              <Sparkles size={12} /> arraste plantas aqui ou clique pra adicionar
            </div>
          </div>

          <div className="mt-5 pt-5 border-t border-neutral-100 flex items-center justify-between">
            <span className="text-sm text-neutral-600 font-medium">Total</span>
            <span className="text-2xl md:text-3xl font-bold text-neutral-950 tabular-nums">R$ 2.870</span>
          </div>

          <button className="mt-5 w-full py-3 rounded-full bg-emerald-500 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/25">
            Enviar proposta por link
            <ArrowRight size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}

function MockProposta() {
  return (
    <div className="bg-neutral-100/60 p-5 md:p-8">
      {/* Documento com aparência de papel */}
      <div className="max-w-md mx-auto bg-white rounded-lg shadow-[0_8px_30px_-10px_rgba(0,0,0,0.15)] overflow-hidden border border-neutral-200">
        {/* Top accent bar */}
        <div className="h-1 bg-emerald-600" />

        {/* Cabeçalho do documento */}
        <div className="px-5 pt-5 pb-4">
          <div className="flex items-start justify-between gap-3 mb-4">
            {/* Logo + empresa */}
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-10 h-10 rounded-md bg-emerald-600 flex items-center justify-center flex-shrink-0">
                <Leaf size={18} className="text-white" strokeWidth={2.2} />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold text-neutral-900 leading-tight truncate">Carlos Paisagismo</p>
                <p className="text-[10px] text-neutral-500 leading-tight mt-0.5">CNPJ 45.892.103/0001-20</p>
              </div>
            </div>
            <div className="text-right flex-shrink-0">
              <p className="text-[9px] uppercase tracking-wider text-neutral-400 font-semibold">Proposta</p>
              <p className="text-sm font-bold text-neutral-900 tabular-nums">#0042</p>
            </div>
          </div>

          {/* Cliente + datas */}
          <div className="grid grid-cols-2 gap-3 py-3 border-y border-neutral-200">
            <div>
              <p className="text-[9px] uppercase tracking-wider text-neutral-400 font-semibold mb-0.5">Cliente</p>
              <p className="text-xs font-semibold text-neutral-900 leading-tight">Rafaela Santos</p>
              <p className="text-[10px] text-neutral-500 mt-0.5">(11) 98444-2210</p>
            </div>
            <div className="text-right">
              <p className="text-[9px] uppercase tracking-wider text-neutral-400 font-semibold mb-0.5">Emitida</p>
              <p className="text-xs font-semibold text-neutral-900">12 abr 2026</p>
              <p className="text-[10px] text-neutral-500 mt-0.5">Válida até 19 abr</p>
            </div>
          </div>
        </div>

        {/* Itens */}
        <div className="px-5 pb-4">
          <p className="text-[9px] uppercase tracking-wider text-neutral-400 font-semibold mb-2.5">Itens</p>
          <div className="space-y-3">
            {[
              { name: "Implantação de Jardim", sci: "Preparo do solo, plantio e irrigação", qty: "Serviço completo", price: "R$ 1.800" },
              { name: "Grama Esmeralda", sci: "Zoysia japonica", qty: "50 m² · incluso plantio", price: "R$ 750" },
              { name: "Guaimbé", sci: "Philodendron bipinnatifidum", qty: "4 mudas adultas · 1,2 m", price: "R$ 320" },
            ].map((it, i) => (
              <div key={i} className="flex items-start justify-between gap-3 pb-3 border-b border-neutral-100 last:border-0 last:pb-0">
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold text-neutral-900 leading-tight">{it.name}</p>
                  <p className="text-[10px] italic text-neutral-500 mt-0.5 leading-tight">{it.sci}</p>
                  <p className="text-[10px] text-neutral-500 mt-0.5 leading-tight">{it.qty}</p>
                </div>
                <p className="text-xs font-bold tabular-nums text-neutral-900 flex-shrink-0 pt-0.5">{it.price}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Total */}
        <div className="px-5 py-3.5 bg-neutral-50 border-t-2 border-neutral-900 flex items-center justify-between">
          <div>
            <p className="text-[10px] uppercase tracking-wider text-neutral-500 font-semibold">Valor total</p>
            <p className="text-[9px] text-neutral-500 mt-0.5">Pagamento: 50% entrada · 50% entrega</p>
          </div>
          <p className="text-2xl font-bold tabular-nums text-neutral-900">R$ 2.870</p>
        </div>

        {/* Rodapé — ação real (WhatsApp) */}
        <div className="px-5 py-3 border-t border-neutral-200">
          <div className="flex items-center justify-center gap-1.5">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            <p className="text-[10px] text-neutral-600">
              Dúvidas? Chame Carlos no WhatsApp <span className="font-semibold text-neutral-900">(11) 98765-4321</span>
            </p>
          </div>
        </div>
      </div>

      {/* Micro-label explicando o que é */}
      <p className="text-center text-[10px] text-neutral-400 mt-4">
        Assim o cliente recebe a proposta no WhatsApp — por link ou PDF
      </p>
    </div>
  );
}

// =============================================================================
// PROOF — Editorial, pull quotes, asymmetric
// =============================================================================
function Proof() {
  const testimonials = [
    {
      pullquote: "R$ 7k ➝ R$ 18k/mês",
      text: "Eu fechava 2 serviço por mês chorando. No primeiro mês de Jardinei bati R$18 mil. O cliente responde DIFERENTE quando chega link bonito.",
      name: "Carlos Oliveira",
      role: "Paisagista · São Paulo",
      initials: "CO",
    },
    {
      pullquote: "+R$ 14k em 60 dias",
      text: "Era péssima com computador, mas é só arrastar e clicar. Recuperei R$14k em orçamentos que sumiam. Cobrei 20% mais caro e ninguém reclamou.",
      name: "Ana Ferreira",
      role: "Paisagista · Curitiba",
      initials: "AF",
    },
    {
      pullquote: "3 ➝ 11 projetos/mês",
      text: "Tenho floricultura há 12 anos. Comecei a mandar proposta até pra cliente de R$500 — taxa de fechamento triplicou. Fechei 11 projetos mês passado.",
      name: "João Mendes",
      role: "Floricultura · BH",
      initials: "JM",
    },
  ];

  return (
    <section className="py-14 md:py-24 bg-white">
      <div className="max-w-5xl mx-auto px-5 sm:px-6">
        <div className="max-w-2xl mb-10 md:mb-12">
          <p className="text-[11px] font-semibold text-emerald-600 uppercase tracking-[0.2em] mb-3">
            Gente como você
          </p>
          <h2 className="font-semibold tracking-[-0.035em] leading-[1.1] text-3xl md:text-4xl text-neutral-950">
            O que os paisagistas <span className="text-emerald-600 italic">falam</span> depois que começaram.
          </h2>
        </div>

        <div className="grid md:grid-cols-3 gap-4 md:gap-5">
          {testimonials.map((t, i) => (
            <div
              key={i}
              className="group relative bg-white border border-neutral-200/60 rounded-2xl p-6 md:p-7 shadow-sm hover:border-emerald-300/60 hover:shadow-lg hover:shadow-emerald-500/10 hover:-translate-y-1 transition-all duration-300 overflow-hidden"
            >
              {/* Aspas decorativas */}
              <div className="absolute top-3 right-4 text-6xl font-serif text-emerald-100 leading-none select-none pointer-events-none" aria-hidden="true">
                "
              </div>

              {/* Verificado badge */}
              <div className="absolute top-4 right-4 inline-flex items-center gap-0.5 bg-emerald-50 text-emerald-700 text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded">
                <ShieldCheck size={9} strokeWidth={2.5} />
                Verificado
              </div>

              {/* 5 estrelas */}
              <div className="flex items-center gap-0.5 mb-3 mt-1">
                {[...Array(5)].map((_, s) => (
                  <Star key={s} size={12} className="text-amber-400 fill-amber-400" />
                ))}
              </div>

              {/* Pull quote com gradient */}
              <p className="text-xl md:text-2xl font-bold tracking-tight bg-gradient-to-r from-emerald-600 to-emerald-500 bg-clip-text text-transparent mb-3 leading-[1.15]">
                {t.pullquote}
              </p>

              <p className="text-sm text-neutral-700 leading-relaxed mb-5">
                "{t.text}"
              </p>

              <div className="flex items-center gap-2.5 pt-4 border-t border-neutral-100">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-500 to-emerald-700 flex items-center justify-center text-white text-xs font-semibold ring-2 ring-emerald-100 ring-offset-2">
                  {t.initials}
                </div>
                <div>
                  <p className="text-sm font-semibold text-neutral-950 leading-tight">{t.name}</p>
                  <p className="text-[11px] text-neutral-500">{t.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// =============================================================================
// OFFER — Pricing bold, anual card premium
// =============================================================================
function Offer() {
  return (
    <section id="precos" className="py-14 md:py-24 bg-neutral-50/60">
      <div className="max-w-4xl mx-auto px-5 sm:px-6">
        <div className="text-center max-w-2xl mx-auto mb-10 md:mb-12">
          <p className="text-[11px] font-semibold text-emerald-600 uppercase tracking-[0.2em] mb-3">
            O preço
          </p>
          <h2 className="font-semibold tracking-[-0.035em] leading-[1.1] text-3xl md:text-5xl text-neutral-950 mb-4">
            <span className="text-emerald-600">1 serviço fechado</span> paga <br />
            o ano inteiro.
          </h2>
          <p className="text-sm md:text-base text-neutral-600 leading-relaxed">
            R$97/mês é menos que um almoço por semana. E você testa 7 dias — se não servir, devolvemos.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-5 max-w-3xl mx-auto">
          {/* Mensal — simple */}
          <div className="relative bg-white border border-neutral-200/60 rounded-2xl p-6 md:p-7 flex flex-col shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-300">
            <div className="mb-5">
              <p className="text-xs font-semibold text-neutral-500 uppercase tracking-[0.15em] mb-1">Mensal</p>
              <p className="text-[11px] text-neutral-500">Sem fidelidade, cancele quando quiser</p>
            </div>

            <div className="flex items-baseline gap-1 mb-5">
              <span className="text-xs text-neutral-500">R$</span>
              <span className="text-4xl md:text-5xl font-bold tabular-nums tracking-tight text-neutral-900">97</span>
              <span className="text-sm text-neutral-500">/mês</span>
            </div>

            <ul className="space-y-2.5 mb-6 flex-1">
              {[
                "Propostas ilimitadas",
                "Sua marca em cada orçamento",
                "Catálogo com 800+ plantas",
                "Cliente aprova pelo celular",
                "Notificação quando abrir",
              ].map((f, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-neutral-700">
                  <Check size={14} className="text-emerald-600 flex-shrink-0 mt-0.5" strokeWidth={3} />
                  {f}
                </li>
              ))}
            </ul>

            <Link
              to="/checkout?plan=essential"
              className="block w-full py-3 text-center rounded-full text-sm font-semibold bg-neutral-900 hover:bg-neutral-800 text-white transition-all"
            >
              Assinar Mensal
            </Link>
          </div>

          {/* Anual — destaque premium */}
          <div className="relative ring-2 ring-emerald-500/30 ring-offset-2 ring-offset-neutral-50 rounded-2xl shadow-xl shadow-emerald-500/10 hover:shadow-2xl hover:shadow-emerald-500/20 hover:-translate-y-1 transition-all duration-300">
            <div className="relative bg-gradient-to-br from-emerald-50/50 via-white to-white rounded-2xl p-6 md:p-7 flex flex-col">
              {/* Badge */}
              <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                <div className="inline-flex items-center gap-1 bg-gradient-to-r from-emerald-500 to-emerald-600 text-white text-[10px] font-bold uppercase tracking-wider px-3 py-1.5 rounded-full shadow-lg shadow-emerald-500/40">
                  <Sparkles size={11} className="animate-pulse" />
                  Mais escolhido
                </div>
              </div>

              <div className="mb-5 mt-1">
                <p className="text-xs font-bold text-emerald-600 uppercase tracking-[0.15em] mb-1">Anual</p>
                <p className="text-[11px] text-neutral-500">Economia de R$ 360 vs mensal</p>
              </div>

              <div className="mb-5">
                <div className="flex items-baseline gap-1 mb-0.5">
                  <span className="text-xs text-neutral-500">R$</span>
                  <span className="text-4xl md:text-5xl font-bold tabular-nums tracking-tight bg-gradient-to-br from-emerald-600 to-emerald-700 bg-clip-text text-transparent">67</span>
                  <span className="text-sm text-neutral-500">/mês</span>
                </div>
                <p className="text-[11px] text-neutral-500">
                  R$ 804/ano · <span className="line-through">R$ 1.164</span>
                </p>
              </div>

              <ul className="space-y-2.5 mb-6 flex-1">
                {[
                  "Tudo do Mensal",
                  "3 meses grátis vs Mensal",
                  "Suporte prioritário no WhatsApp",
                  "Seu preço trava pra sempre",
                  "1 serviço de R$1.500 paga o ano",
                ].map((f, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-neutral-700">
                    <div className="w-4 h-4 rounded-full bg-emerald-500 flex items-center justify-center flex-shrink-0 mt-0.5 shadow-sm shadow-emerald-500/30">
                      <Check size={10} className="text-white" strokeWidth={3} />
                    </div>
                    {f}
                  </li>
                ))}
              </ul>

              <Link
                to="/checkout?plan=pro"
                className="group block w-full py-3 text-center rounded-full text-sm font-bold bg-emerald-500 hover:bg-emerald-600 text-white transition-all shadow-md shadow-emerald-500/30 hover:shadow-lg hover:shadow-emerald-500/40"
              >
                <span className="inline-flex items-center gap-1.5">
                  Quero o Anual
                  <ArrowRight size={14} className="transition-transform group-hover:translate-x-0.5" />
                </span>
              </Link>
            </div>
          </div>
        </div>

        {/* Garantia strip */}
        <div className="mt-8 md:mt-10 max-w-3xl mx-auto">
          <div className="relative bg-white border border-emerald-200 rounded-2xl p-4 md:p-5 flex items-center gap-3 md:gap-4 shadow-sm">
            <div className="flex-shrink-0 relative">
              <div className="w-14 h-14 md:w-16 md:h-16 rounded-full bg-emerald-500 flex items-center justify-center shadow-sm">
                <div className="text-center">
                  <p className="text-white text-[9px] font-bold leading-none uppercase tracking-wider">7 dias</p>
                  <p className="text-white text-[8px] font-semibold leading-none mt-0.5 opacity-90">Garantia</p>
                </div>
              </div>
              <div className="absolute -inset-1 rounded-full border-2 border-dashed border-emerald-500/30 animate-[spin_20s_linear_infinite]" />
            </div>
            <div className="flex-1">
              <p className="text-sm md:text-base font-bold text-neutral-950 mb-0.5">Risco zero — garantia de 7 dias</p>
              <p className="text-[12px] md:text-sm text-neutral-600 leading-relaxed">
                Não gostou? Devolvemos 100% no Pix em 24h. Sem perguntas.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// =============================================================================
// FAQ — clean accordion, no shadcn
// =============================================================================
function FAQ() {
  const faqs = [
    {
      q: "Não manjo muito de computador. Vou conseguir?",
      a: "Se você usa WhatsApp, você usa Jardinei. Só escolher as plantas, colocar o valor e apertar enviar. Feito pra quem detesta tecnologia. E se travar, tem suporte no WhatsApp respondendo em minutos.",
    },
    {
      q: "Serve pra quem tá começando? Não tenho muitos clientes ainda.",
      a: "Serve melhor ainda. Começar mandando proposta bonita desde o primeiro orçamento faz o cliente te ver como profissional, não como bico. Quem começou com Jardinei fechou 2x mais que quem começou no WhatsApp — porque parece caro, mas parece sério.",
    },
    {
      q: "Meus clientes são simples. Eles precisam disso?",
      a: "É o contrário. Cliente simples desconfia MAIS de orçamento bagunçado no WhatsApp. Proposta com sua marca, foto da planta e total no fim — ele entende, confia e aprova. Já teve cliente fechando R$800 em vaso só porque a proposta parecia coisa séria.",
    },
    {
      q: "Preciso ter CNPJ ou empresa formalizada?",
      a: "Não. Jardinei funciona pra MEI, autônomo, pessoa física, empresa registrada — qualquer um. Você coloca o nome ou razão social que quiser aparecer pro cliente.",
    },
    {
      q: "Funciona junto com o WhatsApp? Não quero parar de usar.",
      a: "Funciona em cima dele. Você monta a proposta no Jardinei e manda o LINK pelo WhatsApp. O cliente clica, vê proposta bonita, aprova. O zap continua sendo seu canal — só que agora sua proposta chega bonita e organizada.",
    },
    {
      q: "Posso importar meu catálogo de plantas ou tenho que cadastrar tudo?",
      a: "Você recebe 800+ plantas e serviços já prontos no sistema. Só escolher e arrastar. Quer adicionar seus próprios? Em 30 segundos você cadastra. Quer alterar preço de uma planta? Um clique.",
    },
    {
      q: "Tem limite de propostas ou clientes?",
      a: "No plano pago, tudo ilimitado. Propostas, clientes, catálogo. Sem pegadinha de 'upgrade pra fazer mais uma proposta'.",
    },
    {
      q: "A cobrança é Pix, cartão ou boleto?",
      a: "Pix (desconto) e cartão de crédito (parcelado). Cobrança automática pela Asaas, nota fiscal emitida. Sem boleto pra evitar que você esqueça de pagar.",
    },
    {
      q: "Como funciona a garantia de 7 dias?",
      a: "Você paga, entra direto no produto e usa sem limite. Se em 7 dias não gostar, manda mensagem e devolvemos 100% do valor no Pix em 24h. Zero pergunta, zero burocracia. Não é trial — é garantia de satisfação.",
    },
    {
      q: "Meu cliente precisa instalar algum app?",
      a: "Não. Você manda um link por WhatsApp e o cliente abre direto no celular. Ele vê tudo organizado e aprova com 1 clique. Sem cadastro, sem app, sem fricção.",
    },
    {
      q: "Posso colocar minha marca e meus preços?",
      a: "Sim. Logo, cores e preços são seus. Cliente recebe um documento que parece de uma empresa grande, mesmo você trabalhando sozinho.",
    },
    {
      q: "Posso cancelar quando quiser?",
      a: "Sim. Sem multa, sem fidelidade. Cancela direto pelas configurações e pronto.",
    },
  ];

  return (
    <section className="py-14 md:py-20 bg-white">
      <div className="max-w-2xl mx-auto px-5 sm:px-6">
        <div className="mb-10 md:mb-12">
          <p className="text-[11px] font-semibold text-emerald-600 uppercase tracking-[0.2em] mb-3">
            Ainda em dúvida?
          </p>
          <h2 className="font-semibold tracking-[-0.035em] leading-[1.1] text-3xl md:text-4xl text-neutral-950">
            As perguntas que <span className="text-emerald-600 italic">todo mundo faz</span>.
          </h2>
        </div>

        <div className="space-y-2">
          {faqs.map((f, i) => (
            <FAQItem key={i} q={f.q} a={f.a} />
          ))}
        </div>
      </div>
    </section>
  );
}

function FAQItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className={`border rounded-xl overflow-hidden transition-all ${open ? "border-emerald-300 bg-emerald-50/40" : "border-neutral-200 bg-white hover:border-neutral-300"}`}>
      <button
        className="w-full px-4 py-4 flex items-center justify-between gap-3 text-left"
        onClick={() => setOpen((o) => !o)}
      >
        <span className={`font-semibold text-sm ${open ? "text-emerald-700" : "text-neutral-950"}`}>{q}</span>
        <div className={`w-7 h-7 rounded-full flex-shrink-0 flex items-center justify-center transition-all ${open ? "bg-emerald-500 text-white rotate-180" : "bg-neutral-100 text-neutral-500"}`}>
          <ChevronDown size={14} strokeWidth={2.5} />
        </div>
      </button>
      <div className={`grid transition-all duration-300 ${open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}>
        <div className="overflow-hidden">
          <p className="px-4 pb-4 text-sm text-neutral-700 leading-relaxed">{a}</p>
        </div>
      </div>
    </div>
  );
}

// =============================================================================
// FINAL CTA — aggressive, dramatic
// =============================================================================
function FinalCTA() {
  return (
    <section className="py-14 md:py-24 bg-white relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_50%_50%_at_50%_50%,rgba(16,185,129,0.08),transparent)] pointer-events-none" />

      <div className="relative max-w-3xl mx-auto px-5 sm:px-6 text-center">
        <h2 className="font-semibold tracking-[-0.035em] leading-[1.05] text-3xl md:text-5xl text-neutral-950 mb-5">
          Sua próxima proposta sai em <span className="text-emerald-600">menos de 3 minutos</span>.
        </h2>

        <p className="text-neutral-600 text-sm md:text-base mb-8 max-w-lg mx-auto leading-relaxed">
          Assina, monta a primeira proposta e manda pelo WhatsApp. <strong className="text-neutral-900">7 dias de garantia</strong> — se não servir, devolvemos no Pix.
        </p>

        <Link
          to={CTA_URL}
          className="inline-flex items-center gap-2 px-6 py-3 bg-neutral-950 hover:bg-neutral-800 text-white font-semibold rounded-full transition-all text-base"
        >
          <span>Começar agora</span>
          <ArrowRight size={16} strokeWidth={2.5} />
        </Link>

        <p className="text-[11px] text-neutral-500 mt-5">
          R$97/mês · Garantia de 7 dias · Cancele quando quiser
        </p>
      </div>
    </section>
  );
}

// =============================================================================
// FOOTER
// =============================================================================
function Footer() {
  return (
    <footer className="py-8 md:py-10 bg-white border-t border-neutral-200">
      <div className="max-w-6xl mx-auto px-5 sm:px-6">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Logo />
            <span className="hidden md:inline text-xs text-neutral-400">·</span>
            <p className="hidden md:block text-xs text-neutral-500">Propostas profissionais pra paisagismo</p>
          </div>
          <div className="flex items-center gap-5 text-xs text-neutral-500">
            <Link to="/termos" className="hover:text-neutral-950 transition-colors">Termos</Link>
            <Link to="/privacidade" className="hover:text-neutral-950 transition-colors">Privacidade</Link>
            <a href="https://wa.me/5551992185607" target="_blank" rel="noopener" className="hover:text-neutral-950 transition-colors">WhatsApp</a>
          </div>
          <p className="text-xs text-neutral-400">
            © {new Date().getFullYear()} Jardinei
          </p>
        </div>
      </div>
    </footer>
  );
}

// =============================================================================
// VTURB VSL PLAYER — video do criativo principal
// =============================================================================
declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace JSX {
    interface IntrinsicElements {
      "vturb-smartplayer": React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & { id?: string };
    }
  }
}

const VTURB_PLAYER_ID = "vid-69e79dcaa8ce2d72e1d510f1";
const VTURB_SCRIPT_SRC = "https://scripts.converteai.net/ec2ef009-462a-408f-8a77-4f9e59fe2b68/players/69e79dcaa8ce2d72e1d510f1/v4/player.js";

function VTurbPlayer() {
  useEffect(() => {
    // Evita carregar o script mais de uma vez
    if (document.querySelector(`script[src="${VTURB_SCRIPT_SRC}"]`)) return;
    const s = document.createElement("script");
    s.src = VTURB_SCRIPT_SRC;
    s.async = true;
    document.head.appendChild(s);
  }, []);

  return (
    <div className="relative mx-auto" style={{ maxWidth: "320px" }}>
      {/* Sombras múltiplas — efeito de flutuação realista */}
      <div
        className="absolute left-1/2 -translate-x-1/2 bottom-[-28px] w-[88%] h-12 bg-black/25 blur-2xl rounded-[50%] pointer-events-none"
        aria-hidden="true"
      />
      <div
        className="absolute left-1/2 -translate-x-1/2 bottom-[-14px] w-[72%] h-6 bg-black/15 blur-xl rounded-[50%] pointer-events-none"
        aria-hidden="true"
      />

      {/* Moldura externa (titanium gradient) */}
      <div
        className="relative"
        style={{
          background: "linear-gradient(135deg, #3d3d3f 0%, #1a1a1c 25%, #0a0a0c 50%, #1a1a1c 75%, #3d3d3f 100%)",
          padding: "3px",
          borderRadius: "48px",
          boxShadow:
            "0 30px 60px -20px rgba(0,0,0,0.5), 0 18px 36px -12px rgba(0,0,0,0.3), 0 0 0 0.5px rgba(255,255,255,0.08) inset",
        }}
      >
        {/* Body interno (bezel preto) */}
        <div
          className="relative bg-neutral-950"
          style={{
            padding: "8px",
            borderRadius: "45px",
          }}
        >
          {/* Reflexo de vidro na borda superior */}
          <div
            className="absolute inset-x-12 top-[3px] h-[1px] bg-gradient-to-r from-transparent via-white/20 to-transparent pointer-events-none"
            aria-hidden="true"
          />

          {/* Tela — proporção iPhone 15 Pro (9:19.5) */}
          <div
            className="relative overflow-hidden bg-black"
            style={{
              borderRadius: "38px",
              aspectRatio: "9 / 19.5",
            }}
          >
            {/* Status bar (hora + sinal + wifi + bateria) */}
            <div className="absolute top-0 inset-x-0 z-30 flex items-center justify-between px-6 pt-[12px] pb-1 text-white text-[11px] font-semibold pointer-events-none select-none">
              <span className="tabular-nums tracking-tight">9:41</span>
              <div className="flex items-center gap-[5px]">
                <svg width="14" height="9" viewBox="0 0 14 9" fill="none" aria-hidden="true">
                  <rect x="0" y="6" width="2" height="3" rx="0.5" fill="currentColor" />
                  <rect x="4" y="4" width="2" height="5" rx="0.5" fill="currentColor" />
                  <rect x="8" y="2" width="2" height="7" rx="0.5" fill="currentColor" />
                  <rect x="12" y="0" width="2" height="9" rx="0.5" fill="currentColor" />
                </svg>
                <svg width="14" height="10" viewBox="0 0 16 11" fill="none" aria-hidden="true">
                  <path d="M8 10.5a1.2 1.2 0 100-2.4 1.2 1.2 0 000 2.4z" fill="currentColor" />
                  <path d="M3.5 6.5a6.5 6.5 0 019 0" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" fill="none" />
                  <path d="M1 4a10 10 0 0114 0" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" fill="none" />
                </svg>
                <div className="flex items-center gap-[1px]">
                  <div className="relative w-[22px] h-[10px] border border-white/60 rounded-[2.5px] flex items-center p-[1px]">
                    <div className="h-full w-[70%] bg-white rounded-[1px]" />
                  </div>
                  <div className="w-[1px] h-[4px] bg-white/60 rounded-r-sm" />
                </div>
              </div>
            </div>

            {/* Dynamic Island */}
            <div
              className="absolute top-[10px] left-1/2 -translate-x-1/2 z-20 bg-black pointer-events-none"
              style={{
                width: "104px",
                height: "30px",
                borderRadius: "999px",
                boxShadow: "0 0 0 0.5px rgba(255,255,255,0.05)",
              }}
              aria-hidden="true"
            >
              {/* Câmera (lente dupla) */}
              <div className="absolute top-1/2 right-[7px] -translate-y-1/2 w-[11px] h-[11px] rounded-full bg-neutral-900 border border-neutral-700/60">
                <div className="absolute inset-[2px] rounded-full bg-black" />
                <div className="absolute top-[2px] right-[2px] w-[2px] h-[2px] rounded-full bg-white/25" />
              </div>
              {/* Sensor de proximidade */}
              <div className="absolute top-1/2 left-[9px] -translate-y-1/2 w-[5px] h-[5px] rounded-full bg-neutral-800/90" />
            </div>

            {/* Vídeo VSL — object-contain pro 9:16 não cortar */}
            <style>{`
              #${VTURB_PLAYER_ID}, #${VTURB_PLAYER_ID} video, #${VTURB_PLAYER_ID} .smartplayer-video {
                width: 100% !important;
                height: 100% !important;
                object-fit: contain !important;
                background: #000;
              }
            `}</style>
            <div className="absolute inset-0 z-10">
              {/* @ts-ignore -- custom element do VTurb */}
              <vturb-smartplayer
                id={VTURB_PLAYER_ID}
                style={{ display: "block", width: "100%", height: "100%" }}
              />
            </div>

            {/* Home indicator */}
            <div className="absolute bottom-[6px] left-1/2 -translate-x-1/2 z-30 w-[110px] h-[4px] rounded-full bg-white/90 pointer-events-none" aria-hidden="true" />
          </div>
        </div>

        {/* Botões laterais — titanium */}
        <div
          className="absolute top-[110px] -right-[2.5px] w-[3px] h-[72px] rounded-r-sm pointer-events-none"
          style={{
            background: "linear-gradient(to right, #2a2a2c, #4a4a4d)",
            boxShadow: "inset -0.5px 0 0 rgba(255,255,255,0.1)",
          }}
          aria-hidden="true"
        />
        <div
          className="absolute top-[80px] -left-[2.5px] w-[3px] h-[24px] rounded-l-sm pointer-events-none"
          style={{
            background: "linear-gradient(to left, #2a2a2c, #4a4a4d)",
            boxShadow: "inset 0.5px 0 0 rgba(255,255,255,0.1)",
          }}
          aria-hidden="true"
        />
        <div
          className="absolute top-[115px] -left-[2.5px] w-[3px] h-[40px] rounded-l-sm pointer-events-none"
          style={{
            background: "linear-gradient(to left, #2a2a2c, #4a4a4d)",
            boxShadow: "inset 0.5px 0 0 rgba(255,255,255,0.1)",
          }}
          aria-hidden="true"
        />
        <div
          className="absolute top-[165px] -left-[2.5px] w-[3px] h-[40px] rounded-l-sm pointer-events-none"
          style={{
            background: "linear-gradient(to left, #2a2a2c, #4a4a4d)",
            boxShadow: "inset 0.5px 0 0 rgba(255,255,255,0.1)",
          }}
          aria-hidden="true"
        />
      </div>
    </div>
  );
}
