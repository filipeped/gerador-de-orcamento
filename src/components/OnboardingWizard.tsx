import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
  Leaf,
  TreeDeciduous,
  Sparkles,
  Upload,
  Phone,
  Building2,
  ChevronRight,
  ChevronLeft,
  Check,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { getSupabase } from "@/lib/supabase";
import { toast } from "sonner";

interface OnboardingWizardProps {
  userId: string;
  userName?: string;
  onComplete: () => void;
}

type WorkType = "jardineiro" | "paisagista" | "ambos" | null;

export function OnboardingWizard({ userId, userName, onComplete }: OnboardingWizardProps) {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const logoInputRef = useRef<HTMLInputElement>(null);

  // Step 1: Work type
  const [workType, setWorkType] = useState<WorkType>(null);

  // Step 2: Company data
  const [companyName, setCompanyName] = useState("");
  const [phone, setPhone] = useState("");
  const [logoUrl, setLogoUrl] = useState<string | null>(null);

  const formatPhone = (value: string) => {
    const numbers = value.replace(/\D/g, "");
    if (numbers.length <= 11) {
      return numbers.replace(/^(\d{2})(\d)/g, "($1) $2").replace(/(\d)(\d{4})$/, "$1-$2");
    }
    return value;
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Por favor, selecione uma imagem");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      toast.error("A imagem deve ter no máximo 10MB");
      return;
    }

    setIsUploading(true);
    try {
      const fileExt = file.name.split(".").pop();
      const fileName = `${userId}/logo.${fileExt}`;

      const { error: uploadError } = await getSupabase().storage
        .from("logos")
        .upload(fileName, file, { upsert: true });

      if (uploadError) throw uploadError;

      const { data: urlData } = getSupabase().storage
        .from("logos")
        .getPublicUrl(fileName);

      setLogoUrl(urlData.publicUrl + "?t=" + Date.now());
      toast.success("Logo carregado!");
    } catch (error) {
      console.error("Error uploading logo:", error);
      toast.error("Erro ao carregar logo");
    } finally {
      setIsUploading(false);
    }
  };

  const handleComplete = async () => {
    setIsLoading(true);
    try {
      // Save profile data
      await getSupabase()
        .from("profiles")
        .upsert({
          user_id: userId,
          company_name: companyName || null,
          phone: phone || null,
          logo_url: logoUrl,
          onboarding_completed: true,
        }, { onConflict: "user_id" });

      toast.success("Configuração concluída!");
      onComplete();
      navigate("/propostas/nova");
    } catch (error) {
      console.error("Error saving profile:", error);
      toast.error("Erro ao salvar. Tente novamente.");
    } finally {
      setIsLoading(false);
    }
  };

  const canProceedStep1 = workType !== null;
  const canProceedStep2 = true; // Optional fields

  const workTypes = [
    {
      id: "jardineiro" as const,
      icon: TreeDeciduous,
      title: "Jardineiro",
      description: "Manutenção, poda, plantio",
    },
    {
      id: "paisagista" as const,
      icon: Sparkles,
      title: "Paisagista",
      description: "Projetos, design de jardins",
    },
    {
      id: "ambos" as const,
      icon: Leaf,
      title: "Ambos",
      description: "Faço os dois tipos de trabalho",
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-teal-50 flex items-center justify-center p-4">
      <div className="w-full max-w-lg">
        {/* Progress */}
        <div className="flex items-center justify-center gap-2 mb-8">
          {[1, 2, 3].map((s) => (
            <div
              key={s}
              className={cn(
                "w-2.5 h-2.5 rounded-full transition-all",
                s === step ? "w-8 bg-primary" : s < step ? "bg-primary" : "bg-neutral-200"
              )}
            />
          ))}
        </div>

        {/* Card */}
        <div className="bg-white rounded-2xl shadow-xl border border-neutral-100 overflow-hidden">
          {/* Step 1: Work Type */}
          {step === 1 && (
            <div className="p-6 sm:p-8">
              <div className="text-center mb-8">
                <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
                  <Leaf className="w-8 h-8 text-primary" />
                </div>
                <h1 className="text-2xl font-bold text-neutral-900 mb-2">
                  Bem-vindo{userName ? `, ${userName.split(" ")[0]}` : ""}!
                </h1>
                <p className="text-neutral-500">
                  Como você trabalha?
                </p>
              </div>

              <div className="space-y-3 mb-8">
                {workTypes.map((type) => (
                  <button
                    key={type.id}
                    onClick={() => setWorkType(type.id)}
                    className={cn(
                      "w-full flex items-center gap-4 p-4 rounded-xl border-2 transition-all text-left",
                      workType === type.id
                        ? "border-primary bg-primary/5"
                        : "border-neutral-200 hover:border-neutral-300"
                    )}
                  >
                    <div className={cn(
                      "w-12 h-12 rounded-xl flex items-center justify-center",
                      workType === type.id ? "bg-primary text-white" : "bg-neutral-100 text-neutral-500"
                    )}>
                      <type.icon className="w-6 h-6" />
                    </div>
                    <div className="flex-1">
                      <p className={cn(
                        "font-semibold",
                        workType === type.id ? "text-primary" : "text-neutral-900"
                      )}>
                        {type.title}
                      </p>
                      <p className="text-sm text-neutral-500">{type.description}</p>
                    </div>
                    {workType === type.id && (
                      <div className="w-6 h-6 rounded-full bg-primary flex items-center justify-center">
                        <Check className="w-4 h-4 text-white" />
                      </div>
                    )}
                  </button>
                ))}
              </div>

              <Button
                onClick={() => setStep(2)}
                disabled={!canProceedStep1}
                className="w-full h-12 rounded-xl text-base"
              >
                Continuar
                <ChevronRight className="w-5 h-5 ml-2" />
              </Button>
            </div>
          )}

          {/* Step 2: Company Data */}
          {step === 2 && (
            <div className="p-6 sm:p-8">
              <div className="text-center mb-8">
                <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
                  <Building2 className="w-8 h-8 text-primary" />
                </div>
                <h1 className="text-2xl font-bold text-neutral-900 mb-2">
                  Sua empresa
                </h1>
                <p className="text-neutral-500">
                  Esses dados aparecem nas suas propostas
                </p>
              </div>

              <div className="space-y-5 mb-8">
                {/* Logo Upload */}
                <div className="flex flex-col items-center">
                  <input
                    type="file"
                    ref={logoInputRef}
                    onChange={handleLogoUpload}
                    accept="image/png,image/jpeg,image/jpg"
                    className="hidden"
                  />
                  <button
                    onClick={() => logoInputRef.current?.click()}
                    disabled={isUploading}
                    className={cn(
                      "w-24 h-24 rounded-2xl border-2 border-dashed flex flex-col items-center justify-center gap-1 transition-all",
                      logoUrl
                        ? "border-primary p-0 overflow-hidden"
                        : "border-neutral-300 hover:border-primary hover:bg-primary/5"
                    )}
                  >
                    {isUploading ? (
                      <Loader2 className="w-6 h-6 text-primary animate-spin" />
                    ) : logoUrl ? (
                      <img src={logoUrl} alt="Logo" className="w-full h-full object-contain" />
                    ) : (
                      <>
                        <Upload className="w-6 h-6 text-neutral-400" />
                        <span className="text-xs text-neutral-500">Logo</span>
                      </>
                    )}
                  </button>
                  <p className="text-xs text-neutral-400 mt-2">Opcional</p>
                </div>

                {/* Company Name */}
                <div>
                  <label className="text-sm font-medium text-neutral-700 mb-1.5 block">
                    Nome da empresa
                  </label>
                  <div className="relative">
                    <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-400" />
                    <Input
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      placeholder="Ex: João Jardinagem"
                      className="pl-10 h-12 rounded-xl"
                    />
                  </div>
                </div>

                {/* Phone */}
                <div>
                  <label className="text-sm font-medium text-neutral-700 mb-1.5 block">
                    WhatsApp
                  </label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-400" />
                    <Input
                      value={phone}
                      onChange={(e) => setPhone(formatPhone(e.target.value))}
                      placeholder="(11) 99999-9999"
                      className="pl-10 h-12 rounded-xl"
                    />
                  </div>
                  <p className="text-xs text-neutral-400 mt-1.5">Para clientes entrarem em contato</p>
                </div>
              </div>

              <div className="flex gap-3">
                <Button
                  variant="outline"
                  onClick={() => setStep(1)}
                  className="h-12 rounded-xl px-4"
                >
                  <ChevronLeft className="w-5 h-5" />
                </Button>
                <Button
                  onClick={() => setStep(3)}
                  disabled={!canProceedStep2}
                  className="flex-1 h-12 rounded-xl text-base"
                >
                  Continuar
                  <ChevronRight className="w-5 h-5 ml-2" />
                </Button>
              </div>
            </div>
          )}

          {/* Step 3: Preview & Finish */}
          {step === 3 && (
            <div className="p-6 sm:p-8">
              <div className="text-center mb-6">
                <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
                  <Sparkles className="w-8 h-8 text-primary" />
                </div>
                <h1 className="text-2xl font-bold text-neutral-900 mb-2">
                  Tudo pronto!
                </h1>
                <p className="text-neutral-500">
                  Veja como sua proposta vai ficar
                </p>
              </div>

              {/* Preview */}
              <div className="bg-neutral-50 rounded-xl p-4 mb-6">
                <div className="bg-white rounded-lg border border-neutral-200 overflow-hidden shadow-sm">
                  {/* Header */}
                  <div className="h-1 bg-primary" />
                  <div className="p-4 border-b border-neutral-100">
                    <div className="flex items-start gap-3">
                      {logoUrl ? (
                        <img src={logoUrl} alt="Logo" className="w-10 h-10 object-contain" />
                      ) : (
                        <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                          <Leaf className="w-5 h-5 text-primary" />
                        </div>
                      )}
                      <div>
                        <p className="font-bold text-sm text-neutral-900 uppercase">
                          {companyName || "Sua Empresa"}
                        </p>
                        {phone && <p className="text-xs text-neutral-500">{phone}</p>}
                      </div>
                    </div>
                  </div>
                  {/* Items Preview */}
                  <div className="p-4">
                    <div className="flex items-center justify-between py-2 border-b border-dashed border-neutral-200">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded bg-primary/10 flex items-center justify-center">
                          <Leaf className="w-3 h-3 text-primary" />
                        </div>
                        <span className="text-sm text-neutral-700">Poda de árvores</span>
                      </div>
                      <span className="text-sm font-medium text-neutral-900">R$ 150</span>
                    </div>
                    <div className="flex items-center justify-between py-2">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded bg-primary/10 flex items-center justify-center">
                          <Leaf className="w-3 h-3 text-primary" />
                        </div>
                        <span className="text-sm text-neutral-700">Limpeza do jardim</span>
                      </div>
                      <span className="text-sm font-medium text-neutral-900">R$ 200</span>
                    </div>
                    <div className="flex justify-end pt-3 mt-2 border-t border-neutral-200">
                      <div className="text-right">
                        <p className="text-xs text-neutral-500">Total</p>
                        <p className="text-lg font-bold text-primary">R$ 350</p>
                      </div>
                    </div>
                  </div>
                  {/* Button Preview */}
                  <div className="p-4 bg-neutral-50 border-t border-neutral-100">
                    <div className="h-10 rounded-lg bg-primary flex items-center justify-center text-white text-sm font-medium">
                      <Check className="w-4 h-4 mr-2" />
                      Aprovar Orçamento
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex gap-3">
                <Button
                  variant="outline"
                  onClick={() => setStep(2)}
                  className="h-12 rounded-xl px-4"
                >
                  <ChevronLeft className="w-5 h-5" />
                </Button>
                <Button
                  onClick={handleComplete}
                  disabled={isLoading}
                  className="flex-1 h-12 rounded-xl text-base bg-primary hover:bg-primary/90"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                      Salvando...
                    </>
                  ) : (
                    <>
                      Criar meu primeiro orçamento
                      <ChevronRight className="w-5 h-5 ml-2" />
                    </>
                  )}
                </Button>
              </div>
            </div>
          )}
        </div>

        {/* Skip link */}
        <p className="text-center mt-6">
          <button
            onClick={handleComplete}
            className="text-sm text-neutral-400 hover:text-neutral-600 transition-colors"
          >
            Pular e configurar depois
          </button>
        </p>
      </div>
    </div>
  );
}
