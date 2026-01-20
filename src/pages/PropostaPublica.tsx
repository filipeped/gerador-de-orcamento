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
    <div className="min-h-screen bg-stone-100 py-8 px-4">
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
        <div className="bg-white shadow-lg border border-stone-200">

          {/* Cabeçalho */}
          <div className="border-b-2 border-stone-800 p-8">
            <div className="flex justify-between items-start">
              {/* Empresa */}
              <div className="flex items-start gap-4">
                {proposal.company?.logoUrl ? (
                  <img
                    src={proposal.company.logoUrl}
                    alt={proposal.company.name}
                    className="w-16 h-16 object-contain"
                  />
                ) : (
                  <div className="w-16 h-16 bg-stone-100 border border-stone-200 flex items-center justify-center">
                    <Leaf className="w-8 h-8 text-stone-400" />
                  </div>
                )}
                <div>
                  <h1 className="text-xl font-bold text-stone-900 uppercase tracking-wide">
                    {proposal.company?.name || "Empresa"}
                  </h1>
                  {proposal.company?.phone && (
                    <p className="text-stone-600 text-sm mt-1">{proposal.company.phone}</p>
                  )}
                  {proposal.company?.email && (
                    <p className="text-stone-600 text-sm">{proposal.company.email}</p>
                  )}
                </div>
              </div>

              {/* Número e Status */}
              <div className="text-right">
                <p className="text-2xl font-bold text-stone-900">ORÇAMENTO</p>
                <p className="text-stone-600 mt-1">Nº {proposal.id.slice(-6).toUpperCase()}</p>
                {showApproved && (
                  <div className="mt-3 inline-block border-2 border-emerald-600 text-emerald-600 px-4 py-1 text-sm font-bold uppercase">
                    ✓ Aprovado
                  </div>
                )}
                {isExpired && !showApproved && (
                  <div className="mt-3 inline-block border-2 border-red-500 text-red-500 px-4 py-1 text-sm font-bold uppercase">
                    Expirado
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Info Cliente e Datas */}
          <div className="grid grid-cols-2 border-b border-stone-200">
            <div className="p-6 border-r border-stone-200">
              <p className="text-xs text-stone-400 uppercase tracking-wider mb-2">Cliente</p>
              <p className="font-semibold text-stone-900">{proposal.client.name}</p>
              {proposal.client.phone && (
                <p className="text-stone-600 text-sm mt-1">{proposal.client.phone}</p>
              )}
              {proposal.client.email && (
                <p className="text-stone-600 text-sm">{proposal.client.email}</p>
              )}
            </div>
            <div className="p-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-stone-400 uppercase tracking-wider mb-2">Data</p>
                  <p className="text-stone-900">{formatDate(proposal.createdAt)}</p>
                </div>
                <div>
                  <p className="text-xs text-stone-400 uppercase tracking-wider mb-2">Validade</p>
                  <p className={cn(
                    isExpired ? "text-red-500" : "text-stone-900"
                  )}>
                    {formatDate(proposal.validUntil)}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Título do Serviço */}
          <div className="px-6 py-4 bg-stone-50 border-b border-stone-200">
            <p className="text-xs text-stone-400 uppercase tracking-wider mb-1">Referente a</p>
            <p className="font-semibold text-stone-900">{proposal.title}</p>
          </div>

          {/* Tabela de Itens */}
          <div className="p-6">
            <table className="w-full">
              <thead>
                <tr className="border-b-2 border-stone-300">
                  <th className="text-left py-3 text-xs text-stone-500 uppercase tracking-wider font-medium">Item</th>
                  <th className="text-center py-3 text-xs text-stone-500 uppercase tracking-wider font-medium w-20">Qtd</th>
                  <th className="text-right py-3 text-xs text-stone-500 uppercase tracking-wider font-medium w-28">Unit.</th>
                  <th className="text-right py-3 text-xs text-stone-500 uppercase tracking-wider font-medium w-28">Total</th>
                </tr>
              </thead>
              <tbody>
                {proposal.items.map((item, index) => (
                  <tr key={item.id} className="border-b border-stone-100">
                    <td className="py-4">
                      <div className="flex items-center gap-3">
                        {item.imageUrl ? (
                          <img
                            src={item.imageUrl}
                            alt={item.name}
                            className="w-12 h-12 object-cover border border-stone-200"
                          />
                        ) : (
                          <div className="w-12 h-12 bg-stone-100 border border-stone-200 flex items-center justify-center">
                            <Leaf className="w-5 h-5 text-stone-400" />
                          </div>
                        )}
                        <div>
                          <p className="font-medium text-stone-900">{item.name}</p>
                          {item.description && (
                            <p className="text-sm text-stone-500 mt-0.5">{item.description}</p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="py-4 text-center text-stone-700">{item.quantity}</td>
                    <td className="py-4 text-right text-stone-700">{formatCurrency(item.unitPrice)}</td>
                    <td className="py-4 text-right font-medium text-stone-900">
                      {formatCurrency(item.quantity * item.unitPrice)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Total */}
            <div className="mt-6 flex justify-end">
              <div className="w-64">
                <div className="flex justify-between py-2 border-b border-stone-200">
                  <span className="text-stone-600">Subtotal</span>
                  <span className="text-stone-900">{formatCurrency(proposal.total)}</span>
                </div>
                <div className="flex justify-between py-3 border-b-2 border-stone-800">
                  <span className="font-bold text-stone-900 text-lg">TOTAL</span>
                  <span className="font-bold text-stone-900 text-lg">{formatCurrency(proposal.total)}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Condições */}
          <div className="px-6 py-5 bg-stone-50 border-t border-stone-200">
            <p className="text-xs text-stone-400 uppercase tracking-wider mb-3">Condições de Pagamento</p>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 bg-stone-200 rounded-full flex items-center justify-center text-xs font-bold text-stone-600">1</span>
                <span className="text-stone-700"><strong>50%</strong> no fechamento</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 bg-stone-200 rounded-full flex items-center justify-center text-xs font-bold text-stone-600">2</span>
                <span className="text-stone-700"><strong>50%</strong> na conclusão</span>
              </div>
            </div>
            <p className="text-xs text-stone-500 mt-3">
              Formas: PIX, transferência bancária ou dinheiro
            </p>
          </div>

          {/* Observações */}
          {proposal.notes && (
            <div className="px-6 py-5 border-t border-stone-200">
              <p className="text-xs text-stone-400 uppercase tracking-wider mb-2">Observações</p>
              <p className="text-stone-700 text-sm">{proposal.notes}</p>
            </div>
          )}

          {/* Termos */}
          <div className="px-6 py-5 border-t border-stone-200">
            <p className="text-xs text-stone-400 uppercase tracking-wider mb-3">Termos</p>
            <ul className="text-xs text-stone-600 space-y-1">
              <li>• Proposta válida até {formatDateLong(proposal.validUntil)}</li>
              <li>• Garantia de 30 dias após a conclusão do serviço</li>
              <li>• Materiais inclusos conforme especificado acima</li>
              <li>• Prazo de execução a combinar após aprovação</li>
            </ul>
          </div>

          {/* Assinatura / Aprovação */}
          <div className="px-6 py-6 border-t-2 border-stone-800">
            {showApproved ? (
              <div className="text-center">
                <div className="inline-block border-2 border-emerald-600 px-8 py-4">
                  <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto mb-2" />
                  <p className="font-bold text-emerald-700 uppercase tracking-wide">Proposta Aprovada</p>
                  <p className="text-sm text-emerald-600 mt-1">
                    Aprovado por {proposal.client.name.split(' ')[0]}
                  </p>
                </div>
                <p className="text-xs text-stone-500 mt-4">
                  Entraremos em contato para dar início ao projeto
                </p>
              </div>
            ) : !isExpired ? (
              <div className="text-center">
                <p className="text-sm text-stone-600 mb-4">
                  Para aprovar esta proposta, clique no botão abaixo:
                </p>
                <button
                  onClick={handleAccept}
                  disabled={isAccepting}
                  className="inline-flex items-center gap-2 px-8 py-3 bg-stone-900 hover:bg-stone-800 disabled:bg-stone-400 text-white font-medium transition-colors no-print"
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
        <div className="mt-6 flex justify-center gap-4 no-print">
          {proposal.company?.phone && (
            <a
              href={`tel:${proposal.company.phone}`}
              className="flex items-center gap-2 px-5 py-2.5 bg-white border border-stone-300 hover:border-stone-400 text-stone-700 text-sm transition-colors"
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
              className="flex items-center gap-2 px-5 py-2.5 bg-white border border-stone-300 hover:border-stone-400 text-stone-700 text-sm transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              WhatsApp
            </a>
          )}
          <button
            onClick={() => window.print()}
            className="flex items-center gap-2 px-5 py-2.5 bg-white border border-stone-300 hover:border-stone-400 text-stone-700 text-sm transition-colors"
          >
            <Download className="w-4 h-4" />
            Salvar PDF
          </button>
        </div>
      </div>
    </div>
  );
}
