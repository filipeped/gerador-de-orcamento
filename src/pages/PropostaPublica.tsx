import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { useProposals, Proposal } from "@/contexts/ProposalsContext";
import {
  Check,
  Phone,
  AlertCircle,
  CheckCircle2,
  Download,
  Leaf,
  Loader2,
  MessageCircle,
} from "lucide-react";
import { cn } from "@/lib/utils";

export default function PropostaPublica() {
  const { id } = useParams<{ id: string }>();
  const { getProposal, getProposalById, markAsViewed, markAsApproved } = useProposals();
  const [isAccepting, setIsAccepting] = useState(false);
  const [accepted, setAccepted] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [proposal, setProposal] = useState<Proposal | null>(null);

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
      <div className="min-h-screen bg-gradient-to-b from-gray-100 to-gray-200 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 text-emerald-600 animate-spin mx-auto mb-3" />
          <p className="text-gray-500 text-sm">Carregando orçamento...</p>
        </div>
      </div>
    );
  }

  if (!proposal) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-100 to-gray-200 flex items-center justify-center p-6">
        <div className="text-center bg-white rounded-lg shadow-lg p-8 max-w-md">
          <AlertCircle className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <h1 className="text-lg font-semibold text-gray-900 mb-2">Orçamento não encontrado</h1>
          <p className="text-gray-500 text-sm">Este link pode estar incorreto ou o orçamento foi removido.</p>
        </div>
      </div>
    );
  }

  const isExpired = new Date(proposal.validUntil) < new Date();
  const isApproved = proposal.status === "approved";
  const showApproved = accepted || isApproved;

  const whatsappNumber = proposal.company?.phone?.replace(/\D/g, '') || '';
  const whatsappLink = whatsappNumber
    ? `https://wa.me/55${whatsappNumber}?text=${encodeURIComponent(`Olá! Tenho interesse no orçamento #${proposal.id.slice(-6).toUpperCase()}`)}`
    : '';

  const handleAccept = async () => {
    setIsAccepting(true);
    await new Promise((resolve) => setTimeout(resolve, 1500));
    markAsApproved(proposal.id, proposal.client.name);
    setAccepted(true);
    setIsAccepting(false);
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
    <div className="min-h-screen bg-gradient-to-b from-gray-100 to-gray-200 py-8 px-4">
      {/* Print styles */}
      <style>{`
        @media print {
          @page { margin: 12mm; size: A4; }
          body { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
          .no-print { display: none !important; }
          .shadow-2xl { box-shadow: none !important; }
        }
      `}</style>

      {/* Documento */}
      <div className="max-w-[800px] mx-auto">

        {/* Folha */}
        <div className="bg-white rounded-sm shadow-2xl">

          {/* Barra superior verde */}
          <div className="h-2 bg-gradient-to-r from-emerald-500 to-emerald-600 rounded-t-sm" />

          {/* Cabeçalho */}
          <div className="p-8 border-b border-gray-200">
            <div className="flex justify-between items-start">
              {/* Empresa */}
              <div className="flex items-start gap-4">
                {proposal.company?.logoUrl ? (
                  <img
                    src={proposal.company.logoUrl}
                    alt={proposal.company.name}
                    className="w-14 h-14 object-contain rounded-lg"
                  />
                ) : (
                  <div className="w-14 h-14 bg-emerald-50 rounded-lg flex items-center justify-center">
                    <Leaf className="w-7 h-7 text-emerald-600" />
                  </div>
                )}
                <div>
                  <h1 className="text-xl font-bold text-gray-900">
                    {proposal.company?.name || "Empresa"}
                  </h1>
                  {proposal.company?.phone && (
                    <p className="text-gray-500 text-sm mt-0.5">{proposal.company.phone}</p>
                  )}
                  {proposal.company?.email && (
                    <p className="text-gray-500 text-sm">{proposal.company.email}</p>
                  )}
                </div>
              </div>

              {/* Número e Status */}
              <div className="text-right">
                <p className="text-xs text-gray-400 uppercase tracking-wider">Orçamento</p>
                <p className="text-2xl font-bold text-gray-900">#{proposal.id.slice(-6).toUpperCase()}</p>
                {showApproved && (
                  <span className="inline-flex items-center gap-1 mt-2 px-3 py-1 bg-emerald-100 text-emerald-700 rounded-full text-xs font-semibold">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Aprovado
                  </span>
                )}
                {isExpired && !showApproved && (
                  <span className="inline-flex items-center gap-1 mt-2 px-3 py-1 bg-red-100 text-red-600 rounded-full text-xs font-semibold">
                    <AlertCircle className="w-3.5 h-3.5" />
                    Expirado
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Info Cliente e Datas */}
          <div className="grid grid-cols-2 border-b border-gray-100">
            <div className="p-6 border-r border-gray-100">
              <p className="text-[10px] text-gray-400 uppercase tracking-wider font-medium mb-1">Cliente</p>
              <p className="font-semibold text-gray-900">{proposal.client.name}</p>
              {proposal.client.phone && (
                <p className="text-gray-500 text-sm">{proposal.client.phone}</p>
              )}
            </div>
            <div className="p-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-[10px] text-gray-400 uppercase tracking-wider font-medium mb-1">Data</p>
                  <p className="text-gray-900">{formatDate(proposal.createdAt)}</p>
                </div>
                <div>
                  <p className="text-[10px] text-gray-400 uppercase tracking-wider font-medium mb-1">Validade</p>
                  <p className={cn(isExpired ? "text-red-500 font-medium" : "text-gray-900")}>
                    {formatDate(proposal.validUntil)}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Título do Serviço */}
          <div className="px-6 py-4 bg-gray-50 border-b border-gray-100">
            <p className="text-[10px] text-gray-400 uppercase tracking-wider font-medium mb-0.5">Serviço</p>
            <p className="font-semibold text-gray-900">{proposal.title}</p>
          </div>

          {/* Tabela de Itens */}
          <div className="p-6">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 text-[10px] text-gray-400 uppercase tracking-wider font-medium">Descrição</th>
                  <th className="text-center py-3 text-[10px] text-gray-400 uppercase tracking-wider font-medium w-16">Qtd</th>
                  <th className="text-right py-3 text-[10px] text-gray-400 uppercase tracking-wider font-medium w-24">Unitário</th>
                  <th className="text-right py-3 text-[10px] text-gray-400 uppercase tracking-wider font-medium w-24">Total</th>
                </tr>
              </thead>
              <tbody>
                {proposal.items.map((item) => (
                  <tr key={item.id} className="border-b border-gray-50 hover:bg-gray-50/50">
                    <td className="py-4">
                      <div className="flex items-center gap-3">
                        {item.imageUrl ? (
                          <img
                            src={item.imageUrl}
                            alt={item.name}
                            className="w-10 h-10 object-cover rounded-lg"
                          />
                        ) : (
                          <div className="w-10 h-10 bg-emerald-50 rounded-lg flex items-center justify-center">
                            <Leaf className="w-4 h-4 text-emerald-500" />
                          </div>
                        )}
                        <div>
                          <p className="font-medium text-gray-900 text-sm">{item.name}</p>
                          {item.description && (
                            <p className="text-xs text-gray-400 mt-0.5">{item.description}</p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="py-4 text-center text-gray-600 text-sm">{item.quantity}</td>
                    <td className="py-4 text-right text-gray-600 text-sm">{formatCurrency(item.unitPrice)}</td>
                    <td className="py-4 text-right font-semibold text-gray-900 text-sm">
                      {formatCurrency(item.quantity * item.unitPrice)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Total */}
            <div className="mt-4 pt-4 border-t border-gray-200">
              <div className="flex justify-end">
                <div className="text-right">
                  <p className="text-xs text-gray-400 uppercase tracking-wider mb-1">Total</p>
                  <p className="text-3xl font-bold text-gray-900">{formatCurrency(proposal.total)}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Condições de Pagamento */}
          <div className="mx-6 mb-6 p-4 bg-emerald-50 rounded-lg border border-emerald-100">
            <p className="text-[10px] text-emerald-700 uppercase tracking-wider font-semibold mb-3">Condições de Pagamento</p>
            <div className="flex gap-8">
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 bg-emerald-500 text-white rounded-full flex items-center justify-center text-xs font-bold">1</span>
                <span className="text-gray-700 text-sm"><strong>50%</strong> no fechamento</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 bg-emerald-500 text-white rounded-full flex items-center justify-center text-xs font-bold">2</span>
                <span className="text-gray-700 text-sm"><strong>50%</strong> na conclusão</span>
              </div>
            </div>
            <p className="text-xs text-gray-500 mt-3">Aceitamos PIX, transferência bancária ou dinheiro</p>
          </div>

          {/* Observações */}
          {proposal.notes && (
            <div className="px-6 pb-4">
              <p className="text-[10px] text-gray-400 uppercase tracking-wider font-medium mb-1">Observações</p>
              <p className="text-gray-600 text-sm">{proposal.notes}</p>
            </div>
          )}

          {/* Termos */}
          <div className="px-6 py-4 border-t border-gray-100">
            <p className="text-[10px] text-gray-400 uppercase tracking-wider font-medium mb-2">Termos e Condições</p>
            <div className="flex flex-wrap gap-x-6 gap-y-1 text-xs text-gray-500">
              <span className="flex items-center gap-1">
                <Check className="w-3 h-3 text-emerald-500" />
                Válido até {formatDateLong(proposal.validUntil)}
              </span>
              <span className="flex items-center gap-1">
                <Check className="w-3 h-3 text-emerald-500" />
                Garantia de 30 dias
              </span>
              <span className="flex items-center gap-1">
                <Check className="w-3 h-3 text-emerald-500" />
                Materiais inclusos
              </span>
            </div>
          </div>

          {/* Ação */}
          <div className="p-6 bg-gray-50 border-t border-gray-200">
            {showApproved ? (
              <div className="text-center py-4">
                <div className="inline-flex items-center gap-2 px-6 py-3 bg-emerald-100 rounded-full">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                  <span className="font-semibold text-emerald-700">Aprovado por {proposal.client.name.split(' ')[0]}</span>
                </div>
                <p className="text-sm text-gray-500 mt-3">
                  Entraremos em contato em breve para iniciar o projeto
                </p>
              </div>
            ) : !isExpired ? (
              <div className="text-center py-2">
                <button
                  onClick={handleAccept}
                  disabled={isAccepting}
                  className="inline-flex items-center gap-2 px-8 py-3.5 bg-emerald-500 hover:bg-emerald-600 disabled:bg-emerald-300 text-white font-semibold rounded-lg transition-all shadow-lg shadow-emerald-500/20 no-print"
                >
                  {isAccepting ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Processando...
                    </>
                  ) : (
                    <>
                      <Check className="w-5 h-5" />
                      Aprovar Orçamento
                    </>
                  )}
                </button>
                <p className="text-xs text-gray-400 mt-3">
                  Ao aprovar, você confirma o interesse nos serviços
                </p>
              </div>
            ) : (
              <div className="text-center py-4">
                <p className="text-red-500 font-medium">Este orçamento expirou</p>
                <p className="text-sm text-gray-500 mt-1">Entre em contato para solicitar um novo</p>
              </div>
            )}
          </div>

          {/* Barra inferior */}
          <div className="h-1 bg-gradient-to-r from-emerald-500 to-emerald-600 rounded-b-sm" />
        </div>

        {/* Rodapé */}
        <div className="mt-6 flex justify-center gap-3 no-print">
          {proposal.company?.phone && (
            <a
              href={`tel:${proposal.company.phone}`}
              className="flex items-center gap-2 px-4 py-2.5 bg-white rounded-lg border border-gray-200 hover:border-gray-300 text-gray-600 text-sm transition-all shadow-sm"
            >
              <Phone className="w-4 h-4" />
              Ligar
            </a>
          )}
          {whatsappLink && (
            <a
              href={whatsappLink}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 px-4 py-2.5 bg-white rounded-lg border border-gray-200 hover:border-gray-300 text-gray-600 text-sm transition-all shadow-sm"
            >
              <MessageCircle className="w-4 h-4" />
              WhatsApp
            </a>
          )}
          <button
            onClick={() => window.print()}
            className="flex items-center gap-2 px-4 py-2.5 bg-white rounded-lg border border-gray-200 hover:border-gray-300 text-gray-600 text-sm transition-all shadow-sm"
          >
            <Download className="w-4 h-4" />
            Salvar PDF
          </button>
        </div>
      </div>
    </div>
  );
}
