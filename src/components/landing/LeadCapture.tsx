import { useState } from 'react';
import { Button } from '../common/Button';
import { Input } from '../common/Input';

export function LeadCapture() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      setError('Digite seu e-mail');
      return;
    }
    
    setError('');
    setLoading(true);
    
    try {
      // TODO: Integrar com backend/supabase
      await new Promise(resolve => setTimeout(resolve, 1000));
      setSuccess(true);
    } catch {
      setError('Ocorreu um erro. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="py-20 bg-gradient-to-r from-green-600 to-green-700">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
            Receba dicas semanais grátis
          </h2>
          <p className="text-xl text-green-100 mb-8 max-w-2xl mx-auto">
            Toda semana, enviamos dicas práticas, novidades do mercado e ferramentas exclusivas. 
            Junte-se a 1.400+ profissionais.
          </p>

          {!success ? (
            <form onSubmit={handleSubmit} className="max-w-md mx-auto">
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="flex-1">
                  <Input
                    type="email"
                    placeholder="Seu melhor e-mail"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    error={error}
                    className="bg-white"
                    required
                    aria-label="Endereço de e-mail para newsletter"
                  />
                </div>
                <Button type="submit" variant="secondary" size="lg" loading={loading}>
                  Quero receber
                </Button>
              </div>
              <p className="text-green-200 text-sm mt-4">
                🔒 Respeitamos sua privacidade. Cancele quando quiser.
              </p>
            </form>
          ) : (
            <div className="bg-white/10 backdrop-blur-sm text-white px-8 py-6 rounded-2xl max-w-md mx-auto">
              <div className="text-5xl mb-4">🎉</div>
              <p className="text-xl font-semibold mb-2">Inscrição confirmada!</p>
              <p className="text-green-100">
                Verifique seu e-mail para confirmar. Você receberá a primeira dica em breve!
              </p>
            </div>
          )}

          {/* Benefits list */}
          <div className="flex flex-wrap justify-center gap-6 mt-12 text-green-100">
            {[
              '📧 Dicas semanais exclusivas',
              '🎁 Ferramentas gratuitas',
              '📊 Relatórios do mercado',
              '🚀 Acesso antecipado',
            ].map((benefit, index) => (
              <div key={index} className="flex items-center gap-2">
                <span>{benefit}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
