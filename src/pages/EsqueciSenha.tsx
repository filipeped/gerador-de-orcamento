import { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Mail, ArrowLeft, Loader2, CheckCircle, Phone, Lock, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Logo } from "@/components/Logo";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";

type Method = 'email' | 'whatsapp';
type Step = 'choose' | 'phone' | 'code' | 'newPassword' | 'emailSent';

export default function EsqueciSenha() {
  const navigate = useNavigate();
  const { resetPassword, login } = useAuth();

  const [method, setMethod] = useState<Method>('email');
  const [step, setStep] = useState<Step>('choose');
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [countdown, setCountdown] = useState(0);
  const [resetToken, setResetToken] = useState("");
  const [userId, setUserId] = useState("");

  const codeInputRef = useRef<HTMLInputElement>(null);

  // Countdown para reenviar código
  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [countdown]);

  // Focus no input de código
  useEffect(() => {
    if (step === 'code' && codeInputRef.current) {
      codeInputRef.current.focus();
    }
  }, [step]);

  const validateEmail = (email: string) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  // Normalizar telefone para formato padrão (11 dígitos)
  // Aceita TUDO: +55 47 98913-6827, 5547989136827, 47 8913-6827, (47) 98913-6827, etc.
  const normalizePhone = (value: string): string => {
    // Remove TUDO que não é número (+, espaços, traços, parênteses)
    let digits = value.replace(/\D/g, '');

    // Remove 55 do início se presente
    if (digits.startsWith('55')) {
      digits = digits.slice(2);
    }

    // Se tem 10 dígitos (sem o 9), adiciona o 9 após DDD
    if (digits.length === 10) {
      digits = digits.slice(0, 2) + '9' + digits.slice(2);
    }

    return digits;
  };

  // Formatar telefone para exibição bonita
  const formatPhone = (value: string) => {
    // Primeiro normaliza
    let numbers = value.replace(/\D/g, "");
    if (!numbers) return "";

    // Remove 55 se presente
    if (numbers.startsWith("55")) {
      numbers = numbers.slice(2);
    }

    // Limitar a 11 dígitos
    numbers = numbers.slice(0, 11);

    // Formatar para exibição
    if (numbers.length <= 2) {
      return `(${numbers}`;
    } else if (numbers.length <= 7) {
      return `(${numbers.slice(0, 2)}) ${numbers.slice(2)}`;
    } else {
      return `(${numbers.slice(0, 2)}) ${numbers.slice(2, 7)}-${numbers.slice(7)}`;
    }
  };

  // ============================================
  // EMAIL: Enviar link de recuperação
  // ============================================
  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email) {
      setError("E-mail é obrigatório");
      return;
    }

    if (!validateEmail(email)) {
      setError("E-mail inválido");
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      const result = await resetPassword(email);
      if (result.success) {
        setStep('emailSent');
        toast.success("E-mail enviado com sucesso!");
      } else {
        toast.error(result.error || "Erro ao enviar e-mail. Tente novamente.");
      }
    } catch {
      toast.error("Erro ao enviar e-mail. Tente novamente.");
    } finally {
      setIsLoading(false);
    }
  };

  // ============================================
  // WHATSAPP: Enviar código
  // ============================================
  const handleSendCode = async () => {
    const phoneDigits = normalizePhone(phone);

    if (!phoneDigits) {
      setError("WhatsApp é obrigatório");
      return;
    }
    if (phoneDigits.length < 10 || phoneDigits.length > 11) {
      setError("WhatsApp inválido");
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      const response = await fetch('/api/verify-phone', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'send-recovery', phone: phoneDigits }),
      });
      const data = await response.json();

      if (!response.ok || !data.success) {
        if (response.status === 404) {
          setError("WhatsApp não encontrado. Verifique o número ou crie uma conta.");
        } else if (response.status === 429) {
          toast.error("Muitas tentativas. Aguarde 1 hora.");
        } else {
          toast.error(data.error || "Erro ao enviar código");
        }
        setIsLoading(false);
        return;
      }

      if (data.userId) {
        setUserId(data.userId);
      }
      toast.success("Código enviado para seu WhatsApp!");
      setStep('code');
      setCountdown(60);
    } catch (error) {
      console.error('Erro ao enviar código:', error);
      toast.error("Erro de conexão. Tente novamente.");
    }

    setIsLoading(false);
  };

  // ============================================
  // WHATSAPP: Verificar código
  // ============================================
  const handleVerifyCode = async (codeOverride?: string) => {
    const codeToVerify = codeOverride || code;
    if (!codeToVerify || codeToVerify.length !== 4) {
      setError("Digite o código de 4 dígitos");
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      const phoneDigits = normalizePhone(phone);
      const response = await fetch('/api/verify-phone', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'verify-recovery',
          phone: phoneDigits,
          code: codeToVerify,
        }),
      });
      const data = await response.json();

      if (!response.ok || !data.verified) {
        if (data.maxAttempts) {
          toast.error("Muitas tentativas erradas. Solicite um novo código.");
          setStep('phone');
          setCode("");
        } else {
          setError(data.error || "Código inválido");
        }
        setIsLoading(false);
        return;
      }

      setResetToken(data.resetToken);
      if (data.userId) {
        setUserId(data.userId);
      }
      toast.success("Código verificado!");
      setStep('newPassword');
    } catch (error) {
      console.error('Erro ao verificar código:', error);
      toast.error("Erro de conexão. Tente novamente.");
    }

    setIsLoading(false);
  };

  // ============================================
  // WHATSAPP: Definir nova senha
  // ============================================
  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!newPassword) {
      setError("Senha é obrigatória");
      return;
    }
    if (newPassword.length < 8) {
      setError("Senha deve ter pelo menos 8 caracteres");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("As senhas não coincidem");
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      const phoneDigits = normalizePhone(phone);
      const response = await fetch('/api/verify-phone', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'reset-password',
          phone: phoneDigits,
          newPassword,
          userId,
          resetToken,
        }),
      });
      const data = await response.json();

      if (!response.ok || !data.success) {
        toast.error(data.error || "Erro ao atualizar senha");
        setIsLoading(false);
        return;
      }

      toast.success("Senha atualizada com sucesso!");

      // Tentar fazer login automático
      // Buscar o email do usuário para login
      navigate("/login");
    } catch (error) {
      console.error('Erro ao resetar senha:', error);
      toast.error("Erro de conexão. Tente novamente.");
    }

    setIsLoading(false);
  };

  // Reenviar código
  const handleResendCode = async () => {
    if (countdown > 0) return;
    setCode('');
    await handleSendCode();
  };

  // Voltar para step anterior
  const handleBack = () => {
    setError("");
    if (step === 'phone') {
      setStep('choose');
    } else if (step === 'code') {
      setStep('phone');
      setCode('');
    } else if (step === 'newPassword') {
      setStep('code');
    }
  };

  // ============================================
  // RENDER: Email enviado (sucesso)
  // ============================================
  if (step === 'emailSent') {
    return (
      <div className="min-h-screen bg-muted flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
        <div className="absolute inset-0 -z-10 overflow-hidden">
          <div className="absolute top-0 right-0 w-96 h-96 bg-verde-100 rounded-full blur-3xl opacity-50" />
          <div className="absolute bottom-0 left-0 w-96 h-96 bg-verde-200 rounded-full blur-3xl opacity-30" />
        </div>

        <div className="sm:mx-auto sm:w-full sm:max-w-md">
          <div className="flex justify-center mb-8">
            <Link to="/">
              <Logo size="lg" />
            </Link>
          </div>

          <div className="bg-card rounded-2xl shadow-xl border border-border p-8 text-center">
            <div className="w-16 h-16 bg-verde-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle className="text-primary" size={32} />
            </div>

            <h2 className="text-2xl font-display font-bold mb-4">
              Verifique seu e-mail
            </h2>

            <p className="text-muted-foreground mb-6">
              Enviamos um link de recuperação para <strong>{email}</strong>.
              Verifique sua caixa de entrada e siga as instruções.
            </p>

            <div className="space-y-4">
              <Button variant="outline" className="w-full" onClick={() => setStep('choose')}>
                Tentar outro método
              </Button>

              <Link
                to="/login"
                className="inline-flex items-center gap-2 text-sm text-primary hover:underline"
              >
                <ArrowLeft size={16} />
                Voltar para o login
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-verde-100 rounded-full blur-3xl opacity-50" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-verde-200 rounded-full blur-3xl opacity-30" />
      </div>

      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="flex justify-center mb-8">
          <Link to="/">
            <Logo size="lg" />
          </Link>
        </div>

        <div className="bg-card rounded-2xl shadow-xl border border-border p-8">
          {/* Header com botão voltar */}
          {step !== 'choose' && (
            <button
              onClick={handleBack}
              className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6"
            >
              <ArrowLeft size={16} />
              Voltar
            </button>
          )}

          {step === 'choose' && (
            <Link
              to="/login"
              className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6"
            >
              <ArrowLeft size={16} />
              Voltar
            </Link>
          )}

          {/* ============================================ */}
          {/* STEP: ESCOLHER MÉTODO */}
          {/* ============================================ */}
          {step === 'choose' && (
            <>
              <h2 className="text-2xl font-display font-bold mb-2">
                Esqueceu sua senha?
              </h2>
              <p className="text-muted-foreground mb-8">
                Escolha como deseja recuperar sua senha
              </p>

              <div className="space-y-4">
                {/* Opção Email */}
                <button
                  onClick={() => {
                    setMethod('email');
                    setStep('choose');
                  }}
                  className={`w-full p-4 rounded-xl border-2 text-left transition-all ${
                    method === 'email'
                      ? 'border-primary bg-primary/5'
                      : 'border-border hover:border-primary/50'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                      method === 'email' ? 'bg-primary text-white' : 'bg-muted'
                    }`}>
                      <Mail size={20} />
                    </div>
                    <div>
                      <p className="font-medium">Via E-mail</p>
                      <p className="text-sm text-muted-foreground">
                        Receba um link no seu e-mail
                      </p>
                    </div>
                  </div>
                </button>

                {/* Opção WhatsApp */}
                <button
                  onClick={() => {
                    setMethod('whatsapp');
                    setStep('choose');
                  }}
                  className={`w-full p-4 rounded-xl border-2 text-left transition-all ${
                    method === 'whatsapp'
                      ? 'border-primary bg-primary/5'
                      : 'border-border hover:border-primary/50'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                      method === 'whatsapp' ? 'bg-primary text-white' : 'bg-muted'
                    }`}>
                      <Phone size={20} />
                    </div>
                    <div>
                      <p className="font-medium">Via WhatsApp</p>
                      <p className="text-sm text-muted-foreground">
                        Receba um código no seu WhatsApp
                      </p>
                    </div>
                  </div>
                </button>

                {/* Botão Continuar */}
                <Button
                  className="w-full mt-4"
                  size="lg"
                  onClick={() => {
                    if (method === 'email') {
                      // Mostrar form de email inline
                      setStep('choose'); // mantém, mas vai mostrar o form abaixo
                    } else {
                      setStep('phone');
                    }
                  }}
                >
                  Continuar
                </Button>
              </div>

              {/* Form de Email (mostrado após clicar continuar com email selecionado) */}
              {method === 'email' && (
                <form onSubmit={handleEmailSubmit} className="mt-6 pt-6 border-t space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="email">E-mail</Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
                      <Input
                        id="email"
                        type="email"
                        placeholder="seu@email.com"
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          if (error) setError("");
                        }}
                        className={`pl-10 ${error && method === 'email' ? "border-destructive" : ""}`}
                        disabled={isLoading}
                      />
                    </div>
                    {error && method === 'email' && (
                      <p className="text-sm text-destructive">{error}</p>
                    )}
                  </div>

                  <Button type="submit" className="w-full" size="lg" disabled={isLoading}>
                    {isLoading ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Enviando...
                      </>
                    ) : (
                      "Enviar link de recuperação"
                    )}
                  </Button>
                </form>
              )}
            </>
          )}

          {/* ============================================ */}
          {/* STEP: TELEFONE (WhatsApp) */}
          {/* ============================================ */}
          {step === 'phone' && (
            <>
              <h2 className="text-2xl font-display font-bold mb-2">
                Recuperar via WhatsApp
              </h2>
              <p className="text-muted-foreground mb-8">
                Digite o WhatsApp cadastrado na sua conta
              </p>

              <div className="space-y-5">
                <div className="space-y-2">
                  <Label htmlFor="phone">WhatsApp</Label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
                    <Input
                      id="phone"
                      type="tel"
                      placeholder="(11) 99999-9999"
                      value={phone}
                      onChange={(e) => {
                        setPhone(formatPhone(e.target.value));
                        if (error) setError("");
                      }}
                      className={`pl-10 ${error ? "border-destructive" : ""}`}
                      disabled={isLoading}
                      autoFocus
                    />
                  </div>
                  {error && (
                    <p className="text-sm text-destructive">{error}</p>
                  )}
                </div>

                <Button
                  onClick={handleSendCode}
                  className="w-full"
                  size="lg"
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Enviando...
                    </>
                  ) : (
                    "Enviar código via WhatsApp"
                  )}
                </Button>
              </div>
            </>
          )}

          {/* ============================================ */}
          {/* STEP: CÓDIGO */}
          {/* ============================================ */}
          {step === 'code' && (
            <>
              <h2 className="text-2xl font-display font-bold mb-2">
                Digite o código
              </h2>
              <p className="text-muted-foreground mb-8">
                Enviamos para <strong>{phone}</strong>
              </p>

              <div className="space-y-5">
                <div className="space-y-2">
                  <Label htmlFor="code">Código de verificação</Label>
                  <Input
                    ref={codeInputRef}
                    id="code"
                    type="text"
                    inputMode="numeric"
                    maxLength={4}
                    placeholder="0000"
                    value={code}
                    onChange={(e) => {
                      const value = e.target.value.replace(/\D/g, '').slice(0, 4);
                      setCode(value);
                      if (error) setError("");
                      if (value.length === 4) {
                        setTimeout(() => handleVerifyCode(value), 100);
                      }
                    }}
                    className={`text-center text-2xl tracking-[0.5em] h-14 font-mono ${error ? "border-destructive" : ""}`}
                    disabled={isLoading}
                  />
                  {error && (
                    <p className="text-sm text-destructive text-center">{error}</p>
                  )}
                </div>

                <Button
                  onClick={() => handleVerifyCode()}
                  className="w-full"
                  size="lg"
                  disabled={isLoading || code.length !== 4}
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Verificando...
                    </>
                  ) : (
                    "Verificar código"
                  )}
                </Button>

                <div className="text-center">
                  {countdown > 0 ? (
                    <p className="text-sm text-muted-foreground">
                      Reenviar código em {countdown}s
                    </p>
                  ) : (
                    <button
                      type="button"
                      onClick={handleResendCode}
                      className="text-sm text-primary font-medium hover:underline"
                    >
                      Reenviar código
                    </button>
                  )}
                </div>
              </div>
            </>
          )}

          {/* ============================================ */}
          {/* STEP: NOVA SENHA */}
          {/* ============================================ */}
          {step === 'newPassword' && (
            <>
              <div className="w-12 h-12 bg-verde-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="text-primary" size={24} />
              </div>
              <h2 className="text-2xl font-display font-bold mb-2 text-center">
                WhatsApp verificado!
              </h2>
              <p className="text-muted-foreground mb-8 text-center">
                Agora crie uma nova senha
              </p>

              <form onSubmit={handleResetPassword} className="space-y-5">
                <div className="space-y-2">
                  <Label htmlFor="newPassword">Nova senha</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
                    <Input
                      id="newPassword"
                      type={showPassword ? "text" : "password"}
                      placeholder="Mínimo 8 caracteres"
                      value={newPassword}
                      onChange={(e) => {
                        setNewPassword(e.target.value);
                        if (error) setError("");
                      }}
                      className={`pl-10 pr-10 ${error ? "border-destructive" : ""}`}
                      disabled={isLoading}
                      autoFocus
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    >
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="confirmPassword">Confirmar senha</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
                    <Input
                      id="confirmPassword"
                      type={showPassword ? "text" : "password"}
                      placeholder="Repita a senha"
                      value={confirmPassword}
                      onChange={(e) => {
                        setConfirmPassword(e.target.value);
                        if (error) setError("");
                      }}
                      className={`pl-10 ${error ? "border-destructive" : ""}`}
                      disabled={isLoading}
                    />
                  </div>
                  {error && (
                    <p className="text-sm text-destructive">{error}</p>
                  )}
                </div>

                <Button type="submit" className="w-full" size="lg" disabled={isLoading}>
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Atualizando...
                    </>
                  ) : (
                    "Salvar nova senha"
                  )}
                </Button>
              </form>
            </>
          )}

          {/* Link para login */}
          <p className="text-center text-sm text-muted-foreground mt-8">
            Lembrou sua senha?{" "}
            <Link to="/login" className="text-primary font-medium hover:underline">
              Fazer login
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
