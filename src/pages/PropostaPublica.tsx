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
  Calendar,
  Clock,
  FileText,
  CreditCard,
  Shield,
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
      <div className="min-h-screen bg-neutral-100 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-10 h-10 text-emerald-500 animate-spin mx-auto mb-4" />
          <p className="text-neutral-600">Carregando sua proposta...</p>
        </div>
      </div>
    );
  }

  if (!proposal) {
    return (
      <div className="min-h-screen bg-neutral-100 flex items-center justify-center p-6">
        <div className="text-center bg-white rounded-2xl p-10 shadow-lg max-w-md">
          <AlertCircle className="w-16 h-16 text-neutral-300 mx-auto mb-6" />
          <h1 className="text-xl font-semibold text-neutral-900 mb-3">Proposta não encontrada</h1>
          <p className="text-neutral-500">Este link pode estar incorreto ou a proposta foi removida.</p>
        </div>
      </div>
    );
  }

  const isExpired = new Date(proposal.validUntil) < new Date();
  const isApproved = proposal.status === "approved";

  const whatsappNumber = proposal.company?.phone?.replace(/\D/g, '') || '';
  const whatsappLink = whatsappNumber
    ? `https://wa.me/55${whatsappNumber}?text=${encodeURIComponent(`Olá! Tenho interesse na proposta #${proposal.id.slice(-6).toUpperCase()}`)}`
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
    return new Date(dateString).toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  };

  const daysLeft = Math.max(0, Math.ceil((new Date(proposal.validUntil).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)));

  const showApprovedBanner = accepted || isApproved;

  return (
    <div className="min-h-screen bg-neutral-100">
      {/* Print */}
      <style>{`
        @media print {
          @page { margin: 10mm; size: A4; }
          body { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
          .no-print { display: none !important; }
          .print-break { page-break-before: always; }
        }
      `}</style>

      {/* Banner Aprovado */}
      {showApprovedBanner && (
        <div className="bg-gradient-to-r from-emerald-500 to-emerald-600 text-white py-4 no-print">
          <div className="max-w-3xl mx-auto px-4 flex items-center justify-center gap-3">
            <CheckCircle2 className="w-6 h-6" />
            <span className="text-lg font-semibold">Proposta Aprovada!</span>
          </div>
        </div>
      )}

      {/* Documento */}
      <div className="max-w-3xl mx-auto py-8 px-4">

        {/* Header do Documento */}
        <div className="bg-white rounded-t-3xl shadow-xl overflow-hidden">
          {/* Barra superior */}
          <div className="bg-gradient-to-r from-emerald-600 to-emerald-500 px-8 py-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                {proposal.company?.logoUrl ? (
                  <img
                    src={proposal.company.logoUrl}
                    alt={proposal.company.name}
                    className="w-16 h-16 rounded-xl object-contain bg-white p-2"
                  />
                ) : (
                  <div className="w-16 h-16 bg-white/20 rounded-xl flex items-center justify-center">
                    <Leaf className="w-8 h-8 text-white" />
                  </div>
                )}
                <div>
                  <h1 className="text-2xl font-bold text-white">{proposal.company?.name || "Empresa"}</h1>
                  {proposal.company?.phone && (
                    <p className="text-emerald-100">{proposal.company.phone}</p>
                  )}
                </div>
              </div>
              <div className="text-right">
                <p className="text-emerald-100 text-sm">Proposta Nº</p>
                <p className="text-2xl font-bold text-white">#{proposal.id.slice(-6).toUpperCase()}</p>
                {showApprovedBanner && (
                  <div className="mt-2 inline-flex items-center gap-1 bg-white/20 text-white px-3 py-1 rounded-full text-sm font-semibold">
                    <CheckCircle2 className="w-4 h-4" />
                    APROVADA
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Expirado */}
          {isExpired && (
            <div className="bg-red-500 text-white px-8 py-4 no-print">
              <div className="flex items-center gap-3">
                <AlertCircle className="w-5 h-5" />
                <p className="font-medium">Esta proposta expirou em {formatDate(proposal.validUntil)}</p>
              </div>
            </div>
          )}

          {/* Info do Cliente */}
          <div className="px-8 py-6 border-b border-neutral-100">
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <p className="text-xs font-medium text-neutral-400 uppercase tracking-wider mb-2">Cliente</p>
                <p className="text-xl font-semibold text-neutral-900">{proposal.client.name}</p>
                {proposal.client.phone && (
                  <p className="text-neutral-500 mt-1">{proposal.client.phone}</p>
                )}
              </div>
              <div className="md:text-right">
                <div className="inline-block md:text-left">
                  <p className="text-xs font-medium text-neutral-400 uppercase tracking-wider mb-2">Validade</p>
                  <div className="flex items-center gap-2">
                    <Calendar className="w-5 h-5 text-neutral-400" />
                    <span className={cn(
                      "text-lg font-semibold",
                      isExpired ? "text-red-500" : "text-neutral-900"
                    )}>
                      {formatDate(proposal.validUntil)}
                    </span>
                  </div>
                  {!isExpired && (
                    <p className="text-sm text-emerald-600 mt-1">{daysLeft} dias restantes</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Corpo do Documento */}
        <div className="bg-white shadow-xl">

          {/* Título do Serviço */}
          <div className="px-8 py-6 bg-neutral-50 border-b border-neutral-100">
            <div className="flex items-center gap-3">
              <FileText className="w-6 h-6 text-emerald-600" />
              <div>
                <p className="text-xs font-medium text-neutral-400 uppercase tracking-wider">Serviço</p>
                <p className="text-xl font-semibold text-neutral-900">{proposal.title}</p>
              </div>
            </div>
          </div>

          {/* Lista de Itens */}
          <div className="px-8 py-6">
            <h3 className="text-xs font-medium text-neutral-400 uppercase tracking-wider mb-6">
              Detalhamento dos Serviços
            </h3>

            <div className="space-y-4">
              {proposal.items.map((item, index) => (
                <div
                  key={item.id}
                  className="flex gap-4 p-4 bg-neutral-50 rounded-xl"
                >
                  {item.imageUrl ? (
                    <img
                      src={item.imageUrl}
                      alt={item.name}
                      className="w-20 h-20 rounded-lg object-cover flex-shrink-0"
                    />
                  ) : (
                    <div className="w-20 h-20 bg-emerald-100 rounded-lg flex items-center justify-center flex-shrink-0">
                      <Leaf className="w-8 h-8 text-emerald-500" />
                    </div>
                  )}
                  <div className="flex-1">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="font-semibold text-neutral-900">{item.name}</p>
                        {item.description && (
                          <p className="text-sm text-neutral-500 mt-1">{item.description}</p>
                        )}
                        <p className="text-sm text-neutral-400 mt-2">
                          {item.quantity} unidade{item.quantity > 1 ? 's' : ''} × {formatCurrency(item.unitPrice)}
                        </p>
                      </div>
                      <p className="text-lg font-bold text-neutral-900">
                        {formatCurrency(item.quantity * item.unitPrice)}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Total */}
          <div className="px-8 py-6 bg-emerald-50 border-t border-emerald-100">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-sm text-emerald-700">Investimento Total</p>
                <p className="text-xs text-emerald-600 mt-1">Valor à vista</p>
              </div>
              <p className="text-4xl font-bold text-emerald-700">
                {formatCurrency(proposal.total)}
              </p>
            </div>
          </div>

          {/* Condições de Pagamento */}
          <div className="px-8 py-6 border-t border-neutral-100">
            <div className="flex items-center gap-3 mb-4">
              <CreditCard className="w-5 h-5 text-neutral-400" />
              <h3 className="text-xs font-medium text-neutral-400 uppercase tracking-wider">
                Condições de Pagamento
              </h3>
            </div>
            <div className="grid md:grid-cols-2 gap-4">
              <div className="p-4 bg-neutral-50 rounded-xl">
                <p className="font-medium text-neutral-900">Entrada</p>
                <p className="text-2xl font-bold text-neutral-900 mt-1">50%</p>
                <p className="text-sm text-neutral-500">No fechamento do contrato</p>
              </div>
              <div className="p-4 bg-neutral-50 rounded-xl">
                <p className="font-medium text-neutral-900">Restante</p>
                <p className="text-2xl font-bold text-neutral-900 mt-1">50%</p>
                <p className="text-sm text-neutral-500">Na conclusão do serviço</p>
              </div>
            </div>
            <p className="text-sm text-neutral-500 mt-4">
              Aceitamos: PIX, transferência bancária ou dinheiro
            </p>
          </div>

          {/* Observações */}
          {proposal.notes && (
            <div className="px-8 py-6 border-t border-neutral-100">
              <h3 className="text-xs font-medium text-neutral-400 uppercase tracking-wider mb-3">
                Observações
              </h3>
              <p className="text-neutral-600">{proposal.notes}</p>
            </div>
          )}

          {/* Termos */}
          <div className="px-8 py-6 border-t border-neutral-100 bg-neutral-50">
            <h3 className="text-xs font-medium text-neutral-400 uppercase tracking-wider mb-4">
              Termos e Condições
            </h3>
            <ul className="space-y-2 text-sm text-neutral-600">
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 text-emerald-500 mt-0.5 flex-shrink-0" />
                Proposta válida por {daysLeft > 0 ? `${daysLeft} dias` : 'tempo determinado'}
              </li>
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 text-emerald-500 mt-0.5 flex-shrink-0" />
                Garantia de 30 dias após a conclusão do serviço
              </li>
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 text-emerald-500 mt-0.5 flex-shrink-0" />
                Materiais e plantas inclusos conforme especificado
              </li>
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 text-emerald-500 mt-0.5 flex-shrink-0" />
                Prazo de execução a combinar após aprovação
              </li>
            </ul>
          </div>
        </div>

        {/* Ações */}
        <div className="bg-white rounded-b-3xl shadow-xl px-8 py-8 no-print">
          {/* Se aprovado, mostra confirmação */}
          {showApprovedBanner ? (
            <div className="max-w-lg mx-auto">
              <div className="bg-gradient-to-br from-emerald-50 to-emerald-100 rounded-2xl p-6 border border-emerald-200">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-emerald-500 rounded-full flex items-center justify-center flex-shrink-0">
                    <CheckCircle2 className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-emerald-900 mb-1">
                      Projeto Confirmado!
                    </h3>
                    <p className="text-emerald-700 mb-4">
                      {proposal.client.name.split(' ')[0]}, sua proposta foi aprovada com sucesso.
                    </p>
                    <div className="space-y-2 text-sm text-emerald-800">
                      <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4" />
                        <span>Entraremos em contato em até 24 horas</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <CreditCard className="w-4 h-4" />
                        <span>Entrada de {formatCurrency(proposal.total * 0.5)} para iniciar</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Shield className="w-4 h-4" />
                        <span>Garantia de 30 dias após conclusão</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <p className="text-center text-sm text-neutral-400 mt-4">
                Guarde este link para acompanhar sua proposta
              </p>
            </div>
          ) : !isExpired ? (
            <div className="max-w-md mx-auto">
              <button
                onClick={handleAccept}
                disabled={isAccepting}
                className="w-full py-5 bg-emerald-500 hover:bg-emerald-600 disabled:bg-emerald-400 text-white text-xl font-bold rounded-2xl transition-all shadow-lg shadow-emerald-500/30 flex items-center justify-center gap-3"
              >
                {isAccepting ? (
                  <>
                    <Loader2 className="w-6 h-6 animate-spin" />
                    Processando...
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-6 h-6" />
                    Aprovar Proposta
                  </>
                )}
              </button>
              <p className="text-center text-sm text-neutral-500 mt-4">
                Ao aprovar, você confirma o interesse nos serviços descritos
              </p>
            </div>
          ) : null}

          {/* Contato */}
          <div className={cn(
            "flex justify-center gap-4",
            (showApprovedBanner || !isExpired) && "mt-8 pt-6 border-t border-neutral-100"
          )}>
            {proposal.company?.phone && (
              <a
                href={`tel:${proposal.company.phone}`}
                className="flex items-center gap-2 px-6 py-3 bg-neutral-100 hover:bg-neutral-200 rounded-full text-neutral-700 transition-colors"
              >
                <Phone className="w-5 h-5" />
                Ligar
              </a>
            )}
            {whatsappLink && (
              <a
                href={whatsappLink}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 px-6 py-3 bg-emerald-100 hover:bg-emerald-200 rounded-full text-emerald-700 transition-colors"
              >
                <MessageCircle className="w-5 h-5" />
                WhatsApp
              </a>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="text-center py-6 no-print">
          <button
            onClick={() => window.print()}
            className="text-sm text-neutral-400 hover:text-neutral-600 transition-colors"
          >
            <Download className="w-4 h-4 inline mr-2" />
            Salvar como PDF
          </button>
        </div>
      </div>
    </div>
  );
}
