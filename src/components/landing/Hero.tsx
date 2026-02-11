import { useState } from 'react';
import { Button } from '../common/Button';
import { Input } from '../common/Input';

export function Hero() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    
    setLoading(true);
    // TODO: Integrar com backend
    await new Promise(resolve => setTimeout(resolve, 1000));
    setSuccess(true);
    setLoading(false);
  };

  return (
    <section className="relative min-h-screen flex items-center overflow-hidden bg-gradient-to-br from-green-50 via-white to-amber-50">
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-green-200 rounded-full opacity-30 blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-amber-200 rounded-full opacity-30 blur-3xl" />
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-green-100 rounded-full opacity-20 blur-3xl" />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Content */}
          <div className="text-center lg:text-left">
            <span className="inline-block px-4 py-2 bg-green-100 text-green-700 rounded-full text-sm font-medium mb-6 animate-fade-in">
              🌱 Para profissionais de plantas
            </span>
            
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-900 leading-tight mb-6">
              Tudo que você precisa para{' '}
              <span className="text-green-600 relative">
                crescer
                <svg className="absolute -bottom-2 left-0 w-full" viewBox="0 0 200 12" fill="none">
                  <path d="M2 10C50 4 150 4 198 10" stroke="#059669" strokeWidth="3" strokeLinecap="round"/>
                </svg>
              </span>{' '}
              no mundo das plantas
            </h1>
            
            <p className="text-xl text-gray-600 mb-8 max-w-xl mx-auto lg:mx-0">
              Ferramentas profissionais, conhecimento especializado e uma comunidade ativa para 
              jardineiros, paisagistas e floristas de todo o Brasil.
            </p>

            {/* Email capture form */}
            {!success ? (
              <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto lg:mx-0">
                <div className="flex-1">
                  <Input
                    type="email"
                    placeholder="Seu melhor e-mail"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    aria-label="Endereço de e-mail"
                  />
                </div>
                <Button type="submit" size="lg" loading={loading}>
                  Quero acesso gratuito
                </Button>
              </form>
            ) : (
              <div className="bg-green-100 text-green-800 px-6 py-4 rounded-lg max-w-md mx-auto lg:mx-0">
                <p className="font-medium">🎉 Cadastro realizado!</p>
                <p className="text-sm mt-1">Verifique seu e-mail para começar.</p>
              </div>
            )}

            <p className="text-sm text-gray-500 mt-4">
              ✓ Gratuito para começar &nbsp; ✓ Sem cartão de crédito &nbsp; ✓ Cancele quando quiser
            </p>

            {/* Social proof mini */}
            <div className="flex items-center justify-center lg:justify-start gap-4 mt-8">
              <div className="flex -space-x-2">
                {[1, 2, 3, 4, 5].map((i) => (
                  <div
                    key={i}
                    className="w-10 h-10 rounded-full bg-gradient-to-br from-green-400 to-green-600 border-2 border-white flex items-center justify-center text-white text-xs font-bold"
                  >
                    {String.fromCharCode(64 + i)}
                  </div>
                ))}
              </div>
              <div className="text-left">
                <p className="font-semibold text-gray-900">1.400+ profissionais</p>
                <p className="text-sm text-gray-500">já fazem parte</p>
              </div>
            </div>
          </div>

          {/* Image/Illustration */}
          <div className="relative hidden lg:block">
            <div className="relative w-full aspect-square max-w-lg mx-auto">
              {/* Plant illustration placeholder */}
              <div className="absolute inset-0 bg-gradient-to-br from-green-400 to-green-600 rounded-3xl transform rotate-3 opacity-20" />
              <div className="absolute inset-0 bg-gradient-to-br from-green-500 to-green-700 rounded-3xl flex items-center justify-center">
                <div className="text-center text-white p-8">
                  <div className="text-8xl mb-4">🌿</div>
                  <p className="text-2xl font-bold">Jardinei</p>
                  <p className="text-green-100">Sua plataforma de plantas</p>
                </div>
              </div>
              
              {/* Floating cards */}
              <div className="absolute -top-4 -left-4 bg-white rounded-xl shadow-lg p-4 animate-float">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-amber-100 rounded-lg flex items-center justify-center">
                    🧮
                  </div>
                  <div>
                    <p className="font-semibold text-sm">Calculadoras</p>
                    <p className="text-xs text-gray-500">Profissionais</p>
                  </div>
                </div>
              </div>
              
              <div className="absolute -bottom-4 -right-4 bg-white rounded-xl shadow-lg p-4 animate-float-delayed">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                    📚
                  </div>
                  <div>
                    <p className="font-semibold text-sm">500+ plantas</p>
                    <p className="text-xs text-gray-500">Catalogadas</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Scroll indicator */}
      <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 animate-bounce">
        <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
        </svg>
      </div>
    </section>
  );
}
