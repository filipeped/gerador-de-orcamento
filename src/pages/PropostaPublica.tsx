import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { useProposals, Proposal } from "@/contexts/ProposalsContext";
import { Button } from "@/components/ui/button";
import {
  Check,
  Phone,
  Mail,
  AlertCircle,
  CheckCircle2,
  Clock,
  Download,
  Leaf,
  Loader2,
} from "lucide-react";
import { cn } from "@/lib/utils";

export default function PropostaPublica() {
  const { id } = useParams<{ id: string }>();
  const { getProposal, getProposalById, markAsViewed, markAsApproved } = useProposals();
  const [isAccepting, setIsAccepting] = useState(false);
  const [accepted, setAccepted] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [proposal, setProposal] = useState<Proposal | null>(null);

  // Buscar proposta - primeiro tenta local, depois do banco
  useEffect(() => {
    const fetchProposal = async () => {
      if (!id) {
        setIsLoading(false);
        return;
      }

      // Tenta buscar da memória local primeiro
      const localProposal = getProposal(id);
      if (localProposal) {
        setProposal(localProposal);
        setIsLoading(false);
        return;
      }

      // Se não encontrou, busca do banco de dados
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

  // Marcar como visualizado
  useEffect(() => {
    if (proposal && proposal.status === "sent") {
      markAsViewed(proposal.id);
    }
  }, [proposal?.id, proposal?.status, markAsViewed]);

  // Loading state - Skeleton com animação
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-100 via-slate-50 to-white py-8 px-4">
        <div className="max-w-2xl mx-auto">
          {/* Skeleton do documento */}
          <div className="bg-white shadow-xl shadow-slate-200/40 border border-slate-200/60 overflow-hidden rounded-2xl">

            {/* Header Skeleton */}
            <div className="relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-emerald-500 to-teal-600" />
              <div className="relative p-6 sm:p-8">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-white/20 rounded-xl animate-pulse" />
                    <div className="space-y-2">
                      <div className="h-5 w-32 bg-white/30 rounded-lg animate-pulse" />
                    </div>
                  </div>
                  <div className="text-right space-y-2">
                    <div className="h-3 w-16 bg-white/20 rounded animate-pulse ml-auto" />
                    <div className="h-5 w-20 bg-white/30 rounded-lg animate-pulse" />
                  </div>
                </div>
              </div>
            </div>

            {/* Client Section Skeleton */}
            <div className="p-6 sm:p-8 border-b border-slate-100">
              <div className="grid sm:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <div className="h-3 w-12 bg-slate-200 rounded animate-pulse" />
                  <div className="h-6 w-40 bg-slate-200 rounded-lg animate-pulse" />
                  <div className="h-4 w-32 bg-slate-100 rounded animate-pulse" />
                </div>
                <div className="sm:text-right space-y-3">
                  <div className="h-3 w-16 bg-slate-200 rounded animate-pulse sm:ml-auto" />
                  <div className="h-8 w-36 bg-slate-100 rounded-lg animate-pulse sm:ml-auto" />
                </div>
              </div>
            </div>

            {/* Service Title Skeleton */}
            <div className="px-6 sm:px-8 py-4 bg-gradient-to-r from-emerald-50/80 to-teal-50/50 border-b border-emerald-100/50">
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 rounded-full bg-emerald-300 animate-pulse" />
                <div className="h-5 w-48 bg-emerald-200/50 rounded-lg animate-pulse" />
              </div>
            </div>

            {/* Items Skeleton */}
            <div className="p-6 sm:p-8">
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="p-4 rounded-xl bg-slate-50/50"
                    style={{ animationDelay: `${i * 150}ms` }}
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 bg-slate-200 rounded-xl animate-pulse" />
                      <div className="flex-1 space-y-2">
                        <div className="h-5 w-3/4 bg-slate-200 rounded-lg animate-pulse" />
                        <div className="h-4 w-1/2 bg-slate-100 rounded animate-pulse" />
                      </div>
                      <div className="h-6 w-24 bg-slate-200 rounded-lg animate-pulse" />
                    </div>
                  </div>
                ))}
              </div>

              {/* Total Skeleton */}
              <div className="mt-6 pt-6 border-t-2 border-slate-100">
                <div className="flex justify-between items-center bg-gradient-to-r from-emerald-50 to-teal-50 p-4 rounded-xl">
                  <div className="h-4 w-12 bg-emerald-200 rounded animate-pulse" />
                  <div className="h-8 w-32 bg-emerald-200 rounded-lg animate-pulse" />
                </div>
              </div>
            </div>

            {/* Button Skeleton */}
            <div className="p-6 sm:p-8 bg-white border-t border-slate-100">
              <div className="h-14 w-full bg-gradient-to-r from-emerald-200 to-teal-200 rounded-xl animate-pulse" />
            </div>

            {/* Footer Skeleton */}
            <div className="bg-slate-800 px-6 sm:px-8 py-6">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-slate-700 rounded-lg animate-pulse" />
                  <div className="h-5 w-28 bg-slate-700 rounded animate-pulse" />
                </div>
                <div className="h-4 w-36 bg-slate-700 rounded animate-pulse" />
              </div>
            </div>
          </div>

          {/* Loading indicator */}
          <div className="flex items-center justify-center gap-3 mt-6">
            <div className="flex gap-1">
              <span className="w-2 h-2 bg-emerald-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
              <span className="w-2 h-2 bg-emerald-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
              <span className="w-2 h-2 bg-emerald-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
            </div>
            <span className="text-slate-400 text-sm">Carregando orçamento</span>
          </div>
        </div>
      </div>
    );
  }

  if (!proposal) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center p-4">
        <div className="bg-white shadow-lg shadow-slate-200/50 border border-slate-200/60 p-10 text-center max-w-md rounded-2xl">
          <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <AlertCircle className="w-8 h-8 text-slate-400" />
          </div>
          <h1 className="text-xl font-semibold text-slate-800 mb-2">Orçamento não encontrado</h1>
          <p className="text-slate-500 text-sm">
            Este link pode estar incorreto ou o orçamento foi removido.
          </p>
        </div>
      </div>
    );
  }

  const isExpired = new Date(proposal.validUntil) < new Date();
  const isApproved = proposal.status === "approved";

  const handleAccept = async () => {
    setIsAccepting(true);
    await new Promise((resolve) => setTimeout(resolve, 1000));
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
      month: "short",
      year: "numeric",
    });
  };

  // Success state
  if (accepted || isApproved) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-teal-50 flex items-center justify-center p-4">
        <div className="bg-white shadow-xl shadow-emerald-100/50 border border-emerald-100 p-10 text-center max-w-md rounded-2xl">
          <div className="w-20 h-20 bg-gradient-to-br from-emerald-400 to-teal-500 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg shadow-emerald-200">
            <CheckCircle2 className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-slate-800 mb-2">
            Orçamento Aprovado!
          </h1>
          <p className="text-slate-500 mb-8">
            Obrigado pela confiança! Entraremos em contato em breve.
          </p>
          <div className="bg-gradient-to-r from-emerald-50 to-teal-50 p-5 rounded-xl border border-emerald-100">
            <p className="text-sm text-emerald-600 mb-1">Valor Total</p>
            <p className="text-3xl font-bold text-emerald-600">{formatCurrency(proposal.total)}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 via-slate-50 to-white py-8 px-4 print:bg-white print:py-0 print:px-0 overflow-x-hidden">
      {/* Print Styles - margin:0 removes browser headers/footers */}
      <style>{`
        @media print {
          @page {
            margin: 0mm;
            size: A4;
          }
          html, body {
            margin: 0 !important;
            padding: 8mm !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
        }
      `}</style>
      <div className="max-w-2xl mx-auto print:max-w-none">

        {/* Download Button */}
        <div className="flex justify-end mb-3 print:hidden">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => window.print()}
            className="text-slate-400 hover:text-slate-600 hover:bg-white/80"
          >
            <Download size={16} className="mr-2" />
            Salvar PDF
          </Button>
        </div>

        {/* Main Document */}
        <div className="bg-white shadow-xl shadow-slate-200/40 border border-slate-200/60 overflow-hidden print:shadow-none print:border-0 print:rounded-none rounded-2xl">

          {/* Header */}
          <div className="relative overflow-hidden print-header">
            {/* Background Pattern */}
            <div className="absolute inset-0 bg-gradient-to-br from-emerald-500 to-teal-600" />
            <div className="absolute inset-0 opacity-10">
              <div className="absolute -right-10 -top-10 w-40 h-40 rounded-full bg-white/20" />
              <div className="absolute -left-5 -bottom-5 w-32 h-32 rounded-full bg-white/10" />
            </div>

            <div className="relative p-6 sm:p-8">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  {proposal.company?.logoUrl ? (
                    <img
                      src={proposal.company.logoUrl}
                      alt={proposal.company.name}
                      className="w-12 h-12 rounded-xl object-contain bg-white/90 p-1"
                    />
                  ) : (
                    <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center">
                      <Leaf className="w-6 h-6 text-white" />
                    </div>
                  )}
                  <div>
                    <h1 className="text-xl font-bold text-white tracking-tight">
                      {proposal.company?.name || "Empresa"}
                    </h1>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-xs text-emerald-200 uppercase tracking-wider mb-1">Orçamento</p>
                  <p className="text-lg font-bold text-white font-mono">#{proposal.id.slice(-6).toUpperCase()}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Expired Warning */}
          {isExpired && (
            <div className="bg-gradient-to-r from-red-50 to-orange-50 px-6 sm:px-8 py-3 flex items-center gap-3 print:hidden border-b border-red-100">
              <div className="w-8 h-8 bg-red-100 rounded-full flex items-center justify-center">
                <AlertCircle className="w-4 h-4 text-red-500" />
              </div>
              <p className="text-sm text-red-600 font-medium">
                Este orçamento expirou em {formatDate(proposal.validUntil)}
              </p>
            </div>
          )}

          {/* Client & Details */}
          <div className="p-6 sm:p-8 border-b border-slate-100">
            <div className="grid sm:grid-cols-2 gap-6">
              <div>
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">Para</p>
                <p className="text-lg font-bold text-slate-800">{proposal.client.name}</p>
                {proposal.client.phone && (
                  <p className="flex items-center gap-2 text-sm text-slate-500 mt-2">
                    <Phone size={14} className="text-slate-400" />
                    {proposal.client.phone}
                  </p>
                )}
                {proposal.client.email && (
                  <p className="flex items-center gap-2 text-sm text-slate-500 mt-1">
                    <Mail size={14} className="text-slate-400" />
                    {proposal.client.email}
                  </p>
                )}
              </div>
              <div className="sm:text-right">
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">Detalhes</p>
                <div className="space-y-2 text-sm">
                  <div className="inline-flex items-center gap-2 bg-slate-50 px-3 py-1.5 rounded-lg">
                    <span className="text-slate-400">Emissão:</span>
                    <span className="font-medium text-slate-700">{formatDate(proposal.createdAt)}</span>
                  </div>
                  <div className={cn(
                    "inline-flex items-center gap-2 px-3 py-1.5 rounded-lg sm:ml-0",
                    isExpired ? "bg-red-50" : "bg-emerald-50"
                  )}>
                    <span className={isExpired ? "text-red-400" : "text-emerald-500"}>Validade:</span>
                    <span className={cn("font-medium", isExpired ? "text-red-600" : "text-emerald-700")}>
                      {formatDate(proposal.validUntil)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Service Title */}
          <div className="px-6 sm:px-8 py-4 bg-gradient-to-r from-emerald-50/80 to-teal-50/50 border-b border-emerald-100/50">
            <div className="flex items-center gap-3">
              <div className="w-2 h-2 rounded-full bg-emerald-500" />
              <p className="font-semibold text-emerald-700">
                {proposal.title.includes(" - ") ? proposal.title.split(" - ")[0] : proposal.title}
              </p>
            </div>
          </div>

          {/* Items */}
          <div className="p-6 sm:p-8">
            {/* Table Header - Desktop */}
            <div className="hidden sm:grid print:grid grid-cols-12 gap-4 text-xs font-semibold text-slate-400 uppercase tracking-wider pb-3 mb-2 border-b border-slate-100">
              <div className="col-span-6">Item</div>
              <div className="col-span-2 text-center">Qtd</div>
              <div className="col-span-2 text-right">Unitário</div>
              <div className="col-span-2 text-right">Total</div>
            </div>

            {/* Items List */}
            <div className="space-y-3 print:space-y-2">
              {proposal.items.map((item, index) => (
                <div
                  key={item.id}
                  className={cn(
                    "p-3 rounded-xl transition-colors print:p-2 print:rounded-lg",
                    index % 2 === 0 ? "bg-slate-50/50 print:bg-slate-50" : "bg-white"
                  )}
                >
                  <div className="grid grid-cols-12 gap-4 items-center">
                    {/* Item Info */}
                    <div className="col-span-12 sm:col-span-6 print:col-span-6 flex items-center gap-3">
                      {item.imageUrl ? (
                        <img
                          src={item.imageUrl}
                          alt={item.name}
                          className="w-14 h-14 object-cover rounded-xl flex-shrink-0 shadow-sm print:w-10 print:h-10"
                        />
                      ) : (
                        <div className="w-14 h-14 bg-gradient-to-br from-slate-100 to-slate-50 rounded-xl flex-shrink-0 flex items-center justify-center print:w-10 print:h-10">
                          <Leaf className="w-6 h-6 text-slate-300" />
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="font-semibold text-slate-800">{item.name}</p>
                        {item.description && (
                          <p className="text-sm text-slate-400 truncate">{item.description}</p>
                        )}
                      </div>
                    </div>

                    {/* Mobile: Qty x Price */}
                    <div className="col-span-6 sm:hidden print:hidden text-sm text-slate-500">
                      {item.quantity} × {formatCurrency(item.unitPrice)}
                    </div>

                    {/* Mobile: Total */}
                    <div className="col-span-6 sm:hidden print:hidden text-right font-bold text-slate-800">
                      {formatCurrency(item.quantity * item.unitPrice)}
                    </div>

                    {/* Desktop & Print: Qty */}
                    <div className="hidden sm:flex print:flex col-span-2 justify-center">
                      <span className="bg-slate-100 text-slate-600 px-3 py-1 rounded-lg text-sm font-medium">
                        {item.quantity}
                      </span>
                    </div>

                    {/* Desktop & Print: Unit Price */}
                    <div className="hidden sm:block print:block col-span-2 text-right text-slate-500 text-sm">
                      {formatCurrency(item.unitPrice)}
                    </div>

                    {/* Desktop & Print: Total */}
                    <div className="hidden sm:block print:block col-span-2 text-right font-bold text-slate-800">
                      {formatCurrency(item.quantity * item.unitPrice)}
                    </div>
                  </div>

                  {/* Galeria de Fotos do Item */}
                  {item.photos && item.photos.length > 0 && (
                    <div className="mt-3 pt-3 border-t border-slate-100/50">
                      <p className="text-xs text-slate-400 mb-2">Fotos do serviço:</p>
                      <div className="flex gap-2 overflow-x-auto pb-1">
                        {item.photos.map((photo, idx) => (
                          <img
                            key={idx}
                            src={photo}
                            alt={`${item.name} - Foto ${idx + 1}`}
                            className="w-20 h-20 object-cover rounded-lg flex-shrink-0 shadow-sm border border-slate-200 hover:scale-105 transition-transform cursor-pointer"
                            onClick={() => window.open(photo, "_blank")}
                          />
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Total */}
            <div className="mt-6 pt-6 border-t-2 border-slate-100 print:mt-4 print:pt-4">
              <div className="flex justify-between items-center bg-gradient-to-r from-emerald-50 to-teal-50 p-4 rounded-xl print:bg-emerald-50 print:p-3">
                <span className="text-xs font-semibold text-emerald-600 uppercase tracking-wide">Total</span>
                <span className="text-2xl font-bold text-emerald-600 print:text-xl">{formatCurrency(proposal.total)}</span>
              </div>
            </div>
          </div>

          {/* Notes */}
          {proposal.notes && (
            <div className="mx-6 sm:mx-8 mb-6 p-4 bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200/50 rounded-xl">
              <p className="text-xs font-semibold text-amber-600 uppercase tracking-wider mb-2">Observações</p>
              <p className="text-sm text-amber-700">{proposal.notes}</p>
            </div>
          )}

          {/* Terms */}
          <div className="px-6 sm:px-8 py-5 bg-slate-50 border-t border-slate-100 text-xs text-slate-400 space-y-1.5">
            <p className="flex items-center gap-2">
              <span className="w-1 h-1 rounded-full bg-slate-300" />
              Orçamento válido por 7 dias a partir da data de emissão
            </p>
            <p className="flex items-center gap-2">
              <span className="w-1 h-1 rounded-full bg-slate-300" />
              Valores sujeitos a alteração após o período de validade
            </p>
            <p className="flex items-center gap-2">
              <span className="w-1 h-1 rounded-full bg-slate-300" />
              Forma de pagamento a combinar
            </p>
          </div>

          {/* Approve Button */}
          {!isExpired && (
            <div className="p-6 sm:p-8 bg-white border-t border-slate-100 print:hidden">
              <Button
                onClick={handleAccept}
                disabled={isAccepting}
                className="w-full h-14 text-base font-bold bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white shadow-lg shadow-emerald-200/50 transition-all rounded-xl"
              >
                {isAccepting ? (
                  <>
                    <Clock className="mr-2 animate-spin" size={20} />
                    Processando...
                  </>
                ) : (
                  <>
                    <Check className="mr-2" size={20} />
                    Aprovar Orçamento
                  </>
                )}
              </Button>
              <p className="text-center text-xs text-slate-400 mt-3">
                Ao aprovar, você concorda com os termos acima
              </p>
            </div>
          )}

          {/* Footer */}
          <div className="bg-slate-800 text-white px-6 sm:px-8 py-6 print:py-4">
            <div className="flex flex-col sm:flex-row justify-between items-center gap-4 print:flex-row">
              <div className="flex items-center gap-2">
                {proposal.company?.logoUrl ? (
                  <img
                    src={proposal.company.logoUrl}
                    alt={proposal.company.name}
                    className="w-8 h-8 rounded-lg object-contain bg-white/10 p-0.5"
                  />
                ) : (
                  <div className="w-8 h-8 bg-emerald-500/20 rounded-lg flex items-center justify-center">
                    <Leaf className="w-4 h-4 text-emerald-400" />
                  </div>
                )}
                <span className="font-bold">{proposal.company?.name || "Empresa"}</span>
              </div>
              <div className="flex flex-wrap justify-center gap-4 text-sm text-slate-400">
                {proposal.company?.phone && (
                  <span className="flex items-center gap-1.5">
                    <Phone size={14} className="text-slate-500" />
                    {proposal.company.phone}
                  </span>
                )}
                {proposal.company?.email && (
                  <span className="flex items-center gap-1.5">
                    <Mail size={14} className="text-slate-500" />
                    {proposal.company.email}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Info */}
        <p className="text-center text-slate-400 text-xs mt-5 print:hidden">
          Documento gerado automaticamente
        </p>
      </div>
    </div>
  );
}
