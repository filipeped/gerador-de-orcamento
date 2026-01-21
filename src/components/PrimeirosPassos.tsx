import { Link } from "react-router-dom";
import { Check, ChevronRight, X } from "lucide-react";
import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";

interface PrimeirosPassosProps {
  hasProposal: boolean;
  hasProfile: boolean;
  hasCustomItem: boolean;
  onDismiss: () => void;
}

const DISMISSED_KEY = "jardinei_onboarding_dismissed";
const COMPLETED_KEY = "jardinei_onboarding_completed";

export function PrimeirosPassos({ hasProposal, hasProfile, hasCustomItem, onDismiss }: PrimeirosPassosProps) {
  // Verifica se já foi completado antes (evita flash)
  const [wasCompleted] = useState(() => {
    return localStorage.getItem(COMPLETED_KEY) === "true";
  });

  const [dismissed, setDismissed] = useState(() => {
    return localStorage.getItem(DISMISSED_KEY) === "true";
  });

  const allTasksComplete = hasProposal && hasProfile && hasCustomItem;

  // Quando todas as tarefas forem completadas, salva permanentemente
  useEffect(() => {
    if (allTasksComplete && !wasCompleted) {
      localStorage.setItem(COMPLETED_KEY, "true");
    }
  }, [allTasksComplete, wasCompleted]);

  // Reset dismissed se houver tarefas incompletas E não estava completado antes
  useEffect(() => {
    if (dismissed && !allTasksComplete && !wasCompleted) {
      localStorage.removeItem(DISMISSED_KEY);
      setDismissed(false);
    }
  }, [hasProposal, hasProfile, hasCustomItem, dismissed, allTasksComplete, wasCompleted]);

  // Se já foi completado uma vez, nunca mais mostra
  if (wasCompleted) return null;

  const steps = [
    {
      id: 1,
      title: "Crie seu primeiro orçamento",
      description: "Envie uma proposta para um cliente",
      completed: hasProposal,
      href: "/propostas/nova",
    },
    {
      id: 2,
      title: "Complete seu perfil",
      description: "Adicione logo e dados da empresa",
      completed: hasProfile,
      href: "/configuracoes?tab=proposal",
    },
    {
      id: 3,
      title: "Adicione um item",
      description: "Personalize seu catálogo",
      completed: hasCustomItem,
      href: "/meus-itens",
    },
  ];

  const completedCount = steps.filter((s) => s.completed).length;
  const allCompleted = completedCount === steps.length;

  // Find the first incomplete step (current step)
  const currentStepIndex = steps.findIndex((s) => !s.completed);

  const handleDismiss = () => {
    setDismissed(true);
    localStorage.setItem(DISMISSED_KEY, "true");
    onDismiss();
  };

  if (dismissed || allCompleted) return null;

  return (
    <div className="bg-white rounded-xl border border-neutral-200 mb-5 overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-neutral-100">
        <div>
          <h2 className="text-sm font-semibold text-neutral-900">Primeiros passos</h2>
          <p className="text-xs text-neutral-500">{completedCount} de {steps.length} concluídos</p>
        </div>
        <button
          onClick={handleDismiss}
          className="p-1.5 -mr-1 rounded-lg hover:bg-neutral-100 text-neutral-400 hover:text-neutral-600 transition-colors"
        >
          <X size={16} />
        </button>
      </div>

      {/* Steps */}
      <div>
        {steps.map((step, index) => {
          const isCurrent = index === currentStepIndex;

          return (
            <Link
              key={step.id}
              to={step.completed ? "#" : step.href}
              onClick={(e) => step.completed && e.preventDefault()}
              className={cn(
                "flex items-center gap-3 px-4 py-3 border-b border-neutral-100 last:border-b-0 transition-colors",
                step.completed && "opacity-50 cursor-default",
                isCurrent && "bg-primary/5 border-l-2 border-l-primary",
                !step.completed && !isCurrent && "hover:bg-neutral-50"
              )}
            >
              {/* Checkbox */}
              <div className={cn(
                "w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-all",
                step.completed && "bg-primary border-primary",
                isCurrent && "border-primary",
                !step.completed && !isCurrent && "border-neutral-300"
              )}>
                {step.completed && <Check className="w-3.5 h-3.5 text-white" />}
                {isCurrent && !step.completed && (
                  <div className="w-2 h-2 rounded-full bg-primary" />
                )}
              </div>

              {/* Text */}
              <div className="flex-1 min-w-0">
                <p className={cn(
                  "text-sm font-medium",
                  step.completed && "text-neutral-400 line-through",
                  isCurrent && "text-primary",
                  !step.completed && !isCurrent && "text-neutral-600"
                )}>
                  {step.title}
                </p>
                {isCurrent && (
                  <p className="text-xs text-neutral-500 mt-0.5">
                    {step.description}
                  </p>
                )}
              </div>

              {/* Arrow - only for current step */}
              {isCurrent && (
                <ChevronRight className="w-5 h-5 text-primary flex-shrink-0" />
              )}
            </Link>
          );
        })}
      </div>
    </div>
  );
}
