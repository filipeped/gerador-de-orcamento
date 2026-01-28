import { useState, useEffect, useRef } from "react";
import { Phone, Loader2, ArrowLeft, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Logo } from "@/components/Logo";
import { toast } from "sonner";
import { getSupabase } from "@/lib/supabase";

interface PhoneVerificationProps {
  userId: string;
  userName?: string;
  onComplete: () => void;
}

type Step = "phone" | "code";

export function PhoneVerification({ userId, userName, onComplete }: PhoneVerificationProps) {
  const [step, setStep] = useState<Step>("phone");
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const codeInputRef = useRef<HTMLInputElement>(null);

  // Countdown para reenviar
  useEffect(() => {
    if (countdown <= 0) return;
    const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
    return () => clearTimeout(timer);
  }, [countdown]);

  // Focus no input de código
  useEffect(() => {
    if (step === "code" && codeInputRef.current) {
      setTimeout(() => codeInputRef.current?.focus(), 100);
    }
  }, [step]);

  // Formatar telefone
  const formatPhone = (value: string) => {
    const digits = value.replace(/\D/g, "").slice(0, 11);
    if (digits.length <= 2) return `(${digits}`;
    if (digits.length <= 7) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
  };

  const handleSendCode = async () => {
    const phoneDigits = phone.replace(/\D/g, "");
    if (!phoneDigits || phoneDigits.length < 10 || phoneDigits.length > 11) {
      setError("WhatsApp invalido");
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      // Verificar se telefone já existe em outra conta
      const checkResponse = await fetch("/api/verify-phone", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "check", phone: phoneDigits }),
      });
      const checkData = await checkResponse.json();

      if (checkData.exists) {
        setError("Este WhatsApp ja esta cadastrado em outra conta");
        setIsLoading(false);
        return;
      }

      // Enviar código
      const sendResponse = await fetch("/api/verify-phone", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "send", phone: phoneDigits }),
      });
      const sendData = await sendResponse.json();

      if (!sendResponse.ok || !sendData.success) {
        if (sendResponse.status === 429) {
          toast.error("Muitas tentativas. Aguarde 1 hora.");
        } else {
          toast.error(sendData.error || "Erro ao enviar codigo");
        }
        setIsLoading(false);
        return;
      }

      toast.success("Codigo enviado para seu WhatsApp!");
      setStep("code");
      setCountdown(60);
    } catch {
      toast.error("Erro de conexao. Tente novamente.");
    }

    setIsLoading(false);
  };

  const handleVerifyCode = async (codeOverride?: string) => {
    const codeToVerify = codeOverride || code;
    if (!codeToVerify || codeToVerify.length !== 6) {
      setError("Digite o codigo de 6 digitos");
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      const phoneDigits = phone.replace(/\D/g, "");
      const response = await fetch("/api/verify-phone", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "verify", phone: phoneDigits, code: codeToVerify }),
      });
      const data = await response.json();

      if (!response.ok || !data.verified) {
        if (data.maxAttempts) {
          toast.error("Muitas tentativas erradas. Solicite um novo codigo.");
          setStep("phone");
          setCode("");
        } else {
          setError(data.error || "Codigo invalido");
        }
        setIsLoading(false);
        return;
      }

      // Atualizar perfil com telefone verificado
      await getSupabase()
        .from("profiles")
        .update({
          phone: phoneDigits,
          phone_verified: true,
        })
        .eq("user_id", userId);

      toast.success("WhatsApp verificado!");
      onComplete();
    } catch {
      toast.error("Erro de conexao. Tente novamente.");
    }

    setIsLoading(false);
  };

  const handleResendCode = async () => {
    if (countdown > 0) return;
    setCode("");
    await handleSendCode();
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-neutral-50 p-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <Logo className="h-8 mx-auto mb-4" />
          <h1 className="text-xl font-semibold text-neutral-900">
            {userName ? `Ola, ${userName.split(" ")[0]}!` : "Quase la!"}
          </h1>
          <p className="text-sm text-neutral-500 mt-1">
            Confirme seu WhatsApp para continuar
          </p>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-sm border border-neutral-200">
          {step === "phone" && (
            <>
              <div className="flex items-center gap-2 mb-4 text-sm text-emerald-700 bg-emerald-50 p-3 rounded-lg">
                <MessageCircle size={16} />
                <span>Vamos enviar um codigo por WhatsApp</span>
              </div>

              <div className="space-y-3">
                <div>
                  <Label htmlFor="phone" className="text-sm font-medium text-neutral-700">
                    Seu WhatsApp
                  </Label>
                  <div className="relative mt-1">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" size={16} />
                    <Input
                      id="phone"
                      type="tel"
                      placeholder="(11) 99999-9999"
                      value={phone}
                      onChange={(e) => {
                        setPhone(formatPhone(e.target.value));
                        setError("");
                      }}
                      onKeyDown={(e) => e.key === "Enter" && handleSendCode()}
                      className="pl-9"
                      autoFocus
                    />
                  </div>
                  {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
                </div>

                <Button
                  onClick={handleSendCode}
                  disabled={isLoading}
                  className="w-full bg-emerald-500 hover:bg-emerald-600 text-white rounded-full"
                >
                  {isLoading ? (
                    <Loader2 className="animate-spin mr-2" size={16} />
                  ) : (
                    <MessageCircle className="mr-2" size={16} />
                  )}
                  Enviar codigo
                </Button>
              </div>
            </>
          )}

          {step === "code" && (
            <>
              <button
                onClick={() => { setStep("phone"); setCode(""); setError(""); }}
                className="flex items-center gap-1 text-sm text-neutral-500 hover:text-neutral-700 mb-4"
              >
                <ArrowLeft size={14} />
                Trocar numero
              </button>

              <p className="text-sm text-neutral-600 mb-4">
                Codigo enviado para <strong>{phone}</strong>
              </p>

              <div className="space-y-3">
                <div>
                  <Label htmlFor="code" className="text-sm font-medium text-neutral-700">
                    Codigo de 6 digitos
                  </Label>
                  <Input
                    ref={codeInputRef}
                    id="code"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    placeholder="000000"
                    value={code}
                    onChange={(e) => {
                      const val = e.target.value.replace(/\D/g, "").slice(0, 6);
                      setCode(val);
                      setError("");
                      if (val.length === 6) {
                        setTimeout(() => handleVerifyCode(val), 100);
                      }
                    }}
                    className="text-center text-2xl tracking-[0.5em] font-mono"
                  />
                  {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
                </div>

                <Button
                  onClick={handleVerifyCode}
                  disabled={isLoading || code.length !== 6}
                  className="w-full bg-emerald-500 hover:bg-emerald-600 text-white rounded-full"
                >
                  {isLoading ? (
                    <Loader2 className="animate-spin mr-2" size={16} />
                  ) : null}
                  Verificar
                </Button>

                <p className="text-center text-xs text-neutral-400">
                  {countdown > 0 ? (
                    `Reenviar em ${countdown}s`
                  ) : (
                    <button
                      onClick={handleResendCode}
                      className="text-emerald-600 hover:underline"
                    >
                      Reenviar codigo
                    </button>
                  )}
                </p>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
