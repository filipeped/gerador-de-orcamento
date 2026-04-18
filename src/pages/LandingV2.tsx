import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  ArrowDown,
  Check,
  ChevronDown,
  X,
  Search,
  Bell,
  Leaf,
  FileText,
  Sparkles,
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
      <ExitIntentModal />
    </div>
  );
}

// =============================================================================
// EXIT INTENT MODAL — desktop only, triggers on mouse leaving viewport top
// =============================================================================
function ExitIntentModal() {
  const [open, setOpen] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (sessionStorage.getItem("exit_intent_shown") === "1") {
      setDismissed(true);
      return;
    }
    const isMobile = window.matchMedia("(max-width: 767px)").matches;
    if (isMobile) return;

    const onMouseLeave = (e: MouseEvent) => {
      if (e.clientY <= 0 && !dismissed) {
        setOpen(true);
        setDismissed(true);
        sessionStorage.setItem("exit_intent_shown", "1");
      }
    };
    document.addEventListener("mouseleave", onMouseLeave);
    return () => document.removeEventListener("mouseleave", onMouseLeave);
  }, [dismissed]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-5 bg-neutral-950/70 backdrop-blur-sm"
      onClick={() => setOpen(false)}
    >
      <div
        className="relative bg-white rounded-3xl max-w-md w-full shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={() => setOpen(false)}
          className="absolute top-4 right-4 w-8 h-8 rounded-full bg-neutral-100 hover:bg-neutral-200 flex items-center justify-center text-neutral-500 transition-colors z-10"
          aria-label="Fechar"
        >
          <X size={16} strokeWidth={2.5} />
        </button>

        <div className="bg-gradient-to-br from-emerald-500 to-emerald-700 px-7 pt-8 pb-6 text-white">
          <div className="inline-flex items-center gap-1.5 bg-white/20 text-white text-[10px] font-bold uppercase tracking-[0.2em] px-2.5 py-1 rounded-full mb-4">
            <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
            Espera!
          </div>
          <h3 className="text-2xl md:text-3xl font-bold tracking-tight leading-tight mb-2">
            Antes de ir embora...
          </h3>
          <p className="text-sm text-emerald-50 leading-relaxed">
            Seu concorrente acabou de mandar proposta bonita pro cliente que você perdeu no zap. Bora virar o jogo?
          </p>
        </div>

        <div className="p-7">
          <ul className="space-y-2.5 mb-6">
            {[
              "7 dias de garantia total — zero risco",
              "R$97/mês (paga com 1 serviço fechado)",
              "Cancele quando quiser, sem multa",
            ].map((f, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-neutral-700">
                <Check size={16} strokeWidth={3} className="text-emerald-600 flex-shrink-0 mt-0.5" />
                <span>{f}</span>
              </li>
            ))}
          </ul>

          <Link
            to={CTA_URL}
            onClick={() => setOpen(false)}
            className="group block w-full py-3.5 text-center rounded-full bg-emerald-500 hover:bg-emerald-600 text-white font-bold shadow-lg shadow-emerald-500/30 transition-all"
          >
            <span className="inline-flex items-center gap-2">
              Quero começar agora
              <ArrowRight size={16} className="transition-transform group-hover:translate-x-0.5" />
            </span>
          </Link>

          <button
            onClick={() => setOpen(false)}
            className="mt-3 w-full text-center text-xs text-neutral-500 hover:text-neutral-700 transition-colors"
          >
            Não, prefiro continuar perdendo cliente
          </button>
        </div>
      </div>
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
        className="flex items-center justify-between gap-2 w-full pl-5 pr-2 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white font-bold rounded-full shadow-lg shadow-emerald-500/30 transition-all"
      >
        <span className="flex flex-col items-start leading-tight">
          <span className="text-sm">Começar por R$97/mês</span>
          <span className="text-[10px] font-normal opacity-90">Garantia 7 dias · Cancele quando quiser</span>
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
            className="inline-flex items-center gap-1.5 pl-4 pr-3 py-2 text-sm font-semibold text-white bg-neutral-950 hover:bg-neutral-800 rounded-full transition-all"
          >
            Começar
            <div className="w-5 h-5 rounded-full bg-emerald-500 flex items-center justify-center">
              <ArrowRight size={12} strokeWidth={3} />
            </div>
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
    <section className="relative pt-32 md:pt-36 pb-12 md:pb-16 overflow-hidden">
      {/* Backdrop: soft green glow */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_50%_40%_at_50%_30%,rgba(16,185,129,0.12),transparent)] pointer-events-none" />
      {/* Grid texture */}
      <div
        className="absolute inset-0 opacity-[0.35] pointer-events-none"
        style={{
          backgroundImage: `linear-gradient(rgba(0,0,0,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(0,0,0,0.04) 1px, transparent 1px)`,
          backgroundSize: "64px 64px",
          maskImage: "radial-gradient(ellipse at center, black 30%, transparent 70%)",
        }}
      />

      <div className="relative max-w-5xl mx-auto px-5 sm:px-6">
        {/* Pill indicator */}
        <div className="flex justify-center mb-8">
          <div className="inline-flex items-center gap-2 bg-white border border-neutral-200 rounded-full pl-1.5 pr-3 py-1 shadow-sm">
            <span className="inline-flex items-center gap-1 bg-emerald-500 text-white text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full">
              Novo
            </span>
            <span className="text-xs text-neutral-700 font-medium">
              Pra paisagistas que cansaram do WhatsApp
            </span>
          </div>
        </div>

        {/* Main headline — huge, editorial */}
        <h1 className="relative text-center font-semibold tracking-[-0.045em] leading-[0.95] text-neutral-950 mb-6">
          <span className="block text-[2.75rem] sm:text-6xl md:text-7xl lg:text-[6rem]">
            Feche <span className="relative inline-block">
              <span className="relative z-10">o triplo</span>
              {/* Underline drawn */}
              <svg
                className="absolute -bottom-1 md:-bottom-2 left-0 w-full h-2.5 md:h-4 text-emerald-500"
                viewBox="0 0 300 16"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <path
                  d="M 3 10 Q 80 2 150 8 T 297 10"
                  stroke="currentColor"
                  strokeWidth="4"
                  fill="none"
                  strokeLinecap="round"
                />
              </svg>
            </span>.
          </span>
          <span className="block mt-2 text-[2.25rem] sm:text-5xl md:text-6xl lg:text-[5rem] text-neutral-400 font-normal">
            Em 3 minutos.
          </span>
        </h1>

        {/* Sub */}
        <p className="text-center text-base md:text-xl text-neutral-600 max-w-2xl mx-auto leading-relaxed mb-10">
          500+ empresas de paisagismo e floricultura trocaram orçamento bagunçado no zap por <strong className="text-neutral-900 font-semibold">proposta profissional que fecha no mesmo dia</strong>.
        </p>

        {/* CTA cluster */}
        <div className="flex flex-col items-center gap-4 mb-14">
          <Link
            to={CTA_URL}
            className="group relative inline-flex items-center gap-2.5 pl-6 pr-2 py-2 bg-neutral-950 hover:bg-emerald-500 text-white font-semibold rounded-full transition-all duration-300 shadow-[0_8px_28px_-8px_rgba(0,0,0,0.3)] hover:shadow-[0_12px_36px_-8px_rgba(16,185,129,0.5)] hover:-translate-y-0.5 text-base"
          >
            <span>Quero começar agora</span>
            <div className="w-10 h-10 rounded-full bg-emerald-500 group-hover:bg-white flex items-center justify-center transition-colors">
              <ArrowRight size={16} strokeWidth={2.5} className="text-white group-hover:text-emerald-500 transition-colors" />
            </div>
          </Link>

          <div className="flex items-center gap-2 text-xs text-neutral-500">
            <div className="flex items-center gap-1">
              <Check size={12} className="text-emerald-500" strokeWidth={3} />
              <span>R$97/mês</span>
            </div>
            <span className="text-neutral-300">·</span>
            <div className="flex items-center gap-1">
              <Check size={12} className="text-emerald-500" strokeWidth={3} />
              <span>Garantia 7 dias</span>
            </div>
            <span className="text-neutral-300">·</span>
            <div className="flex items-center gap-1">
              <Check size={12} className="text-emerald-500" strokeWidth={3} />
              <span>Cancele quando quiser</span>
            </div>
          </div>
        </div>

        {/* VSL — hero visual */}
        <div className="relative max-w-3xl mx-auto group">
          {/* Floating badges */}
          <div className="absolute -left-2 md:-left-8 top-8 z-10 hidden sm:block rotate-[-6deg]">
            <div className="bg-white border border-neutral-200 rounded-xl p-3 shadow-xl">
              <p className="text-[10px] uppercase tracking-wider text-neutral-500 font-semibold">Taxa fechamento</p>
              <p className="text-2xl font-bold text-emerald-600 tabular-nums">45%</p>
            </div>
          </div>
          <div className="absolute -right-2 md:-right-8 bottom-12 z-10 hidden sm:block rotate-[4deg]">
            <div className="bg-neutral-950 text-white rounded-xl p-3 shadow-xl">
              <p className="text-[10px] uppercase tracking-wider text-neutral-400 font-semibold">Faturamento médio</p>
              <p className="text-2xl font-bold text-emerald-400 tabular-nums">+R$11k</p>
            </div>
          </div>

          {/* Glow ring */}
          <div className="absolute -inset-6 bg-gradient-to-r from-emerald-500/20 via-emerald-400/30 to-emerald-500/20 blur-3xl opacity-60 group-hover:opacity-80 transition-opacity" />

          <a
            href="#como-funciona"
            onClick={(e) => {
              e.preventDefault();
              document.getElementById("como-funciona")?.scrollIntoView({ behavior: "smooth", block: "start" });
            }}
            className="relative aspect-video rounded-3xl overflow-hidden border border-neutral-200 shadow-2xl bg-gradient-to-br from-neutral-950 via-neutral-900 to-neutral-950 cursor-pointer block"
            aria-label="Ver como funciona"
          >
            {/* Animated emerald ring pulse */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="relative">
                <span className="absolute inset-0 rounded-full bg-emerald-500 animate-ping opacity-75" />
                <div className="relative w-20 h-20 md:w-24 md:h-24 rounded-full bg-emerald-500 flex items-center justify-center shadow-2xl group-hover:scale-110 transition-transform">
                  <ArrowDown size={32} className="text-white" strokeWidth={2.5} />
                </div>
              </div>
            </div>

            <div className="absolute bottom-6 left-6 right-6 flex items-end justify-between">
              <div>
                <p className="text-white font-semibold text-sm md:text-base">Veja como funciona</p>
                <p className="text-neutral-400 text-xs mt-0.5">Antes e depois · 1 rolagem</p>
              </div>
              <div className="bg-emerald-500 text-white text-xs font-bold px-2.5 py-1 rounded-md uppercase tracking-wider">Preview</div>
            </div>
          </a>
        </div>

        {/* Scroll hint */}
        <div className="mt-12 flex flex-col items-center gap-2 text-neutral-400">
          <p className="text-[10px] uppercase tracking-[0.2em] font-semibold">Veja o quanto tá perdendo</p>
          <ArrowDown size={16} className="animate-bounce" />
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
    { initials: "CO", gradient: "from-emerald-500 to-emerald-700" },
    { initials: "AF", gradient: "from-amber-500 to-orange-600" },
    { initials: "JM", gradient: "from-sky-500 to-blue-600" },
    { initials: "MS", gradient: "from-rose-500 to-pink-600" },
    { initials: "RL", gradient: "from-violet-500 to-purple-600" },
  ];

  return (
    <section className="py-10 md:py-14 border-y border-neutral-200 bg-neutral-50/60">
      <div className="max-w-5xl mx-auto px-5 sm:px-6">
        <div className="flex flex-col items-center gap-3 mb-8">
          <div className="flex items-center -space-x-2">
            {avatars.map((a, i) => (
              <div
                key={i}
                className={`w-9 h-9 rounded-full bg-gradient-to-br ${a.gradient} border-2 border-white flex items-center justify-center text-white text-[10px] font-bold shadow-sm`}
              >
                {a.initials}
              </div>
            ))}
            <div className="w-9 h-9 rounded-full bg-neutral-900 border-2 border-white flex items-center justify-center text-white text-[10px] font-bold shadow-sm">
              +500
            </div>
          </div>
          <p className="text-center text-[10px] md:text-xs font-semibold uppercase tracking-[0.2em] text-neutral-500">
            Paisagistas e floricultores que já fecham mais
          </p>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-y-6 gap-x-4 items-center">
          <TrustStat value="+R$2M" label="em propostas aprovadas" />
          <TrustStat value="45%" label="taxa de fechamento" highlight />
          <TrustStat value="3 min" label="pra montar proposta" />
          <TrustStat value="4.9/5" label="avaliação média" />
        </div>
      </div>
    </section>
  );
}

function TrustStat({ value, label, highlight = false }: { value: string; label: string; highlight?: boolean }) {
  return (
    <div className="text-center">
      <p className={`text-3xl md:text-4xl font-bold tabular-nums tracking-tight ${highlight ? "text-emerald-600" : "text-neutral-950"}`}>
        {value}
      </p>
      <p className="text-xs md:text-sm text-neutral-500 mt-0.5">{label}</p>
    </div>
  );
}

// =============================================================================
// PAIN MATH — Big number as hero, receipt style
// =============================================================================
function PainMath() {
  return (
    <section className="py-20 md:py-32 bg-white relative">
      <div className="max-w-5xl mx-auto px-5 sm:px-6">
        <div className="grid md:grid-cols-[1fr,1.2fr] gap-10 md:gap-16 items-center">
          {/* Left: Big number statement */}
          <div>
            <p className="text-[11px] font-semibold text-red-500 uppercase tracking-[0.2em] mb-4">
              → O que o WhatsApp te custa
            </p>
            <h2 className="font-semibold tracking-[-0.04em] leading-[0.95] mb-6">
              <span className="block text-3xl md:text-5xl text-neutral-950">Você perde</span>
              <span className="block text-[4rem] md:text-[7rem] text-red-500 tabular-nums leading-[0.9] my-2">
                R$14k
              </span>
              <span className="block text-3xl md:text-5xl text-neutral-950">por mês.</span>
              <span className="block text-3xl md:text-5xl text-neutral-400 font-normal mt-1">Sem parar.</span>
            </h2>
            <p className="text-base md:text-lg text-neutral-600 leading-relaxed max-w-md">
              E não é culpa do seu trabalho. É culpa do <strong className="text-neutral-900">jeito que você apresenta o preço</strong>.
            </p>
          </div>

          {/* Right: Receipt visual */}
          <div className="relative">
            <div className="absolute -inset-4 bg-red-500/5 blur-3xl rounded-full" />
            <div className="relative bg-white border border-neutral-200 rounded-2xl shadow-xl overflow-hidden">
              <div className="bg-neutral-950 text-white px-5 py-3 flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wider">Extrato do prejuízo</p>
                <p className="text-[10px] text-neutral-400">Este mês</p>
              </div>
              <div className="p-5 md:p-6 divide-y divide-neutral-100">
                <ReceiptRow label="Orçamentos enviados" value="10" />
                <ReceiptRow label="Fechados no WhatsApp" sub="~15% dos casos" value="2" muted />
                <ReceiptRow label="Fechariam com Jardinei" sub="~45% taxa de fechamento" value="5" emerald />
                <div className="pt-4 pb-1 flex items-start justify-between gap-4">
                  <div>
                    <p className="text-sm font-bold text-neutral-950">Serviços perdidos</p>
                    <p className="text-[11px] text-neutral-500 mt-0.5">3 × R$ 4.800 ticket médio</p>
                  </div>
                  <span className="text-2xl md:text-3xl font-bold text-red-500 tabular-nums">-R$14.4k</span>
                </div>
              </div>
              <div className="bg-red-50 px-5 py-3 border-t border-red-100 text-center">
                <p className="text-xs font-semibold text-red-700">
                  ↑ Isso é todo mês. Ano inteiro: <span className="tabular-nums">R$ 172.800</span>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function ReceiptRow({ label, sub, value, muted = false, emerald = false }: { label: string; sub?: string; value: string; muted?: boolean; emerald?: boolean }) {
  return (
    <div className="py-3.5 flex items-start justify-between gap-4">
      <div>
        <p className={`text-sm ${muted ? "text-neutral-500" : "text-neutral-800"}`}>{label}</p>
        {sub && <p className="text-[11px] text-neutral-400 mt-0.5">{sub}</p>}
      </div>
      <span className={`text-xl font-bold tabular-nums ${emerald ? "text-emerald-600" : muted ? "text-neutral-500" : "text-neutral-950"}`}>{value}</span>
    </div>
  );
}

// =============================================================================
// TRANSFORMATION — Asymmetric, bolder contrast
// =============================================================================
function Transformation() {
  return (
    <section id="como-funciona" className="py-20 md:py-32 bg-neutral-950 text-white relative overflow-hidden scroll-mt-20">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_50%_40%_at_50%_30%,rgba(16,185,129,0.08),transparent)] pointer-events-none" />

      <div className="relative max-w-6xl mx-auto px-5 sm:px-6">
        {/* Section header */}
        <div className="max-w-2xl mx-auto text-center mb-12 md:mb-16">
          <p className="text-[11px] font-semibold text-emerald-400 uppercase tracking-[0.2em] mb-4">
            Mesmo jardim. Mesmo preço.
          </p>
          <h2 className="font-semibold tracking-[-0.035em] leading-[1.05] text-4xl md:text-6xl mb-4">
            O que muda quando{" "}
            <span className="text-emerald-400">o cliente abre o link?</span>
          </h2>
        </div>

        {/* Asymmetric comparison */}
        <div className="grid md:grid-cols-[1fr,1.3fr] gap-6 md:gap-10 items-center">
          {/* BEFORE — smaller, muted */}
          <div className="relative md:scale-95 md:opacity-70 md:hover:opacity-90 transition-opacity">
            <div className="absolute -top-3 left-5 z-10">
              <div className="inline-flex items-center gap-1.5 bg-red-500 text-white text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-full">
                <X size={10} strokeWidth={3} />
                Antes
              </div>
            </div>
            <div className="bg-[#e5ddd5] rounded-2xl overflow-hidden shadow-xl">
              <div className="bg-[#075e54] text-white px-4 py-2.5 flex items-center gap-2">
                <div className="w-7 h-7 rounded-full bg-neutral-300 flex items-center justify-center text-neutral-600 text-[10px] font-bold">RS</div>
                <div className="text-[11px] font-semibold">Rafaela</div>
              </div>
              <div className="p-3 space-y-1.5 min-h-[180px]">
                <Bubble from="client" text="oi, quanto pra jardim?" time="14:32" />
                <Bubble from="me" text={"1500 reais\ngrama e umas plantas\n300 pix agora"} time="14:45" />
                <Bubble from="client" text="ah, vou pensar" time="15:02" />
              </div>
              <div className="bg-red-50 px-4 py-2 flex items-center justify-center gap-1.5">
                <X size={11} className="text-red-600" strokeWidth={3} />
                <p className="text-[11px] text-red-700 font-bold">Cliente sumiu · 3 dias</p>
              </div>
            </div>
          </div>

          {/* AFTER — dominant */}
          <div className="relative">
            <div className="absolute -top-3 left-5 z-10">
              <div className="inline-flex items-center gap-1.5 bg-emerald-500 text-white text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-full shadow-lg shadow-emerald-500/50">
                <Check size={10} strokeWidth={3} />
                Depois
              </div>
            </div>
            {/* Glow */}
            <div className="absolute -inset-4 bg-emerald-500/10 blur-3xl rounded-full" />
            <div className="relative bg-white rounded-2xl overflow-hidden shadow-2xl">
              <div className="bg-gradient-to-r from-emerald-500 to-emerald-600 text-white px-4 py-3 flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center text-sm font-bold">J</div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold">Proposta #0042</p>
                  <p className="text-[11px] text-emerald-100">Rafaela Santos</p>
                </div>
                <div className="bg-white/20 rounded-full px-2 py-0.5 text-[9px] font-bold">PRO</div>
              </div>
              <div className="p-4 space-y-2 text-neutral-900">
                {[
                  { name: "Implantação de Jardim", price: "R$ 1.800" },
                  { name: "Grama Esmeralda · 50m²", price: "R$ 750" },
                  { name: "Guaimbé · 4 un", price: "R$ 320" },
                ].map((it, i) => (
                  <div key={i} className="flex items-center justify-between bg-neutral-50 rounded-lg px-3 py-2.5">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-md bg-gradient-to-br from-emerald-100 to-emerald-50" />
                      <span className="text-xs font-medium text-neutral-800">{it.name}</span>
                    </div>
                    <span className="text-xs font-bold tabular-nums">{it.price}</span>
                  </div>
                ))}
                <div className="bg-gradient-to-r from-emerald-500 to-emerald-600 rounded-xl p-3.5 flex items-center justify-between text-white">
                  <span className="text-xs opacity-90 font-medium">Total</span>
                  <span className="text-2xl font-bold tabular-nums">R$ 2.870</span>
                </div>
                <div className="bg-emerald-500 text-white rounded-xl py-3 flex items-center justify-center gap-2 text-sm font-bold shadow-lg shadow-emerald-500/30">
                  <Check size={16} strokeWidth={3} />
                  Aprovar proposta
                </div>
              </div>
              <div className="bg-emerald-50 px-4 py-2 flex items-center justify-center gap-1.5">
                <Check size={11} className="text-emerald-700" strokeWidth={3} />
                <p className="text-[11px] text-emerald-700 font-bold">Aprovado · 2 horas</p>
              </div>
            </div>
          </div>
        </div>

        {/* Stat diff */}
        <div className="mt-16 md:mt-20 max-w-3xl mx-auto">
          <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-3xl p-8 md:p-10">
            <div className="grid grid-cols-3 gap-4 items-center">
              <div className="text-center">
                <p className="text-[10px] uppercase tracking-[0.2em] text-neutral-500 mb-2 font-semibold">WhatsApp</p>
                <p className="text-5xl md:text-7xl font-bold text-red-400 tabular-nums">15<span className="text-2xl md:text-4xl">%</span></p>
                <p className="text-xs text-neutral-500 mt-1">fecha</p>
              </div>
              <div className="flex flex-col items-center gap-2">
                <ArrowRight size={28} className="text-emerald-400" />
                <p className="text-[10px] uppercase tracking-wider text-neutral-600 text-center">3x<br />mais</p>
              </div>
              <div className="text-center">
                <p className="text-[10px] uppercase tracking-[0.2em] text-emerald-400 mb-2 font-semibold">Jardinei</p>
                <p className="text-5xl md:text-7xl font-bold text-emerald-400 tabular-nums">45<span className="text-2xl md:text-4xl">%</span></p>
                <p className="text-xs text-neutral-500 mt-1">fecha</p>
              </div>
            </div>
            <p className="text-center text-xs text-neutral-500 mt-6">
              Dados dos clientes Jardinei · últimos 12 meses
            </p>
          </div>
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
    "Você faz jardim, paisagismo, floricultura ou manutenção verde",
    "Você perde orçamento no WhatsApp por falta de jeito profissional",
    "Você quer cobrar mais caro sem precisar baixar o preço",
    "Você tá cansado de cliente sumir depois do orçamento",
    "Você quer parar de digitar preço no zap toda hora",
  ];
  const notFits = [
    "Você não quer se profissionalizar e acha que tá bom do jeito que tá",
    "Você acha que áudio de 3 minutos resolve um orçamento de R$5 mil",
    "Você já fecha 80%+ do que manda (aí sim, parabéns)",
    "Você não atende clientes — só revende produto no balcão",
  ];

  return (
    <section className="py-20 md:py-28 bg-white">
      <div className="max-w-5xl mx-auto px-5 sm:px-6">
        <div className="max-w-2xl mx-auto text-center mb-12 md:mb-14">
          <p className="text-[11px] font-semibold text-emerald-600 uppercase tracking-[0.2em] mb-4">
            Não é pra todo mundo
          </p>
          <h2 className="font-semibold tracking-[-0.035em] leading-[1.05] text-4xl md:text-5xl text-neutral-950">
            Jardinei é pra você se...
          </h2>
        </div>

        <div className="grid md:grid-cols-2 gap-5 md:gap-6">
          {/* Fits */}
          <div className="relative bg-gradient-to-br from-emerald-50 to-white border-2 border-emerald-200 rounded-3xl p-7 md:p-8">
            <div className="flex items-center gap-2 mb-6">
              <div className="w-9 h-9 rounded-full bg-emerald-500 flex items-center justify-center shadow-lg shadow-emerald-500/30">
                <Check size={18} strokeWidth={3} className="text-white" />
              </div>
              <p className="text-sm font-bold text-emerald-700 uppercase tracking-wider">Pra você se</p>
            </div>
            <ul className="space-y-3.5">
              {fits.map((f, i) => (
                <li key={i} className="flex items-start gap-3 text-sm md:text-base text-neutral-800 leading-relaxed">
                  <Check size={16} strokeWidth={3} className="text-emerald-600 flex-shrink-0 mt-1" />
                  <span>{f}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Not fits */}
          <div className="relative bg-neutral-50 border-2 border-neutral-200 rounded-3xl p-7 md:p-8">
            <div className="flex items-center gap-2 mb-6">
              <div className="w-9 h-9 rounded-full bg-neutral-300 flex items-center justify-center">
                <X size={18} strokeWidth={3} className="text-neutral-600" />
              </div>
              <p className="text-sm font-bold text-neutral-500 uppercase tracking-wider">Não é pra você se</p>
            </div>
            <ul className="space-y-3.5">
              {notFits.map((f, i) => (
                <li key={i} className="flex items-start gap-3 text-sm md:text-base text-neutral-500 leading-relaxed">
                  <X size={16} strokeWidth={3} className="text-neutral-400 flex-shrink-0 mt-1" />
                  <span>{f}</span>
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
    <section className="py-20 md:py-32 bg-white relative overflow-hidden">
      <div className="max-w-4xl mx-auto px-5 sm:px-6">
        <div className="text-center mb-14 md:mb-20">
          <p className="text-[11px] font-semibold text-emerald-600 uppercase tracking-[0.2em] mb-4">
            → Em 3 movimentos
          </p>
          <h2 className="font-semibold tracking-[-0.035em] leading-[1.05] text-4xl md:text-6xl text-neutral-950">
            Do <span className="line-through text-neutral-400 decoration-red-400 decoration-4">WhatsApp bagunçado</span>
            <br />
            pro <span className="text-emerald-600">fechamento na hora</span>.
          </h2>
        </div>

        {/* Timeline */}
        <div className="relative">
          {/* Vertical line — desktop only */}
          <div className="hidden md:block absolute left-[27px] top-6 bottom-6 w-px bg-gradient-to-b from-emerald-500 via-emerald-400 to-emerald-200" />

          <div className="space-y-6 md:space-y-10">
            {steps.map((s, i) => (
              <div key={s.n} className="relative flex gap-5 md:gap-8 items-start group">
                {/* Number badge */}
                <div className="flex-shrink-0 relative">
                  <div className="w-14 h-14 rounded-2xl bg-neutral-950 group-hover:bg-emerald-500 transition-colors flex items-center justify-center text-white font-bold text-sm shadow-lg">
                    {s.n}
                  </div>
                  {i === steps.length - 1 && (
                    <div className="absolute -inset-1 rounded-2xl border-2 border-emerald-500/50 animate-pulse" />
                  )}
                </div>

                {/* Content */}
                <div className="flex-1 pb-4 md:pb-6">
                  <div className="flex items-center gap-3 mb-1.5">
                    <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-[0.15em] bg-emerald-50 px-2 py-0.5 rounded-full">
                      {s.time}
                    </span>
                  </div>
                  <h3 className="text-xl md:text-2xl font-semibold text-neutral-950 tracking-tight mb-2">{s.title}</h3>
                  <p className="text-sm md:text-base text-neutral-600 leading-relaxed max-w-md">{s.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Inline CTA */}
        <div className="mt-14 md:mt-16 text-center">
          <Link
            to={CTA_URL}
            className="inline-flex items-center gap-2 px-6 py-3.5 bg-emerald-500 hover:bg-emerald-600 text-white font-semibold rounded-full transition-all shadow-lg shadow-emerald-500/25 hover:-translate-y-0.5"
          >
            Quero entrar no passo 01
            <ArrowRight size={16} />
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
    <section className="py-20 md:py-32 bg-neutral-50 relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_50%_40%_at_50%_30%,rgba(16,185,129,0.06),transparent)] pointer-events-none" />

      <div className="relative max-w-6xl mx-auto px-5 sm:px-6">
        <div className="max-w-2xl mx-auto text-center mb-12 md:mb-16">
          <p className="text-[11px] font-semibold text-emerald-600 uppercase tracking-[0.2em] mb-4">
            Como é por dentro
          </p>
          <h2 className="font-semibold tracking-[-0.035em] leading-[1.05] text-4xl md:text-6xl text-neutral-950">
            Bonito. Simples. <span className="text-emerald-600">Seu cliente vê.</span>
          </h2>
          <p className="mt-5 text-base md:text-lg text-neutral-600">
            3 telas. Sem curso, sem tutorial. Clica e usa.
          </p>
        </div>

        {/* Tabs */}
        <div className="flex justify-center mb-8 md:mb-10">
          <div className="inline-flex items-center gap-1 bg-white border border-neutral-200 rounded-full p-1 shadow-sm">
            {[
              { id: "dashboard" as const, label: "Painel" },
              { id: "editor" as const, label: "Editor" },
              { id: "proposta" as const, label: "O que o cliente vê" },
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`px-4 md:px-5 py-2 text-xs md:text-sm font-semibold rounded-full transition-all ${
                  tab === t.id
                    ? "bg-neutral-950 text-white shadow-md"
                    : "text-neutral-600 hover:text-neutral-900"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {/* Mockup */}
        <div className="relative max-w-5xl mx-auto">
          <div className="absolute -inset-8 bg-gradient-to-r from-emerald-500/10 via-emerald-400/15 to-emerald-500/10 blur-3xl opacity-60" />
          <div className="relative bg-white border border-neutral-200 rounded-2xl shadow-2xl overflow-hidden">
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
              { cliente: "Rafaela Santos", valor: "R$ 2.870", status: "Aprovado", statusColor: "bg-emerald-100 text-emerald-700" },
              { cliente: "Marcos Silva", valor: "R$ 4.200", status: "Visto", statusColor: "bg-blue-100 text-blue-700" },
              { cliente: "Cond. Jardim Sul", valor: "R$ 12.5k", status: "Enviado", statusColor: "bg-amber-100 text-amber-700" },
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
            <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-full bg-amber-100 text-amber-700">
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
    <div className="bg-gradient-to-b from-neutral-50 to-white p-6 md:p-10">
      <div className="max-w-md mx-auto bg-white rounded-2xl shadow-xl overflow-hidden border border-neutral-200">
        <div className="bg-gradient-to-r from-emerald-500 to-emerald-700 text-white px-5 py-5">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
              <Leaf size={20} />
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-wider opacity-80">Proposta de</p>
              <p className="text-sm font-bold">Carlos Paisagismo</p>
            </div>
          </div>
          <p className="text-[11px] opacity-80">Para</p>
          <p className="text-lg font-bold">Rafaela Santos</p>
        </div>

        <div className="p-5 space-y-2.5">
          {[
            { name: "Implantação de Jardim", desc: "Preparo do solo, plantio e irrigação", price: "R$ 1.800" },
            { name: "Grama Esmeralda · 50m²", desc: "Incluso plantio e nivelamento", price: "R$ 750" },
            { name: "Guaimbé · 4 unidades", desc: "Mudas adultas, altura 1.2m", price: "R$ 320" },
          ].map((it, i) => (
            <div key={i} className="bg-neutral-50 rounded-xl p-3">
              <div className="flex items-start justify-between gap-3">
                <div className="flex gap-2.5 flex-1 min-w-0">
                  <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-emerald-100 to-emerald-50 flex-shrink-0" />
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-neutral-900">{it.name}</p>
                    <p className="text-[10px] text-neutral-500 leading-snug mt-0.5">{it.desc}</p>
                  </div>
                </div>
                <p className="text-xs font-bold tabular-nums text-neutral-900 flex-shrink-0">{it.price}</p>
              </div>
            </div>
          ))}

          <div className="bg-gradient-to-r from-emerald-500 to-emerald-700 rounded-xl p-4 flex items-center justify-between text-white mt-4">
            <span className="text-xs opacity-90 font-medium">Total do investimento</span>
            <span className="text-2xl font-bold tabular-nums">R$ 2.870</span>
          </div>

          <button className="w-full py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-sm shadow-lg shadow-emerald-500/30 flex items-center justify-center gap-2 mt-3">
            <Check size={16} strokeWidth={3} />
            Aprovar proposta
          </button>
          <p className="text-[10px] text-center text-neutral-500">
            Ao aprovar, Carlos recebe notificação na hora
          </p>
        </div>
      </div>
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
    <section className="py-20 md:py-32 bg-gradient-to-b from-white to-neutral-50">
      <div className="max-w-6xl mx-auto px-5 sm:px-6">
        <div className="max-w-2xl mb-12 md:mb-16">
          <p className="text-[11px] font-semibold text-emerald-600 uppercase tracking-[0.2em] mb-4">
            Dinheiro real, gente real
          </p>
          <h2 className="font-semibold tracking-[-0.035em] leading-[1.05] text-4xl md:text-6xl text-neutral-950">
            O que os paisagistas <br className="hidden md:block" /><span className="text-emerald-600 italic">estão fazendo</span> com Jardinei.
          </h2>
        </div>

        <div className="grid md:grid-cols-3 gap-5">
          {testimonials.map((t, i) => (
            <div
              key={i}
              className={`group relative bg-white border border-neutral-200 rounded-3xl p-7 md:p-8 hover:border-emerald-300 hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 ${i === 1 ? "md:mt-8" : ""}`}
            >
              {/* Big quote mark */}
              <div className="absolute top-4 right-5 text-7xl font-serif text-neutral-100 group-hover:text-emerald-100 transition-colors leading-none select-none">
                "
              </div>

              <div className="relative">
                <p className="text-2xl md:text-3xl font-bold tracking-tight text-emerald-600 mb-4 leading-[1.1]">
                  {t.pullquote}
                </p>

                <p className="text-sm text-neutral-700 leading-relaxed mb-6">
                  {t.text}
                </p>

                <div className="flex items-center gap-3 pt-5 border-t border-neutral-100">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-500 to-emerald-600 flex items-center justify-center text-white text-xs font-semibold">
                    {t.initials}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-neutral-950">{t.name}</p>
                    <p className="text-xs text-neutral-500">{t.role}</p>
                  </div>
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
    <section id="precos" className="py-20 md:py-32 bg-neutral-50">
      <div className="max-w-5xl mx-auto px-5 sm:px-6">
        <div className="text-center max-w-2xl mx-auto mb-12 md:mb-14">
          <p className="text-[11px] font-semibold text-emerald-600 uppercase tracking-[0.2em] mb-4">
            Um almoço por semana
          </p>
          <h2 className="font-semibold tracking-[-0.035em] leading-[1.05] text-4xl md:text-6xl text-neutral-950 mb-5">
            Paga-se com <span className="text-emerald-600">1 serviço</span>. <br />
            Fecha muito mais.
          </h2>
          <p className="text-base md:text-lg text-neutral-600 leading-relaxed">
            R$97/mês é o preço de um almoço por semana. Recusar é pagar pra perder dinheiro.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-5 max-w-3xl mx-auto">
          {/* Mensal — simple */}
          <div className="relative bg-white border border-neutral-200 rounded-3xl p-7 md:p-8 flex flex-col">
            <div className="mb-6">
              <p className="text-sm font-semibold text-neutral-500 uppercase tracking-[0.15em] mb-1">Mensal</p>
              <p className="text-xs text-neutral-500">Sem fidelidade, cancele quando quiser</p>
            </div>

            <div className="flex items-baseline gap-1 mb-6">
              <span className="text-xs text-neutral-500">R$</span>
              <span className="text-5xl md:text-6xl font-bold tabular-nums tracking-tight">97</span>
              <span className="text-sm text-neutral-500">/mês</span>
            </div>

            <ul className="space-y-3 mb-7 flex-1">
              {[
                "Propostas ilimitadas",
                "Sua marca em cada orçamento",
                "Catálogo com 800+ plantas",
                "Cliente aprova pelo celular",
                "Notificação quando abrir",
              ].map((f, i) => (
                <li key={i} className="flex items-start gap-2.5 text-sm text-neutral-700">
                  <div className="w-5 h-5 rounded-full bg-emerald-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <Check size={12} className="text-emerald-600" strokeWidth={3} />
                  </div>
                  {f}
                </li>
              ))}
            </ul>

            <Link
              to="/checkout?plan=essential"
              className="block w-full py-3.5 text-center rounded-full text-sm font-semibold bg-neutral-950 hover:bg-neutral-800 text-white transition-all"
            >
              Assinar Mensal
            </Link>
          </div>

          {/* Anual — premium with animated border */}
          <div className="relative">
            {/* Gradient border animation */}
            <div className="absolute -inset-px rounded-3xl bg-gradient-to-br from-emerald-400 via-emerald-500 to-emerald-700 opacity-80" />

            <div className="relative bg-white rounded-3xl p-7 md:p-8 flex flex-col">
              {/* Badge */}
              <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                <div className="inline-flex items-center gap-1 bg-neutral-950 text-white text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-full">
                  Mais escolhido
                </div>
              </div>

              <div className="mb-6">
                <p className="text-sm font-bold text-emerald-600 uppercase tracking-[0.15em] mb-1">Anual</p>
                <p className="text-xs text-neutral-500">Economia de R$ 360 vs mensal</p>
              </div>

              <div className="mb-6">
                <div className="flex items-baseline gap-1 mb-1">
                  <span className="text-xs text-neutral-500">R$</span>
                  <span className="text-5xl md:text-6xl font-bold tabular-nums tracking-tight">67</span>
                  <span className="text-sm text-neutral-500">/mês</span>
                </div>
                <p className="text-xs text-neutral-500">
                  R$ 804/ano · <span className="line-through">R$ 1.164</span>
                </p>
              </div>

              <ul className="space-y-3 mb-7 flex-1">
                {[
                  "Tudo do Mensal",
                  "3 meses grátis vs Mensal",
                  "Suporte prioritário no WhatsApp",
                  "Seu preço trava pra sempre",
                  "1 serviço de R$1.500 paga o ano",
                ].map((f, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-sm text-neutral-700">
                    <div className="w-5 h-5 rounded-full bg-emerald-500 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <Check size={12} className="text-white" strokeWidth={3} />
                    </div>
                    {f}
                  </li>
                ))}
              </ul>

              <Link
                to="/checkout?plan=pro"
                className="group block w-full py-3.5 text-center rounded-full text-sm font-bold bg-emerald-500 hover:bg-emerald-600 text-white transition-all shadow-lg shadow-emerald-500/30 hover:shadow-xl hover:shadow-emerald-500/40 hover:-translate-y-0.5"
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
        <div className="mt-10 md:mt-12 max-w-3xl mx-auto">
          <div className="relative bg-white border border-emerald-200 rounded-2xl p-5 md:p-6 flex items-center gap-4 md:gap-5 shadow-sm overflow-hidden">
            {/* Seal */}
            <div className="flex-shrink-0 relative">
              <div className="w-16 h-16 md:w-20 md:h-20 rounded-full bg-emerald-500 flex items-center justify-center shadow-lg">
                <div className="text-center">
                  <p className="text-white text-[9px] font-bold leading-none uppercase tracking-wider">7 dias</p>
                  <p className="text-white text-[8px] font-semibold leading-none mt-0.5 opacity-90">Garantia</p>
                </div>
              </div>
              <div className="absolute -inset-1 rounded-full border-2 border-dashed border-emerald-500/30 animate-[spin_20s_linear_infinite]" />
            </div>
            <div className="flex-1">
              <p className="text-base md:text-lg font-bold text-neutral-950 mb-1">Risco zero — garantia de 7 dias</p>
              <p className="text-xs md:text-sm text-neutral-600 leading-relaxed">
                Se não gostar, devolvemos 100% do valor no Pix em até 24h. Sem perguntas. Sem ligação. Sem retenção.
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
      a: "Funciona em cima dele. Você monta a proposta no Jardinei e manda o LINK pelo WhatsApp. O cliente clica, vê proposta bonita, aprova. Zap continua sendo seu canal — só que agora com arma pesada.",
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
    <section className="py-20 md:py-28 bg-white">
      <div className="max-w-3xl mx-auto px-5 sm:px-6">
        <div className="mb-12 md:mb-14">
          <p className="text-[11px] font-semibold text-emerald-600 uppercase tracking-[0.2em] mb-4">
            Ainda em dúvida?
          </p>
          <h2 className="font-semibold tracking-[-0.035em] leading-[1.05] text-3xl md:text-5xl text-neutral-950">
            As perguntas que <br className="hidden sm:block" /><span className="text-emerald-600 italic">todo mundo faz</span>.
          </h2>
        </div>

        <div className="space-y-2.5">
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
    <div className={`border-2 rounded-2xl overflow-hidden transition-all ${open ? "border-emerald-500/50 bg-emerald-50/30" : "border-neutral-200 bg-white hover:border-neutral-300"}`}>
      <button
        className="w-full px-5 py-5 flex items-center justify-between gap-4 text-left"
        onClick={() => setOpen((o) => !o)}
      >
        <span className={`font-semibold text-sm md:text-base ${open ? "text-emerald-700" : "text-neutral-950"}`}>{q}</span>
        <div className={`w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center transition-all ${open ? "bg-emerald-500 text-white rotate-180" : "bg-neutral-100 text-neutral-500"}`}>
          <ChevronDown size={16} strokeWidth={2.5} />
        </div>
      </button>
      <div className={`grid transition-all duration-300 ${open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}>
        <div className="overflow-hidden">
          <p className="px-5 pb-5 text-sm md:text-base text-neutral-700 leading-relaxed">{a}</p>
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
    <section className="py-24 md:py-36 bg-neutral-950 text-white relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_50%_50%_at_50%_50%,rgba(16,185,129,0.15),transparent)] pointer-events-none" />
      <div
        className="absolute inset-0 opacity-[0.08] pointer-events-none"
        style={{
          backgroundImage: `linear-gradient(rgba(255,255,255,0.2) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.2) 1px, transparent 1px)`,
          backgroundSize: "64px 64px",
          maskImage: "radial-gradient(ellipse at center, black 40%, transparent 80%)",
        }}
      />

      <div className="relative max-w-4xl mx-auto px-5 sm:px-6 text-center">
        <div className="inline-flex items-center gap-2 bg-red-500/10 border border-red-500/30 text-red-400 text-[11px] font-bold uppercase tracking-[0.2em] px-4 py-1.5 rounded-full mb-8">
          <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
          Enquanto você pensa
        </div>

        <h2 className="font-semibold tracking-[-0.04em] leading-[0.95] text-4xl md:text-7xl mb-8">
          Cada semana parada
          <br />
          <span className="text-red-400 tabular-nums">= R$ 3.600</span>{" "}
          <span className="text-white font-normal italic">no bolso</span>
          <br />
          <span className="text-neutral-400 font-normal italic">do concorrente</span>.
        </h2>

        <p className="text-neutral-400 text-base md:text-xl mb-12 max-w-xl mx-auto leading-relaxed">
          Começa hoje. Em <strong className="text-white">7 dias</strong> sua primeira proposta Jardinei já fechou.
        </p>

        <Link
          to={CTA_URL}
          className="group relative inline-flex items-center gap-3 pl-7 pr-2 py-3 bg-white hover:bg-emerald-500 text-neutral-950 hover:text-white font-bold rounded-full transition-all shadow-[0_20px_60px_-10px_rgba(16,185,129,0.6)] hover:shadow-[0_30px_80px_-10px_rgba(16,185,129,0.7)] hover:-translate-y-1 text-lg md:text-xl"
        >
          <span>Começar agora</span>
          <div className="w-12 h-12 rounded-full bg-neutral-950 group-hover:bg-white flex items-center justify-center transition-colors">
            <ArrowRight size={18} strokeWidth={2.5} className="text-white group-hover:text-emerald-500 transition-colors" />
          </div>
        </Link>

        <p className="text-xs text-neutral-500 mt-6">
          R$97/mês · Garantia 7 dias · Cancele quando quiser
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
