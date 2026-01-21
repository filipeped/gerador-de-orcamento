import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
  Leaf,
  Upload,
  Phone,
  Building2,
  ChevronRight,
  ChevronLeft,
  Check,
  Loader2,
  Package,
  FileText,
  Plus,
  Settings,
  Sparkles,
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

export function OnboardingWizard({ userId, userName, onComplete }: OnboardingWizardProps) {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const logoInputRef = useRef<HTMLInputElement>(null);

  // Company data
  const [companyName, setCompanyName] = useState("");
  const [phone, setPhone] = useState("");
  const [logoUrl, setLogoUrl] = useState<string | null>(null);

  const totalSteps = 4;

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
      await getSupabase()
        .from("profiles")
        .upsert({
          user_id: userId,
          company_name: companyName || null,
          phone: phone || null,
          logo_url: logoUrl,
          onboarding_completed: true,
        }, { onConflict: "user_id" });

      toast.success("Vamos lá!");
      onComplete();
      navigate("/propostas");
    } catch (error) {
      console.error("Error saving profile:", error);
      toast.error("Erro ao salvar. Tente novamente.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSkip = async () => {
    setIsLoading(true);
    try {
      await getSupabase()
        .from("profiles")
        .upsert({
          user_id: userId,
          onboarding_completed: true,
        }, { onConflict: "user_id" });
      onComplete();
      navigate("/propostas");
    } catch (error) {
      console.error("Error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-neutral-50 flex flex-col">
      {/* Progress bar */}
      <div className="bg-white border-b border-neutral-200 px-4 py-3">
        <div className="max-w-lg mx-auto">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-neutral-500">Passo {step} de {totalSteps}</span>
            <button
              onClick={handleSkip}
              className="text-xs text-neutral-400 hover:text-neutral-600"
            >
              Pular
            </button>
          </div>
          <div className="h-1.5 bg-neutral-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-primary transition-all duration-300 rounded-full"
              style={{ width: `${(step / totalSteps) * 100}%` }}
            />
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-lg">

          {/* Step 1: Company Data */}
          {step === 1 && (
            <div className="bg-white rounded-2xl shadow-sm border border-neutral-200 p-6 sm:p-8">
              <div className="text-center mb-8">
                <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
                  <Leaf className="w-8 h-8 text-primary" />
                </div>
                <h1 className="text-2xl font-bold text-neutral-900 mb-2">
                  Bem-vindo{userName ? `, ${userName.split(" ")[0]}` : ""}!
                </h1>
                <p className="text-neutral-500">
                  Primeiro, personalize suas propostas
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
                      "w-20 h-20 rounded-2xl border-2 border-dashed flex flex-col items-center justify-center gap-1 transition-all",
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
                        <Upload className="w-5 h-5 text-neutral-400" />
                        <span className="text-[10px] text-neutral-500">Logo</span>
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
                </div>
              </div>

              <Button
                onClick={() => setStep(2)}
                className="w-full h-12 rounded-xl text-base"
              >
                Continuar
                <ChevronRight className="w-5 h-5 ml-2" />
              </Button>
            </div>
          )}

          {/* Step 2: Tour - Meus Itens */}
          {step === 2 && (
            <div className="bg-white rounded-2xl shadow-sm border border-neutral-200 overflow-hidden">
              {/* Mock sidebar */}
              <div className="flex">
                <div className="w-48 bg-neutral-50 border-r border-neutral-200 p-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 px-3 py-2 rounded-lg text-neutral-400 text-sm">
                      <FileText className="w-4 h-4" />
                      Propostas
                    </div>
                    <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-primary text-white text-sm relative">
                      <Package className="w-4 h-4" />
                      Meus Itens
                      {/* Pulse animation */}
                      <span className="absolute -right-1 -top-1 w-3 h-3 bg-primary rounded-full animate-ping" />
                      <span className="absolute -right-1 -top-1 w-3 h-3 bg-primary rounded-full" />
                    </div>
                    <div className="flex items-center gap-2 px-3 py-2 rounded-lg text-neutral-400 text-sm">
                      <Settings className="w-4 h-4" />
                      Configurações
                    </div>
                  </div>
                </div>
                <div className="flex-1 p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                      <Package className="w-6 h-6 text-primary" />
                    </div>
                    <div>
                      <h2 className="font-bold text-neutral-900">Meus Itens</h2>
                      <p className="text-sm text-neutral-500">Crie seus serviços aqui</p>
                    </div>
                  </div>
                  <div className="bg-neutral-50 rounded-xl p-4 border border-dashed border-neutral-300">
                    <div className="flex items-center gap-3 text-sm text-neutral-600">
                      <Plus className="w-5 h-5 text-primary" />
                      <span>Adicione serviços como <strong>"Poda de árvores"</strong>, <strong>"Corte de grama"</strong>...</span>
                    </div>
                  </div>
                </div>
              </div>
              {/* Tooltip */}
              <div className="bg-primary text-white p-4">
                <p className="text-sm font-medium mb-1">📦 Meus Itens</p>
                <p className="text-sm text-white/80">
                  Aqui você cadastra seus serviços com preços. Depois é só selecionar na hora de criar o orçamento!
                </p>
              </div>
              {/* Actions */}
              <div className="p-4 bg-neutral-50 border-t border-neutral-200 flex gap-3">
                <Button variant="outline" onClick={() => setStep(1)} className="h-11 rounded-xl px-4">
                  <ChevronLeft className="w-5 h-5" />
                </Button>
                <Button onClick={() => setStep(3)} className="flex-1 h-11 rounded-xl">
                  Próximo
                  <ChevronRight className="w-5 h-5 ml-2" />
                </Button>
              </div>
            </div>
          )}

          {/* Step 3: Tour - Nova Proposta */}
          {step === 3 && (
            <div className="bg-white rounded-2xl shadow-sm border border-neutral-200 overflow-hidden">
              {/* Mock header */}
              <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <p className="text-xs text-primary font-medium">Propostas</p>
                    <h2 className="text-xl font-bold text-neutral-900">Seus Orçamentos</h2>
                  </div>
                  <button className="flex items-center gap-2 bg-primary text-white px-4 py-2.5 rounded-full text-sm font-medium relative">
                    <Plus className="w-4 h-4" />
                    Nova Proposta
                    {/* Pulse animation */}
                    <span className="absolute -right-1 -top-1 w-3 h-3 bg-primary rounded-full animate-ping" />
                    <span className="absolute -right-1 -top-1 w-3 h-3 bg-white rounded-full border-2 border-primary" />
                  </button>
                </div>
                {/* Mock proposal list */}
                <div className="space-y-2">
                  <div className="flex items-center gap-3 p-3 bg-neutral-50 rounded-xl">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                      <FileText className="w-5 h-5 text-primary" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-neutral-900">João Silva</p>
                      <p className="text-xs text-neutral-500">Manutenção de jardim</p>
                    </div>
                    <span className="text-sm font-semibold text-primary">R$ 450</span>
                  </div>
                  <div className="flex items-center gap-3 p-3 bg-neutral-50 rounded-xl opacity-50">
                    <div className="w-10 h-10 rounded-full bg-neutral-200 flex items-center justify-center">
                      <FileText className="w-5 h-5 text-neutral-400" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-neutral-400">Maria Santos</p>
                      <p className="text-xs text-neutral-400">Paisagismo</p>
                    </div>
                    <span className="text-sm font-semibold text-neutral-400">R$ 1.200</span>
                  </div>
                </div>
              </div>
              {/* Tooltip */}
              <div className="bg-primary text-white p-4">
                <p className="text-sm font-medium mb-1">📄 Nova Proposta</p>
                <p className="text-sm text-white/80">
                  Clique aqui para criar um orçamento. Selecione o cliente, adicione seus serviços e envie pelo WhatsApp!
                </p>
              </div>
              {/* Actions */}
              <div className="p-4 bg-neutral-50 border-t border-neutral-200 flex gap-3">
                <Button variant="outline" onClick={() => setStep(2)} className="h-11 rounded-xl px-4">
                  <ChevronLeft className="w-5 h-5" />
                </Button>
                <Button onClick={() => setStep(4)} className="flex-1 h-11 rounded-xl">
                  Próximo
                  <ChevronRight className="w-5 h-5 ml-2" />
                </Button>
              </div>
            </div>
          )}

          {/* Step 4: Preview & Finish */}
          {step === 4 && (
            <div className="bg-white rounded-2xl shadow-sm border border-neutral-200 p-6 sm:p-8">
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
              <div className="bg-neutral-50 rounded-xl p-3 mb-6">
                <div className="bg-white rounded-lg border border-neutral-200 overflow-hidden shadow-sm scale-95 origin-top">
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
                  <div className="p-4">
                    <div className="flex items-center justify-between py-2 border-b border-dashed border-neutral-200">
                      <span className="text-sm text-neutral-700">Poda de árvores</span>
                      <span className="text-sm font-medium">R$ 150</span>
                    </div>
                    <div className="flex items-center justify-between py-2">
                      <span className="text-sm text-neutral-700">Limpeza</span>
                      <span className="text-sm font-medium">R$ 200</span>
                    </div>
                    <div className="flex justify-end pt-3 mt-2 border-t border-neutral-200">
                      <p className="text-lg font-bold text-primary">R$ 350</p>
                    </div>
                  </div>
                  <div className="p-3 bg-neutral-50 border-t">
                    <div className="h-9 rounded-lg bg-primary flex items-center justify-center text-white text-sm font-medium">
                      <Check className="w-4 h-4 mr-2" />
                      Aprovar
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex gap-3">
                <Button variant="outline" onClick={() => setStep(3)} className="h-12 rounded-xl px-4">
                  <ChevronLeft className="w-5 h-5" />
                </Button>
                <Button
                  onClick={handleComplete}
                  disabled={isLoading}
                  className="flex-1 h-12 rounded-xl text-base"
                >
                  {isLoading ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <>
                      Começar a usar
                      <ChevronRight className="w-5 h-5 ml-2" />
                    </>
                  )}
                </Button>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
