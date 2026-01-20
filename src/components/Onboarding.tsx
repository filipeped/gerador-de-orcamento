import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Sparkles,
  FileText,
  Send,
  CheckCircle,
  ArrowRight,
  X,
  Rocket,
  Users,
  Palette,
  Eye,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface OnboardingProps {
  userName: string;
  onDismiss: () => void;
}

export function Onboarding({ userName, onDismiss }: OnboardingProps) {
  const [currentStep, setCurrentStep] = useState(0);

  const steps = [
    {
      icon: FileText,
      title: "Crie seu orçamento",
      description: "Adicione os serviços, plantas e valores",
      color: "bg-blue-500",
    },
    {
      icon: Send,
      title: "Envie pelo WhatsApp",
      description: "Compartilhe o link com seu cliente",
      color: "bg-emerald-500",
    },
    {
      icon: CheckCircle,
      title: "Receba a aprovação",
      description: "Saiba quando visualizarem e aprovarem",
      color: "bg-amber-500",
    },
  ];

  return (
    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-500 via-emerald-600 to-teal-600 p-6 sm:p-8 text-white mb-6">
      {/* Background decoration */}
      <div className="absolute -right-10 -top-10 w-40 h-40 rounded-full bg-white/10" />
      <div className="absolute -left-8 -bottom-8 w-32 h-32 rounded-full bg-white/5" />
      <div className="absolute right-20 bottom-0 w-24 h-24 rounded-full bg-white/5" />

      {/* Dismiss button */}
      <button
        onClick={onDismiss}
        className="absolute top-4 right-4 p-1.5 rounded-full bg-white/10 hover:bg-white/20 transition-colors"
        aria-label="Fechar"
      >
        <X size={16} />
      </button>

      <div className="relative z-10">
        {/* Header */}
        <div className="flex items-center gap-3 mb-4">
          <div className="w-12 h-12 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
            <Rocket className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold">Bem-vindo, {userName}!</h2>
            <p className="text-sm text-white/80">Vamos criar seu primeiro orçamento?</p>
          </div>
        </div>

        {/* Steps */}
        <div className="grid sm:grid-cols-3 gap-3 mb-6">
          {steps.map((step, index) => (
            <div
              key={index}
              className={cn(
                "flex items-center gap-3 p-3 rounded-xl transition-all",
                "bg-white/10 backdrop-blur-sm"
              )}
            >
              <div className={cn(
                "w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0",
                step.color
              )}>
                <step.icon className="w-5 h-5 text-white" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold truncate">{step.title}</p>
                <p className="text-xs text-white/70 truncate">{step.description}</p>
              </div>
            </div>
          ))}
        </div>

        {/* CTA */}
        <div className="flex flex-col sm:flex-row gap-3">
          <Link to="/propostas/nova" className="flex-1">
            <Button
              className="w-full h-12 bg-white text-emerald-600 hover:bg-white/90 font-semibold text-base shadow-lg"
            >
              <Sparkles className="w-5 h-5 mr-2" />
              Criar Primeiro Orçamento
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </Link>
          <Link to="/exemplo" target="_blank">
            <Button
              variant="ghost"
              className="h-12 text-white/90 hover:bg-white/10 hover:text-white font-medium"
            >
              <Eye className="w-5 h-5 mr-2" />
              Ver Exemplo
            </Button>
          </Link>
        </div>

        {/* Quick tips */}
        <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t border-white/10">
          <Link
            to="/clientes"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 transition-colors text-xs"
          >
            <Users size={14} />
            Cadastrar clientes
          </Link>
          <Link
            to="/catalogo"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 transition-colors text-xs"
          >
            <Palette size={14} />
            Ver catálogo de plantas
          </Link>
          <Link
            to="/configuracoes"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 transition-colors text-xs"
          >
            <Sparkles size={14} />
            Configurar empresa
          </Link>
        </div>
      </div>
    </div>
  );
}
