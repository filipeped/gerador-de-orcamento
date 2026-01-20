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
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 text-emerald-500 animate-spin mx-auto mb-3" />
          <p className="text-slate-500 text-sm">Carregando orçamento...</p>
        </div>
      </div>
    );
  }

  if (!proposal) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center p-6">
        <div className="text-center bg-white rounded-2xl shadow-sm border border-slate-200 p-8 max-w-md">
          <AlertCircle className="w-12 h-12 text-slate-300 mx-auto mb-4" />
          <h1 className="text-lg font-semibold text-slate-900 mb-2">Orçamento não encontrado</h1>
          <p className="text-slate-500 text-sm">Este link pode estar incorreto ou o orçamento foi removido.</p>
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
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 py-6 px-4">
      {/* Print styles */}
      <style>{`
        @media print {
          @page { margin: 10mm; size: A4; }
          body { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
          .no-print { display: none !important; }
          .print-shadow { box-shadow: none !important; }
        }
      `}</style>

      {/* Documento */}
      <div className="max-w-[820px] mx-auto">

        {/* Papel */}
        <div className="bg-white rounded-2xl shadow-xl print-shadow overflow-hidden">

          {/* Header com cor */}
          <div className="bg-gradient-to-r from-emerald-600 to-emerald-500 px-8 py-6">
            <div className="flex justify-between items-start">
              {/* Logo e Empresa */}
              <div className="flex items-center gap-4">
                {proposal.company?.logoUrl ? (
                  <img
                    src={proposal.company.logoUrl}
                    alt={proposal.company.name}
                    className="w-14 h-14 rounded-xl object-contain bg-white/10 p-1"
                  />
                ) : (
                  <div className="w-14 h-14 bg-white/10 rounded-xl flex items-center justify-center">
                    <Leaf className="w-7 h-7 text-white" />
                  </div>
                )}
                <div>
                  <h1 className="text-xl font-bold text-white">
                    {proposal.company?.name || "Empresa"}
                  </h1>
                  {proposal.company?.phone && (
                    <p className="text-emerald-100 text-sm">{proposal.company.phone}</p>
                  )}
                </div>
              </div>

              {/* Número */}
              <div className="text-right">
                <p className="text-emerald-100 text-xs uppercase tracking-wider">Orçamento</p>
                <p className="text-2xl font-bold text-white">#{proposal.id.slice(-6).toUpperCase()}</p>
              </div>
            </div>
          </div>

          {/* Status Badge */}
          {(showApproved || isExpired) && (
            <div className={cn(
              "px-8 py-3 text-center text-sm font-medium",
              showApproved && "bg-emerald-50 text-emerald-700 border-b border-emerald-100",
              isExpired && !showApproved && "bg-red-50 text-red-600 border-b border-red-100"
            )}>
              {showApproved ? (
                <span className="flex items-center justify-center gap-2">
                  <CheckCircle2 className="w-4 h-4" />
                  Orçamento Aprovado
                </span>
              ) : (
                <span className="flex items-center justify-center gap-2">
                  <AlertCircle className="w-4 h-4" />
                  Orçamento Expirado
                </span>
              )}
            </div>
          )}

          {/* Info Grid */}
          <div className="grid md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-slate-100">
            <div className="px-8 py-5">
              <p className="text-[11px] text-slate-400 uppercase tracking-wider font-medium mb-1">Cliente</p>
              <p className="font-semibold text-slate-900">{proposal.client.name}</p>
              {proposal.client.phone && (
                <p className="text-slate-500 text-sm">{proposal.client.phone}</p>
              )}
            </div>
            <div className="px-8 py-5">
              <p className="text-[11px] text-slate-400 uppercase tracking-wider font-medium mb-1">Data de Emissão</p>
              <p className="text-slate-900">{formatDate(proposal.createdAt)}</p>
            </div>
            <div className="px-8 py-5">
              <p className="text-[11px] text-slate-400 uppercase tracking-wider font-medium mb-1">Válido até</p>
              <p className={cn(isExpired ? "text-red-500 font-medium" : "text-slate-900")}>
                {formatDate(proposal.validUntil)}
              </p>
            </div>
          </div>

          {/* Serviço */}
          <div className="px-8 py-4 bg-slate-50 border-y border-slate-100">
            <p className="text-[11px] text-slate-400 uppercase tracking-wider font-medium mb-1">Serviço</p>
            <p className="font-semibold text-slate-900 text-lg">{proposal.title}</p>
          </div>

          {/* Itens */}
          <div className="px-8 py-6">
            <div className="space-y-3">
              {proposal.items.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center gap-4 p-4 bg-slate-50 rounded-xl"
                >
                  {item.imageUrl ? (
                    <img
                      src={item.imageUrl}
                      alt={item.name}
                      className="w-16 h-16 rounded-lg object-cover"
                    />
                  ) : (
                    <div className="w-16 h-16 bg-emerald-100 rounded-lg flex items-center justify-center">
                      <Leaf className="w-6 h-6 text-emerald-500" />
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-slate-900">{item.name}</p>
                    {item.description && (
                      <p className="text-sm text-slate-500 truncate">{item.description}</p>
                    )}
                    <p className="text-sm text-slate-400 mt-1">
                      {item.quantity}x {formatCurrency(item.unitPrice)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-slate-900 text-lg">
                      {formatCurrency(item.quantity * item.unitPrice)}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Total */}
            <div className="mt-6 pt-6 border-t border-slate-200">
              <div className="flex justify-between items-center">
                <span className="text-slate-600">Total do Orçamento</span>
                <span className="text-3xl font-bold text-slate-900">{formatCurrency(proposal.total)}</span>
              </div>
            </div>
          </div>

          {/* Pagamento */}
          <div className="px-8 py-5 bg-emerald-50 border-t border-emerald-100">
            <p className="text-[11px] text-emerald-700 uppercase tracking-wider font-medium mb-3">Condições de Pagamento</p>
            <div className="flex gap-6">
              <div className="flex items-center gap-2">
                <span className="w-7 h-7 bg-emerald-500 text-white rounded-full flex items-center justify-center text-xs font-bold">1</span>
                <span className="text-slate-700 text-sm"><strong>50%</strong> no fechamento</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-7 h-7 bg-emerald-500 text-white rounded-full flex items-center justify-center text-xs font-bold">2</span>
                <span className="text-slate-700 text-sm"><strong>50%</strong> na conclusão</span>
              </div>
            </div>
            <p className="text-xs text-slate-500 mt-3">PIX • Transferência • Dinheiro</p>
          </div>

          {/* Observações */}
          {proposal.notes && (
            <div className="px-8 py-5 border-t border-slate-100">
              <p className="text-[11px] text-slate-400 uppercase tracking-wider font-medium mb-2">Observações</p>
              <p className="text-slate-600 text-sm">{proposal.notes}</p>
            </div>
          )}

          {/* Termos */}
          <div className="px-8 py-5 border-t border-slate-100">
            <p className="text-[11px] text-slate-400 uppercase tracking-wider font-medium mb-3">Termos</p>
            <div className="flex flex-wrap gap-x-6 gap-y-2 text-xs text-slate-500">
              <span className="flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-emerald-500" />
                Válido até {formatDateLong(proposal.validUntil)}
              </span>
              <span className="flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-emerald-500" />
                Garantia de 30 dias
              </span>
              <span className="flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-emerald-500" />
                Materiais inclusos
              </span>
            </div>
          </div>

          {/* Ação */}
          <div className="px-8 py-8 bg-slate-50 border-t border-slate-200">
            {showApproved ? (
              <div className="text-center">
                <div className="inline-flex items-center gap-3 bg-emerald-100 text-emerald-700 px-6 py-3 rounded-full">
                  <CheckCircle2 className="w-5 h-5" />
                  <span className="font-semibold">Aprovado por {proposal.client.name.split(' ')[0]}</span>
                </div>
                <p className="text-sm text-slate-500 mt-3">
                  Entraremos em contato em breve para iniciar o projeto
                </p>
              </div>
            ) : !isExpired ? (
              <div className="text-center">
                <button
                  onClick={handleAccept}
                  disabled={isAccepting}
                  className="inline-flex items-center gap-2 px-10 py-4 bg-emerald-500 hover:bg-emerald-600 disabled:bg-emerald-300 text-white font-semibold rounded-xl transition-all shadow-lg shadow-emerald-500/25 no-print"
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
                <p className="text-xs text-slate-400 mt-3">
                  Ao aprovar, você confirma o interesse nos serviços descritos
                </p>
              </div>
            ) : (
              <div className="text-center">
                <p className="text-red-500 font-medium">Este orçamento expirou</p>
                <p className="text-sm text-slate-500 mt-1">Entre em contato para solicitar um novo</p>
              </div>
            )}
          </div>
        </div>

        {/* Rodapé */}
        <div className="mt-6 flex justify-center gap-3 no-print">
          {proposal.company?.phone && (
            <a
              href={`tel:${proposal.company.phone}`}
              className="flex items-center gap-2 px-5 py-2.5 bg-white rounded-xl border border-slate-200 hover:border-slate-300 text-slate-600 text-sm transition-all shadow-sm"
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
              className="flex items-center gap-2 px-5 py-2.5 bg-white rounded-xl border border-slate-200 hover:border-slate-300 text-slate-600 text-sm transition-all shadow-sm"
            >
              <MessageCircle className="w-4 h-4" />
              WhatsApp
            </a>
          )}
          <button
            onClick={() => window.print()}
            className="flex items-center gap-2 px-5 py-2.5 bg-white rounded-xl border border-slate-200 hover:border-slate-300 text-slate-600 text-sm transition-all shadow-sm"
          >
            <Download className="w-4 h-4" />
            Salvar PDF
          </button>
        </div>
      </div>
    </div>
  );
}
