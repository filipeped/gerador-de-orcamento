import { useState, useEffect, useRef } from "react";
import { Phone, Loader2, ArrowLeft } from "lucide-react";
import { Input } from "@/components/ui/input";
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
    let digits = value.replace(/\D/g, "");
    // Remover prefixo 55 se colou com +55
    if (digits.length > 11 && digits.startsWith("55")) {
      digits = digits.slice(2);
    }
    digits = digits.slice(0, 11);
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
    if (!codeToVerify || codeToVerify.length !== 4) {
      setError("Digite o codigo de 4 digitos");
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      const phoneDigits = phone.replace(/\D/g, "");
      const response = await fetch("/api/verify-phone", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "verify", phone: phoneDigits, code: codeToVerify, name: userName || '' }),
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

      // Enviar mensagem de boas-vindas via WhatsApp
      fetch("/api/verify-phone", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "send-welcome", phone: phoneDigits, name: userName || "" }),
      }).catch(() => {}); // Não bloqueia se falhar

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
    <div className="min-h-screen bg-neutral-50 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        {/* Logo */}
        <div className="flex justify-center mb-8">
          <a href="/">
            <Logo size="lg" />
          </a>
        </div>

        {/* Card */}
        <div className="bg-white rounded-2xl shadow-sm border border-neutral-200/80 p-8 animate-card-in">

          {step === "phone" && (
            <>
              <h2 className="text-2xl font-semibold tracking-tight text-neutral-900 text-center mb-2">
                {userName ? `Ola, ${userName.split(" ")[0]}!` : "Quase la!"}
              </h2>
              <p className="text-sm text-neutral-500 text-center mb-8">
                Confirme seu WhatsApp para continuar
              </p>

              <div className="space-y-5">
                <div className="space-y-1.5">
                  <label htmlFor="phone" className="text-xs font-medium text-neutral-500">Seu WhatsApp</label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400 w-4 h-4" />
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
                      className={`pl-10 h-12 rounded-xl border-neutral-200 text-base ${error ? "border-red-500" : ""}`}
                      autoFocus
                    />
                  </div>
                  {error && <p className="text-xs text-red-500">{error}</p>}
                </div>

                <button
                  onClick={handleSendCode}
                  disabled={isLoading}
                  className="w-full py-3 bg-primary hover:bg-primary/90 active:bg-primary/80 active:scale-[0.98] disabled:bg-neutral-300 text-white rounded-full text-sm font-medium transition-all flex items-center justify-center touch-feedback"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 w-4 h-4 animate-spin" />
                      Enviando...
                    </>
                  ) : (
                    "Enviar codigo via WhatsApp"
                  )}
                </button>

                <p className="text-xs text-center text-neutral-400">
                  Vamos enviar um codigo de 4 digitos para seu WhatsApp
                </p>
              </div>
            </>
          )}

          {step === "code" && (
            <>
              <button
                onClick={() => { setStep("phone"); setCode(""); setError(""); }}
                className="flex items-center text-xs text-neutral-400 hover:text-neutral-600 mb-6"
              >
                <ArrowLeft size={14} className="mr-1" />
                Trocar numero
              </button>

              <h2 className="text-2xl font-semibold tracking-tight text-neutral-900 text-center mb-2">
                Digite o codigo
              </h2>
              <p className="text-sm text-neutral-500 text-center mb-8">
                Enviamos para <strong>{phone}</strong>
              </p>

              <div className="space-y-5">
                <div className="space-y-1.5">
                  <label htmlFor="code" className="text-xs font-medium text-neutral-500">Codigo de verificacao</label>
                  <Input
                    ref={codeInputRef}
                    id="code"
                    type="text"
                    inputMode="numeric"
                    maxLength={4}
                    placeholder="0000"
                    value={code}
                    onChange={(e) => {
                      const val = e.target.value.replace(/\D/g, "").slice(0, 4);
                      setCode(val);
                      setError("");
                      if (val.length === 4) {
                        setTimeout(() => handleVerifyCode(val), 100);
                      }
                    }}
                    className={`text-center text-2xl tracking-[0.5em] h-14 font-mono rounded-xl border-neutral-200 ${error ? "border-red-500" : ""}`}
                  />
                  {error && <p className="text-xs text-red-500 text-center">{error}</p>}
                </div>

                <button
                  onClick={() => handleVerifyCode()}
                  disabled={isLoading || code.length !== 4}
                  className="w-full py-3 bg-primary hover:bg-primary/90 active:bg-primary/80 active:scale-[0.98] disabled:bg-neutral-300 text-white rounded-full text-sm font-medium transition-all flex items-center justify-center touch-feedback"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 w-4 h-4 animate-spin" />
                      Verificando...
                    </>
                  ) : (
                    "Verificar"
                  )}
                </button>

                <div className="text-center">
                  {countdown > 0 ? (
                    <p className="text-xs text-neutral-400">
                      Reenviar em {countdown}s
                    </p>
                  ) : (
                    <button
                      onClick={handleResendCode}
                      className="text-xs text-primary font-medium hover:text-primary/80"
                    >
                      Reenviar codigo
                    </button>
                  )}
                </div>
              </div>
            </>
          )}
        </div>

      </div>
    </div>
  );
}
