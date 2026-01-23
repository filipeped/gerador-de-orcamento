import { useEffect, useState, useRef } from "react";
import { useParams } from "react-router-dom";
import { useProposals, Proposal } from "@/contexts/ProposalsContext";
import { getSupabase } from "@/lib/supabase";
import {
  Check,
  AlertCircle,
  CheckCircle2,
  Download,
  Leaf,
  Loader2,
  MessageCircle,
  CreditCard,
  QrCode,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { trackPageView, trackViewContent } from "@/services/metaPixel";

interface ProposalStyle {
  showLogo: boolean;
  showCnpj: boolean;
  showAddress: boolean;
  showInstagram: boolean;
  showBio: boolean;
  primaryColor: string;
  footerText: string;
}

interface ProfileData {
  bio: string;
  instagram: string;
  cnpj: string;
  address: string;
  logoUrl: string;
}

const defaultStyle: ProposalStyle = {
  showLogo: true,
  showCnpj: true,
  showAddress: true,
  showInstagram: true,
  showBio: true,
  primaryColor: "#16a34a",
  footerText: "",
};

const defaultProfile: ProfileData = {
  bio: "",
  instagram: "",
  cnpj: "",
  address: "",
  logoUrl: "",
};

// Verifica se é um UUID válido
const isUUID = (str: string): boolean => {
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  return uuidRegex.test(str);
};

export default function PropostaPublica() {
  const { id } = useParams<{ id: string }>();
  const { getProposal, getProposalById, markAsViewed, markAsApproved } = useProposals();
  const [isAccepting, setIsAccepting] = useState(false);
  const [accepted, setAccepted] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [proposal, setProposal] = useState<Proposal | null>(null);
  const [style, setStyle] = useState<ProposalStyle>(defaultStyle);
  const [profileData, setProfileData] = useState<ProfileData>(defaultProfile);
  const hasTracked = useRef(false);

  // Payment state
  const [isCreatingPayment, setIsCreatingPayment] = useState(false);
  const [paymentUrl, setPaymentUrl] = useState<string | null>(null);
  const [showPaymentOption, setShowPaymentOption] = useState(false);

  // 🎯 Tracking: PageView + ViewContent (cliente vendo proposta)
  useEffect(() => {
    if (!hasTracked.current) {
      hasTracked.current = true;

      // PageView imediato
      trackPageView().then((success) => {
        console.log('📄 PropostaPublica: PageView tracked:', success);
      });

      // ViewContent após 2 segundos (cliente está vendo a proposta)
      setTimeout(() => {
        trackViewContent().then((success) => {
          console.log('👁️ PropostaPublica: ViewContent tracked:', success);
        });
      }, 2000);
    }
  }, []);

  // Load style settings and profile data from Supabase based on proposal owner
  const fetchProposalStyleAndProfile = async (proposalId: string) => {
    try {
      // First, get the user_id from the proposal
      const column = isUUID(proposalId) ? "id" : "short_id";

      const { data: proposalData, error: proposalError } = await getSupabase()
        .from("proposals")
        .select("user_id")
        .eq(column, proposalId)
        .single();

      if (proposalError || !proposalData?.user_id) return;

      // Fetch style settings and profile data in parallel
      const [styleResult, profileResult] = await Promise.all([
        getSupabase()
          .from("proposal_settings")
          .select("*")
          .eq("user_id", proposalData.user_id)
          .maybeSingle(),
        getSupabase()
          .from("profiles")
          .select("bio, instagram, cnpj, address, logo_url")
          .eq("user_id", proposalData.user_id)
          .single()
      ]);

      // Set style settings
      if (!styleResult.error && styleResult.data) {
        setStyle({
          showLogo: styleResult.data.show_logo ?? true,
          showCnpj: styleResult.data.show_cnpj ?? true,
          showAddress: styleResult.data.show_address ?? true,
          showInstagram: styleResult.data.show_instagram ?? true,
          showBio: styleResult.data.show_bio ?? true,
          primaryColor: styleResult.data.primary_color || "#16a34a",
          footerText: styleResult.data.footer_text || "",
        });
      }

      // Set profile data
      if (!profileResult.error && profileResult.data) {
        setProfileData({
          bio: profileResult.data.bio || "",
          instagram: profileResult.data.instagram || "",
          cnpj: profileResult.data.cnpj || "",
          address: profileResult.data.address || "",
          logoUrl: profileResult.data.logo_url || "",
        });
      }
    } catch (error) {
      console.error("Error fetching proposal style and profile:", error);
    }
  };

  useEffect(() => {
    if (id) {
      fetchProposalStyleAndProfile(id);
    }
  }, [id]);

  useEffect(() => {
    const fetchProposal = async () => {
      if (!id) {
        setIsLoading(false);
        return;
      }

      const localProposal = getProposal(id);
      if (localProposal) {
        setProposal(localProposal);
        setIsLoading(false);
        return;
      }

      try {
        const dbProposal = await getProposalById(id);
        setProposal(dbProposal);
      } catch (error) {
        console.error("Erro ao buscar proposta:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchProposal();
  }, [id, getProposal, getProposalById]);

  useEffect(() => {
    if (proposal && proposal.status === "sent") {
      markAsViewed(proposal.id);
    }
  }, [proposal?.id, proposal?.status, markAsViewed]);

  // Loading
  if (isLoading) {
    return (
      <div className="min-h-screen bg-stone-100 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 text-stone-400 animate-spin mx-auto mb-3" />
          <p className="text-stone-500 text-sm">Carregando documento...</p>
        </div>
      </div>
    );
  }

  if (!proposal) {
    return (
      <div className="min-h-screen bg-stone-100 flex items-center justify-center p-6">
        <div className="text-center bg-white border border-stone-200 p-8 max-w-md">
          <AlertCircle className="w-12 h-12 text-stone-300 mx-auto mb-4" />
          <h1 className="text-lg font-medium text-stone-900 mb-2">Documento não encontrado</h1>
          <p className="text-stone-500 text-sm">Este link pode estar incorreto ou o documento foi removido.</p>
        </div>
      </div>
    );
  }

  const isExpired = new Date(proposal.validUntil) < new Date();
  const isApproved = proposal.status === "approved";
  const showApproved = accepted || isApproved;

  const whatsappNumber = proposal.company?.phone?.replace(/\D/g, '') || '';
  const whatsappLink = whatsappNumber
    ? `https://wa.me/55${whatsappNumber}?text=${encodeURIComponent(`Olá! Tenho interesse na proposta #${proposal.id.slice(-6).toUpperCase()}`)}`
    : '';

  const handleAccept = async () => {
    setIsAccepting(true);
    try {
      // Chamar API para aprovar (não requer autenticação)
      const response = await fetch('/api/approve-proposal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          proposalId: proposal.id,
          clientName: proposal.client.name,
        }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setAccepted(true);
        setShowPaymentOption(true);
      } else {
        console.error('Erro ao aprovar:', data);
        alert('Erro ao aprovar proposta. Tente novamente.');
      }
    } catch (error) {
      console.error('Erro ao aprovar proposta:', error);
      alert('Erro ao aprovar proposta. Tente novamente.');
    } finally {
      setIsAccepting(false);
    }
  };

  const handleCreatePayment = async () => {
    if (!proposal) return;

    setIsCreatingPayment(true);
    try {
      const response = await fetch('/api/create-proposal-payment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          proposalId: proposal.id,
          clientName: proposal.client.name,
          clientEmail: null,
          amount: proposal.total,
          description: proposal.title,
        }),
      });

      const data = await response.json();

      if (data.success && data.paymentUrl) {
        setPaymentUrl(data.paymentUrl);
        // Abrir em nova aba
        window.open(data.paymentUrl, '_blank');
      } else {
        console.error('Erro ao criar pagamento:', data);
      }
    } catch (error) {
      console.error('Erro ao criar pagamento:', error);
    } finally {
      setIsCreatingPayment(false);
    }
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(value);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("pt-BR");
  };

  const formatDateLong = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100 py-4 sm:py-8 px-2 sm:px-4">
      {/* Print styles */}
      <style>{`
        @media print {
          @page { margin: 15mm; size: A4; }
          body { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
          .no-print { display: none !important; }
        }
      `}</style>

      {/* Documento */}
      <div className="max-w-[800px] mx-auto">
        {/* Papel */}
        <div id="proposta-documento" className="bg-white shadow-xl rounded-sm border border-slate-200 overflow-hidden">

          {/* Barra colorida */}
          <div className="h-1" style={{ backgroundColor: style.primaryColor }} />

          {/* Cabeçalho */}
          <div className="border-b border-slate-200 p-4 sm:p-8">
            <div className="flex justify-between items-start">
              {/* Empresa */}
              <div className="flex items-start gap-2 sm:gap-4">
                {style.showLogo && (
                  (proposal.company?.logoUrl || profileData.logoUrl) ? (
                    <img
                      src={profileData.logoUrl || proposal.company?.logoUrl}
                      alt={proposal.company?.name || "Logo"}
                      className="w-10 h-10 sm:w-16 sm:h-16 object-contain"
                    />
                  ) : (
                    <div
                      className="w-10 h-10 sm:w-16 sm:h-16 rounded-lg flex items-center justify-center"
                      style={{ backgroundColor: `${style.primaryColor}15` }}
                    >
                      <Leaf className="w-5 h-5 sm:w-8 sm:h-8" style={{ color: style.primaryColor }} />
                    </div>
                  )
                )}
                <div>
                  <h1 className="text-sm sm:text-xl font-bold text-stone-900 uppercase tracking-wide">
                    {proposal.company?.name || "Empresa"}
                  </h1>
                  {style.showCnpj && profileData.cnpj && (
                    <p className="text-stone-500 text-xs sm:text-sm mt-0.5">{profileData.cnpj}</p>
                  )}
                  {proposal.company?.phone && (
                    <p className="text-stone-600 text-xs sm:text-sm mt-1">{proposal.company.phone}</p>
                  )}
                  {proposal.company?.email && (
                    <p className="text-stone-600 text-xs sm:text-sm">{proposal.company.email}</p>
                  )}
                  {style.showAddress && profileData.address && (
                    <p className="text-stone-500 text-xs sm:text-sm">{profileData.address}</p>
                  )}
                  {style.showInstagram && profileData.instagram && (
                    <p className="text-xs sm:text-sm mt-0.5" style={{ color: style.primaryColor }}>
                      {profileData.instagram}
                    </p>
                  )}
                </div>
              </div>

              {/* Número e Status */}
              <div className="text-right">
                <p className="text-lg sm:text-2xl font-bold text-stone-900">ORÇAMENTO</p>
                <p className="text-stone-600 text-xs sm:text-base mt-1">Nº {proposal.id.slice(-6).toUpperCase()}</p>
                {showApproved && (
                  <span className="inline-flex items-center gap-1 mt-2 px-3 py-1 bg-emerald-50 text-emerald-700 rounded-full text-xs font-semibold">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Aprovado
                  </span>
                )}
                {isExpired && !showApproved && (
                  <span className="inline-flex items-center gap-1 mt-2 px-3 py-1 bg-red-50 text-red-600 rounded-full text-xs font-semibold">
                    <AlertCircle className="w-3.5 h-3.5" />
                    Expirado
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Info Cliente e Datas */}
          <div className="grid grid-cols-2 border-b border-stone-200">
            <div className="p-3 sm:p-6 border-r border-stone-200">
              <p className="text-xs text-stone-400 uppercase tracking-wider mb-1 sm:mb-2">Cliente</p>
              <p className="font-semibold text-stone-900 text-xs sm:text-base">{proposal.client.name}</p>
              {proposal.client.phone && (
                <p className="text-stone-600 text-xs sm:text-sm mt-1">{proposal.client.phone}</p>
              )}
              {proposal.client.email && (
                <p className="text-stone-600 text-xs sm:text-sm">{proposal.client.email}</p>
              )}
            </div>
            <div className="p-3 sm:p-6">
              <div className="grid grid-cols-2 gap-2 sm:gap-4">
                <div>
                  <p className="text-xs text-stone-400 uppercase tracking-wider mb-1 sm:mb-2">Data</p>
                  <p className="text-stone-900 text-xs sm:text-base">{formatDate(proposal.createdAt)}</p>
                </div>
                <div>
                  <p className="text-xs text-stone-400 uppercase tracking-wider mb-1 sm:mb-2">Validade</p>
                  <p className={cn(
                    "text-xs sm:text-base",
                    isExpired ? "text-red-500" : "text-stone-900"
                  )}>
                    {formatDate(proposal.validUntil)}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Título do Serviço */}
          <div className="px-3 sm:px-6 py-3 sm:py-4 bg-stone-50 border-b border-stone-200">
            <p className="text-xs text-stone-400 uppercase tracking-wider mb-1">Referente a</p>
            <p className="font-semibold text-stone-900 text-xs sm:text-base">{proposal.title}</p>
          </div>

          {/* Apresentação da Empresa (Bio) */}
          {style.showBio && profileData.bio && (
            <div className="px-3 sm:px-6 py-3 sm:py-4 border-b border-stone-200">
              <p className="text-xs text-stone-400 uppercase tracking-wider mb-1 sm:mb-2">Sobre nós</p>
              <p className="text-stone-700 text-xs sm:text-sm italic">"{profileData.bio}"</p>
            </div>
          )}

          {/* Tabela de Itens */}
          <div className="p-3 sm:p-6">
            <table className="w-full text-xs sm:text-sm">
              <thead>
                <tr className="border-b-2 border-stone-300">
                  <th className="text-left py-2 sm:py-3 text-xs text-stone-500 uppercase tracking-wider font-medium">Item</th>
                  <th className="text-center py-2 sm:py-3 text-xs text-stone-500 uppercase tracking-wider font-medium w-8 sm:w-20">Qtd</th>
                  <th className="text-right py-2 sm:py-3 text-xs text-stone-500 uppercase tracking-wider font-medium w-16 sm:w-28">Unit.</th>
                  <th className="text-right py-2 sm:py-3 text-xs text-stone-500 uppercase tracking-wider font-medium w-16 sm:w-28">Total</th>
                </tr>
              </thead>
              <tbody>
                {proposal.items.map((item, index) => (
                  <tr key={item.id} className="border-b border-stone-100">
                    <td className="py-2 sm:py-4">
                      <div className="flex items-center gap-2 sm:gap-3">
                        {item.imageUrl ? (
                          <img
                            src={item.imageUrl}
                            alt={item.name}
                            className="w-8 h-8 sm:w-12 sm:h-12 object-cover border border-stone-200"
                          />
                        ) : (
                          <div className="w-8 h-8 sm:w-12 sm:h-12 bg-emerald-50 border border-emerald-100 flex items-center justify-center">
                            <Leaf className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-400" />
                          </div>
                        )}
                        <div>
                          <p className="font-medium text-stone-900 text-xs sm:text-base">{item.name}</p>
                          {item.description && (
                            <p className="text-xs text-stone-500 mt-0.5 hidden sm:block">{item.description}</p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="py-2 sm:py-4 text-center text-stone-700">{item.quantity}</td>
                    <td className="py-2 sm:py-4 text-right text-stone-700">{formatCurrency(item.unitPrice)}</td>
                    <td className="py-2 sm:py-4 text-right font-medium text-stone-900">
                      {formatCurrency(item.quantity * item.unitPrice)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Total */}
            <div className="mt-4 sm:mt-6 flex justify-end">
              <div className="w-44 sm:w-64">
                <div className="flex justify-between py-1 sm:py-2 border-b border-stone-200">
                  <span className="text-stone-600 text-xs sm:text-base">Subtotal</span>
                  <span className="text-stone-900 text-xs sm:text-base">{formatCurrency(proposal.total)}</span>
                </div>
                <div className="flex justify-between py-2 sm:py-3 border-b-2 border-stone-800">
                  <span className="font-bold text-stone-900 text-sm sm:text-lg">TOTAL</span>
                  <span className="font-bold text-stone-900 text-sm sm:text-lg">{formatCurrency(proposal.total)}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Condições */}
          <div className="px-3 sm:px-6 py-3 sm:py-5 bg-stone-50 border-t border-stone-200">
            <p className="text-xs text-stone-400 uppercase tracking-wider mb-2 sm:mb-3">Condições de Pagamento</p>
            <ul className="text-xs text-stone-600 space-y-0.5 sm:space-y-1">
              <li>• 50% no fechamento do contrato</li>
              <li>• 50% na conclusão do serviço</li>
              <li>• Formas: PIX, transferência ou dinheiro</li>
            </ul>
          </div>

          {/* Observações */}
          {proposal.notes && (
            <div className="px-3 sm:px-6 py-3 sm:py-5 border-t border-stone-200">
              <p className="text-xs text-stone-400 uppercase tracking-wider mb-1 sm:mb-2">Observações</p>
              <p className="text-stone-700 text-xs sm:text-sm">{proposal.notes}</p>
            </div>
          )}

          {/* Termos */}
          <div className="px-3 sm:px-6 py-3 sm:py-5 border-t border-stone-200">
            <p className="text-xs text-stone-400 uppercase tracking-wider mb-2 sm:mb-3">Termos</p>
            <ul className="text-xs text-stone-600 space-y-0.5 sm:space-y-1">
              <li>• Proposta válida até {formatDateLong(proposal.validUntil)}</li>
              <li>• Garantia de 30 dias após a conclusão do serviço</li>
              <li>• Materiais inclusos conforme especificado acima</li>
              <li>• Prazo de execução a combinar após aprovação</li>
            </ul>
          </div>

          {/* Assinatura / Aprovação */}
          <div className="px-3 sm:px-6 py-4 sm:py-6 border-t border-slate-200">
            {showApproved ? (
              <div className="text-center">
                <div className="inline-block border-2 border-emerald-600 px-4 sm:px-8 py-3 sm:py-4 mb-4">
                  <CheckCircle2 className="w-6 h-6 sm:w-8 sm:h-8 text-emerald-600 mx-auto mb-2" />
                  <p className="font-bold text-emerald-700 uppercase tracking-wide text-sm sm:text-base">Proposta Aprovada</p>
                  <p className="text-xs sm:text-sm text-emerald-600 mt-1">
                    Aprovado por {proposal.client.name.split(' ')[0]}
                  </p>
                </div>

                {/* Opção de pagamento */}
                {(showPaymentOption || accepted) && !paymentUrl && (
                  <div className="mt-4 p-4 bg-stone-50 rounded-lg border border-stone-200 no-print">
                    <p className="text-sm text-stone-600 mb-3">
                      Deseja realizar o pagamento agora?
                    </p>
                    <button
                      onClick={handleCreatePayment}
                      disabled={isCreatingPayment}
                      className="inline-flex items-center gap-2 px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-400 text-white font-medium rounded-lg transition-colors text-sm"
                    >
                      {isCreatingPayment ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          Gerando link...
                        </>
                      ) : (
                        <>
                          <QrCode className="w-4 h-4" />
                          Pagar via PIX / Cartão
                        </>
                      )}
                    </button>
                    <p className="text-xs text-stone-400 mt-2">
                      Você será redirecionado para um ambiente seguro
                    </p>
                  </div>
                )}

                {paymentUrl && (
                  <div className="mt-4 p-4 bg-emerald-50 rounded-lg border border-emerald-200 no-print">
                    <p className="text-sm text-emerald-700 mb-2">
                      Link de pagamento gerado!
                    </p>
                    <a
                      href={paymentUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-medium rounded-lg transition-colors text-sm"
                    >
                      <CreditCard className="w-4 h-4" />
                      Abrir Pagamento
                    </a>
                  </div>
                )}

                <p className="text-xs text-stone-500 mt-3 sm:mt-4">
                  Entraremos em contato para dar início ao projeto
                </p>
              </div>
            ) : !isExpired ? (
              <div className="text-center">
                <p className="text-xs sm:text-sm text-stone-600 mb-3 sm:mb-4">
                  Para aprovar esta proposta, clique no botão abaixo:
                </p>
                <button
                  onClick={handleAccept}
                  disabled={isAccepting}
                  className="inline-flex items-center gap-2 px-6 sm:px-8 py-2.5 sm:py-3 bg-primary hover:bg-primary/90 disabled:bg-primary/50 text-white font-medium transition-colors no-print text-sm sm:text-base"
                >
                  {isAccepting ? (
                    <>
                      <Loader2 className="w-4 h-4 sm:w-5 sm:h-5 animate-spin" />
                      Processando...
                    </>
                  ) : (
                    <>
                      <Check className="w-4 h-4 sm:w-5 sm:h-5" />
                      Aprovar Orçamento
                    </>
                  )}
                </button>
              </div>
            ) : (
              <div className="text-center">
                <p className="text-red-500 font-medium">Esta proposta expirou</p>
                <p className="text-sm text-stone-500 mt-1">Entre em contato para solicitar uma nova</p>
              </div>
            )}
          </div>
        </div>

        {/* Rodapé com contatos */}
        <div className="mt-4 sm:mt-6 flex justify-center gap-2 sm:gap-3 no-print">
          {whatsappLink && (
            <a
              href={whatsappLink}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 sm:gap-2 px-3 sm:px-5 py-2 sm:py-2.5 bg-white border border-slate-200 hover:border-slate-300 text-slate-600 text-xs sm:text-sm rounded-md transition-colors"
            >
              <MessageCircle className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              WhatsApp
            </a>
          )}
          <button
            onClick={() => window.print()}
            className="flex items-center gap-1.5 sm:gap-2 px-3 sm:px-5 py-2 sm:py-2.5 bg-white border border-slate-200 hover:border-slate-300 text-slate-600 text-xs sm:text-sm rounded-md transition-colors"
          >
            <Download className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            Imprimir / PDF
          </button>
        </div>
      </div>
    </div>
  );
}
