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
  Star,
  ShieldCheck,
} from "lucide-react";
import { motion } from "motion/react";
import { Logo } from "@/components/Logo";
import { Reveal, Stagger, Counter } from "@/components/landing/Motion";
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
        <motion.div
          className="flex justify-center mb-6"
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="inline-flex items-center gap-2 bg-white border border-neutral-200 rounded-full px-3 py-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            <span className="text-[11px] text-neutral-700 font-medium">
              Para paisagistas, jardineiros e floriculturas
            </span>
          </div>
        </motion.div>

        {/* Main headline */}
        <motion.h1
          className="text-center font-semibold tracking-[-0.04em] leading-[1.05] text-neutral-950 mb-5 text-4xl sm:text-5xl md:text-6xl lg:text-7xl max-w-4xl mx-auto"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
        >
          Envie uma proposta profissional de paisagismo em <span className="text-emerald-600">menos de 3 minutos</span>.
        </motion.h1>

        {/* Sub */}
        <motion.p
          className="text-center text-sm md:text-lg text-neutral-600 max-w-2xl mx-auto leading-relaxed mb-8"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
        >
          Escolhe da lista de <strong className="text-neutral-900 font-semibold">800+ plantas</strong>, põe o preço, manda o <strong className="text-neutral-900 font-semibold">link ou o PDF</strong> pelo WhatsApp. Em 3 minutos o cliente tá olhando a proposta no celular dele.
        </motion.p>

        {/* Vídeo VSL (VTurb) dentro do iPhone realista */}
        <motion.div
          className="relative mx-auto mb-10 md:mb-12 mt-2"
          initial={{ opacity: 0, scale: 0.95, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4, ease: [0.22, 1, 0.36, 1] }}
        >
          <VTurbPlayer />
        </motion.div>

        {/* CTA cluster — abaixo do vídeo */}
        <motion.div
          className="flex flex-col items-center gap-3 mb-10"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.65, ease: [0.22, 1, 0.36, 1] }}
        >
          <motion.div whileHover={{ y: -2 }} transition={{ duration: 0.2 }}>
            <Link
              to={CTA_URL}
              className="inline-flex items-center gap-2 px-6 py-3 bg-neutral-950 hover:bg-neutral-800 text-white font-semibold rounded-full transition-colors text-base shadow-md"
            >
              <span>Começar agora</span>
              <ArrowRight size={16} strokeWidth={2.5} />
            </Link>
          </motion.div>

          <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs text-neutral-500">
            <div className="flex items-center gap-1">
              <Check size={12} className="text-emerald-600" strokeWidth={3} />
              <span>R$97/mês</span>
            </div>
            <span className="text-neutral-300 hidden sm:inline">·</span>
            <div className="flex items-center gap-1">
              <Check size={12} className="text-emerald-600" strokeWidth={3} />
              <span>Garantia de 7 dias</span>
            </div>
            <span className="text-neutral-300 hidden sm:inline">·</span>
            <div className="flex items-center gap-1">
              <Check size={12} className="text-emerald-600" strokeWidth={3} />
              <span>Cancele quando quiser</span>
            </div>
          </div>
        </motion.div>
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
    { initials: "AF", bg: "bg-neutral-800" },
    { initials: "JM", bg: "bg-emerald-600" },
    { initials: "RS", bg: "bg-neutral-800" },
    { initials: "PL", bg: "bg-emerald-600" },
  ];

  return (
    <section className="py-8 md:py-12 border-y border-neutral-200 bg-neutral-50/60">
      <div className="max-w-4xl mx-auto px-5 sm:px-6">
        <Reveal direction="up" className="flex flex-col items-center gap-2.5 mb-6">
          <div className="flex items-center -space-x-2">
            {avatars.map((a, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -10 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.5 }}
                transition={{ duration: 0.35, delay: i * 0.06, ease: [0.22, 1, 0.36, 1] }}
                className={`w-8 h-8 rounded-full border-2 border-white flex items-center justify-center text-white text-[10px] font-bold ${a.bg}`}
              >
                {a.initials}
              </motion.div>
            ))}
          </div>
          <p className="text-center text-[10px] md:text-xs font-semibold uppercase tracking-[0.2em] text-neutral-500">
            Paisagistas, jardineiros e floriculturas de todo Brasil
          </p>
        </Reveal>
        <Stagger className="grid grid-cols-3 gap-y-4 gap-x-4 items-center max-w-2xl mx-auto" stagger={0.1}>
          <TrustStatAnimated counter={800} suffix="+" label="espécies no catálogo" highlight />
          <TrustStat value="3 min" label="pra montar proposta" />
          <TrustStat value="12 meses" label="de acesso no Anual" />
        </Stagger>
      </div>
    </section>
  );
}

function TrustStatAnimated({ counter, suffix = "", label, highlight = false }: { counter: number; suffix?: string; label: string; highlight?: boolean }) {
  return (
    <div className="text-center">
      <p className={`text-2xl md:text-3xl font-bold tabular-nums tracking-tight ${highlight ? "text-emerald-600" : "text-neutral-950"}`}>
        <Counter value={counter} suffix={suffix} duration={1} />
      </p>
      <p className="text-[11px] md:text-xs text-neutral-500 mt-0.5 leading-tight">{label}</p>
    </div>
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
// TRANSFORMATION — Asymmetric, bolder contrast
// =============================================================================
function Transformation() {
  return (
    <section id="como-funciona" className="py-16 md:py-28 bg-white relative overflow-hidden scroll-mt-20">
      <div className="relative max-w-6xl mx-auto px-5 sm:px-6">
        {/* Section header — editorial, asymmetric */}
        <Reveal direction="up" className="max-w-3xl mb-12 md:mb-20">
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
        </Reveal>

        {/* Comparison — dramatic split, altura igualada */}
        <div className="grid md:grid-cols-2 gap-5 md:gap-8 items-stretch">
          {/* BEFORE — WhatsApp caótico */}
          <motion.div
            className="relative flex flex-col"
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="flex items-center gap-2 mb-3">
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-neutral-400">Paisagista 1</span>
              <span className="flex-1 h-px bg-neutral-200" />
              <span className="text-[10px] font-semibold text-red-500">Sumiu</span>
            </div>
            <div className="relative bg-[#e5ddd5] rounded-2xl overflow-hidden border border-neutral-200 flex-1 flex flex-col">
              <div className="bg-[#075e54] text-white px-4 py-3 flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-neutral-300 flex items-center justify-center text-neutral-600 text-xs font-bold">RS</div>
                <div className="flex-1 min-w-0">
                  <p className="text-[13px] font-semibold leading-tight">Rafaela Santos</p>
                  <p className="text-[10px] text-white/60">online há 3 dias</p>
                </div>
              </div>
              <div className="p-3 space-y-2 flex-1">
                {[
                  { from: "client" as const, text: "oi boa tarde, quanto fica pro meu jardim?", time: "14:32" },
                  { from: "me" as const, text: "1500 com grama e umas plantinhas", time: "14:45" },
                  { from: "client" as const, text: "que tipo de planta?", time: "14:46" },
                  { from: "me" as const, text: "vou ver e te mando", time: "15:58" },
                  { from: "client" as const, text: "ah tá vou pensar", time: "16:02" },
                ].map((b, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 6 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.3 }}
                    transition={{ duration: 0.3, delay: 0.4 + i * 0.18, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <Bubble from={b.from} text={b.text} time={b.time} />
                  </motion.div>
                ))}
              </div>
              <div className="bg-neutral-700 text-white px-4 py-3">
                <p className="text-[11px] leading-relaxed">
                  <span className="text-red-300 font-bold">Ela não respondeu mais.</span> Fechou com outro paisagista que mandou proposta bonita.
                </p>
              </div>
            </div>
          </motion.div>

          {/* AFTER — Documento profissional */}
          <motion.div
            className="relative flex flex-col"
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.6, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="flex items-center gap-2 mb-3">
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-emerald-600">Paisagista 2</span>
              <span className="flex-1 h-px bg-emerald-200" />
              <span className="text-[10px] font-semibold text-emerald-700">Fechou o serviço</span>
            </div>
            <div className="relative bg-white rounded-2xl overflow-hidden border-2 border-emerald-500/20 flex-1 flex flex-col">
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
          </motion.div>
        </div>

        {/* Bottom tension — no stat fabricado, só verdade */}
        <Reveal direction="up" delay={0.4} className="mt-12 md:mt-16 max-w-2xl">
          <p className="text-lg md:text-xl text-neutral-700 leading-relaxed">
            O Paisagista 1 cobrou o mesmo preço. Fez o mesmo serviço. <strong className="text-neutral-950">Perdeu o cliente por causa de como o orçamento chegou.</strong>
          </p>
        </Reveal>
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
        <Reveal direction="up" className="max-w-3xl mb-12 md:mb-16">
          <p className="text-[11px] font-semibold text-emerald-600 uppercase tracking-[0.25em] mb-4">
            Leia antes de assinar
          </p>
          <h2 className="font-semibold tracking-[-0.04em] leading-[0.95] text-4xl md:text-5xl text-neutral-950">
            Não é pra todo mundo.
            <br />
            <span className="text-neutral-400">Mas pode ser pra você.</span>
          </h2>
        </Reveal>

        <div className="grid md:grid-cols-[1.3fr,1fr] gap-5 md:gap-6">
          {/* Fits — card dominante */}
          <motion.div
            className="relative bg-white rounded-2xl overflow-hidden border border-emerald-500/30"
            initial={{ opacity: 0, x: -24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          >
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
                  <motion.li
                    key={i}
                    className="flex items-start gap-3 pb-4 border-b border-neutral-100 last:border-0 last:pb-0"
                    initial={{ opacity: 0, x: -10 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.4, delay: 0.1 + i * 0.08, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <span className="flex-shrink-0 w-6 h-6 rounded-md bg-emerald-50 flex items-center justify-center mt-0.5">
                      <Check size={12} strokeWidth={3} className="text-emerald-700" />
                    </span>
                    <p className="text-[15px] text-neutral-800 leading-relaxed">
                      <strong className="text-neutral-950 font-semibold">{f.bold}</strong>
                      {f.rest && <span className="text-neutral-600"> — {f.rest}</span>}
                    </p>
                  </motion.li>
                ))}
              </ul>
            </div>
          </motion.div>

          {/* Not fits — satélite menor, sóbrio */}
          <motion.div
            className="relative bg-neutral-100/80 rounded-2xl p-6 md:p-7"
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.6, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
          >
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
                <motion.li
                  key={i}
                  className="flex items-start gap-2.5"
                  initial={{ opacity: 0, x: 8 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.35, delay: 0.3 + i * 0.06, ease: [0.22, 1, 0.36, 1] }}
                >
                  <span className="flex-shrink-0 w-5 h-5 rounded-md bg-neutral-200 flex items-center justify-center mt-0.5">
                    <X size={10} strokeWidth={3} className="text-neutral-500" />
                  </span>
                  <p className="text-sm text-neutral-500 leading-relaxed">
                    <strong className="text-neutral-700 font-semibold">{f.bold}</strong>
                    {f.rest && <span> {f.rest}</span>}
                  </p>
                </motion.li>
              ))}
            </ul>
          </motion.div>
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
        <Reveal direction="up" className="text-center mb-10 md:mb-14">
          <p className="text-[11px] font-semibold text-emerald-600 uppercase tracking-[0.2em] mb-3">
            → Em 3 passos
          </p>
          <h2 className="font-semibold tracking-[-0.035em] leading-[1.1] text-3xl md:text-5xl text-neutral-950">
            Escolhe, manda,
            <br />
            <span className="text-emerald-600">cliente aprova</span>.
          </h2>
        </Reveal>

        {/* Timeline */}
        <div className="relative">
          {/* Vertical line — cresce de cima pra baixo */}
          <motion.div
            className="absolute left-[22px] top-5 bottom-5 w-px bg-gradient-to-b from-emerald-500 via-emerald-400 to-emerald-200 origin-top"
            initial={{ scaleY: 0 }}
            whileInView={{ scaleY: 1 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          />

          <div className="space-y-5 md:space-y-8">
            {steps.map((s, i) => (
              <motion.div
                key={s.n}
                className="relative flex gap-4 md:gap-6 items-start group"
                initial={{ opacity: 0, x: 12 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.5, delay: 0.2 + i * 0.15, ease: [0.22, 1, 0.36, 1] }}
              >
                {/* Number badge */}
                <div className="flex-shrink-0 relative">
                  <motion.div
                    className="w-11 h-11 rounded-xl bg-neutral-900 group-hover:bg-emerald-500 transition-colors flex items-center justify-center text-white font-bold text-xs shadow-md"
                    initial={{ scale: 0.8, opacity: 0 }}
                    whileInView={{ scale: 1, opacity: 1 }}
                    viewport={{ once: true, amount: 0.3 }}
                    transition={{ duration: 0.4, delay: 0.25 + i * 0.15, ease: [0.22, 1, 0.36, 1] }}
                  >
                    {s.n}
                  </motion.div>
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
              </motion.div>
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
        <Reveal direction="up" className="max-w-2xl mx-auto text-center mb-10 md:mb-12">
          <p className="text-[11px] font-semibold text-emerald-600 uppercase tracking-[0.2em] mb-3">
            Como é por dentro
          </p>
          <h2 className="font-semibold tracking-[-0.035em] leading-[1.1] text-3xl md:text-5xl text-neutral-950">
            Bonito. Simples. <span className="text-emerald-600">Seu cliente vê.</span>
          </h2>
          <p className="mt-4 text-sm md:text-base text-neutral-600">
            3 telas. Sem curso, sem tutorial. Clica e usa.
          </p>
        </Reveal>

        {/* Tabs com sliding indicator */}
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
                className={`relative px-3.5 md:px-4 py-1.5 text-xs md:text-sm font-semibold rounded-full transition-colors whitespace-nowrap ${
                  tab === t.id ? "text-white" : "text-neutral-600 hover:text-neutral-900"
                }`}
              >
                {tab === t.id && (
                  <motion.span
                    layoutId="tabPill"
                    className="absolute inset-0 bg-neutral-900 rounded-full"
                    transition={{ type: "spring", bounce: 0.15, duration: 0.4 }}
                  />
                )}
                <span className="relative z-10">{t.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Mockup */}
        <Reveal direction="scale" delay={0.1} className="relative max-w-4xl mx-auto">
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

            {/* Cross-fade entre tabs */}
            <motion.div
              key={tab}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            >
              {tab === "dashboard" && <MockDashboard />}
              {tab === "editor" && <MockEditor />}
              {tab === "proposta" && <MockProposta />}
            </motion.div>
          </div>
        </Reveal>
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
        <Reveal direction="up" className="max-w-2xl mb-10 md:mb-12">
          <p className="text-[11px] font-semibold text-emerald-600 uppercase tracking-[0.2em] mb-3">
            Gente como você
          </p>
          <h2 className="font-semibold tracking-[-0.035em] leading-[1.1] text-3xl md:text-4xl text-neutral-950">
            O que os paisagistas <span className="text-emerald-600 italic">falam</span> depois que começaram.
          </h2>
        </Reveal>

        <div className="grid md:grid-cols-3 gap-4 md:gap-5">
          {testimonials.map((t, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.5, delay: i * 0.12, ease: [0.22, 1, 0.36, 1] }}
              whileHover={{ y: -4, transition: { duration: 0.2 } }}
              className="group relative bg-white border border-neutral-200/60 rounded-2xl p-6 md:p-7 shadow-sm hover:border-emerald-300/60 hover:shadow-lg hover:shadow-emerald-500/10 transition-colors duration-300 overflow-hidden"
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
                  <Star key={s} size={12} className="text-emerald-500 fill-emerald-500" />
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
            </motion.div>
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
        <Reveal direction="up" className="text-center max-w-2xl mx-auto mb-10 md:mb-12">
          <p className="text-[11px] font-semibold text-emerald-600 uppercase tracking-[0.2em] mb-3">
            O preço
          </p>
          <h2 className="font-semibold tracking-[-0.035em] leading-[1.1] text-3xl md:text-5xl text-neutral-950 mb-4">
            <span className="text-emerald-600">1 serviço fechado</span> paga <br />
            o ano inteiro.
          </h2>
          <p className="text-sm md:text-base text-neutral-600 leading-relaxed">
            Sem fidelidade no Mensal. 12 meses de acesso ilimitado no Anual. 7 dias de garantia em qualquer um dos dois.
          </p>
        </Reveal>

        <div className="grid md:grid-cols-2 gap-5 max-w-3xl mx-auto">
          {/* Mensal — simple */}
          <motion.div
            className="relative bg-white border border-neutral-200/60 rounded-2xl p-6 md:p-7 flex flex-col shadow-sm"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            whileHover={{ y: -4, transition: { duration: 0.2 } }}
          >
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
          </motion.div>

          {/* Anual — destaque sóbrio */}
          <motion.div
            className="relative bg-white rounded-2xl border-2 border-emerald-500 shadow-md"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
            whileHover={{ y: -4, transition: { duration: 0.2 } }}
          >
            <div className="relative p-6 md:p-7 flex flex-col">
              {/* Badge sóbrio */}
              <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                <div className="inline-flex items-center bg-emerald-600 text-white text-[10px] font-bold uppercase tracking-wider px-3 py-1.5 rounded-full">
                  Mais escolhido
                </div>
              </div>

              <div className="mb-5 mt-1">
                <p className="text-xs font-bold text-emerald-700 uppercase tracking-[0.15em] mb-1">Anual</p>
                <p className="text-[11px] text-neutral-500">Economia de R$ 360 vs Mensal</p>
              </div>

              <div className="mb-5">
                <div className="flex items-baseline gap-1 mb-0.5">
                  <span className="text-xs text-neutral-500">R$</span>
                  <span className="text-4xl md:text-5xl font-bold tabular-nums tracking-tight text-emerald-700">67</span>
                  <span className="text-sm text-neutral-500">/mês</span>
                </div>
                <p className="text-[11px] text-neutral-500">
                  R$ 804/ano · <span className="line-through">R$ 1.164</span>
                </p>
              </div>

              <ul className="space-y-2.5 mb-6 flex-1">
                {[
                  "Tudo do Mensal",
                  "Acesso completo por 12 meses",
                  "3 meses grátis vs Mensal",
                  "Suporte prioritário no WhatsApp",
                  "1 serviço de R$1.500 paga o ano",
                ].map((f, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-neutral-700">
                    <Check size={14} className="text-emerald-600 flex-shrink-0 mt-0.5" strokeWidth={3} />
                    {f}
                  </li>
                ))}
              </ul>

              <Link
                to="/checkout?plan=pro"
                className="group block w-full py-3 text-center rounded-full text-sm font-bold bg-emerald-600 hover:bg-emerald-700 text-white transition-colors"
              >
                <span className="inline-flex items-center gap-1.5">
                  Assinar Anual
                  <ArrowRight size={14} className="transition-transform group-hover:translate-x-0.5" />
                </span>
              </Link>
            </div>
          </motion.div>
        </div>

        {/* Garantia strip — sóbria */}
        <div className="mt-8 md:mt-10 max-w-3xl mx-auto">
          <div className="relative bg-white border border-emerald-200 rounded-2xl p-4 md:p-5 flex items-center gap-3 md:gap-4">
            <div className="flex-shrink-0 w-12 h-12 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center">
              <ShieldCheck size={22} className="text-emerald-600" strokeWidth={2} />
            </div>
            <div className="flex-1">
              <p className="text-sm md:text-base font-bold text-neutral-950 mb-0.5">Garantia de 7 dias</p>
              <p className="text-[12px] md:text-sm text-neutral-600 leading-relaxed">
                Não gostou? Devolvemos 100% no Pix em 24h. Sem pergunta.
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
        <Reveal direction="up" className="mb-10 md:mb-12">
          <p className="text-[11px] font-semibold text-emerald-600 uppercase tracking-[0.2em] mb-3">
            Ainda em dúvida?
          </p>
          <h2 className="font-semibold tracking-[-0.035em] leading-[1.1] text-3xl md:text-4xl text-neutral-950">
            As perguntas que <span className="text-emerald-600 italic">todo mundo faz</span>.
          </h2>
        </Reveal>

        <div className="space-y-2">
          {faqs.map((f, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 8 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.35, delay: i * 0.04, ease: [0.22, 1, 0.36, 1] }}
            >
              <FAQItem q={f.q} a={f.a} />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

function FAQItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className={`border rounded-xl overflow-hidden transition-colors ${open ? "border-emerald-300 bg-white" : "border-neutral-200 bg-white hover:border-neutral-300"}`}>
      <button
        className="w-full px-4 py-4 flex items-center justify-between gap-3 text-left"
        onClick={() => setOpen((o) => !o)}
      >
        <span className={`font-semibold text-sm ${open ? "text-emerald-700" : "text-neutral-950"}`}>{q}</span>
        <motion.div
          animate={{ rotate: open ? 180 : 0 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className={`w-7 h-7 rounded-full flex-shrink-0 flex items-center justify-center ${open ? "bg-emerald-500 text-white" : "bg-neutral-100 text-neutral-500"}`}
        >
          <ChevronDown size={14} strokeWidth={2.5} />
        </motion.div>
      </button>
      <motion.div
        initial={false}
        animate={{ height: open ? "auto" : 0 }}
        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
        className="overflow-hidden"
      >
        <p className="px-4 pb-4 text-sm text-neutral-700 leading-relaxed">{a}</p>
      </motion.div>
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
        <Reveal direction="up">
          <h2 className="font-semibold tracking-[-0.035em] leading-[1.05] text-3xl md:text-5xl text-neutral-950 mb-5">
            Sua próxima proposta sai em <span className="text-emerald-600">menos de 3 minutos</span>.
          </h2>
        </Reveal>

        <Reveal direction="up" delay={0.15}>
          <p className="text-neutral-600 text-sm md:text-base mb-8 max-w-lg mx-auto leading-relaxed">
            Assina, monta a primeira proposta e manda pelo WhatsApp. <strong className="text-neutral-900">7 dias de garantia</strong> — se não servir, devolvemos no Pix.
          </p>
        </Reveal>

        <Reveal direction="scale" delay={0.3}>
          <motion.div whileHover={{ y: -2 }} transition={{ duration: 0.2 }} className="inline-block">
            <Link
              to={CTA_URL}
              className="inline-flex items-center gap-2 px-6 py-3 bg-neutral-950 hover:bg-neutral-800 text-white font-semibold rounded-full transition-colors text-base shadow-md"
            >
              <span>Começar agora</span>
              <ArrowRight size={16} strokeWidth={2.5} />
            </Link>
          </motion.div>
        </Reveal>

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
    <div className="relative mx-auto max-w-[280px] md:max-w-[360px] lg:max-w-[400px]">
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
              aspectRatio: "9 / 17",
            }}
          >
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
