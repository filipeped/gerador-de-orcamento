import { useState } from 'react';

interface LeadCaptureState {
  loading: boolean;
  success: boolean;
  error: string | null;
}

interface LeadData {
  email: string;
  source?: string;
  tags?: string[];
}

export function useLeadCapture() {
  const [state, setState] = useState<LeadCaptureState>({
    loading: false,
    success: false,
    error: null,
  });

  const capture = async (data: LeadData): Promise<boolean> => {
    setState({ loading: true, success: false, error: null });

    try {
      // Validação básica
      if (!data.email || !data.email.includes('@')) {
        throw new Error('E-mail inválido');
      }

      // TODO: Integrar com Supabase
      // const { error } = await supabase
      //   .from('leads')
      //   .insert({
      //     email: data.email,
      //     source: data.source || 'landing',
      //     tags: data.tags || [],
      //     created_at: new Date().toISOString(),
      //   });
      //
      // if (error) throw error;

      // Simulação de API call
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Tracking (Google Analytics, etc)
      if (typeof window !== 'undefined' && (window as any).gtag) {
        (window as any).gtag('event', 'lead_capture', {
          event_category: 'engagement',
          event_label: data.source || 'landing',
        });
      }

      setState({ loading: false, success: true, error: null });
      return true;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao cadastrar. Tente novamente.';
      setState({ loading: false, success: false, error: errorMessage });
      return false;
    }
  };

  const reset = () => {
    setState({ loading: false, success: false, error: null });
  };

  return {
    ...state,
    capture,
    reset,
  };
}
