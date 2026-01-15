import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { useProposals, SERVICE_TYPES } from "@/contexts/ProposalsContext";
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
} from "lucide-react";
import { cn } from "@/lib/utils";

export default function PropostaPublica() {
  const { id } = useParams<{ id: string }>();
  const { getProposal, markAsViewed, markAsApproved } = useProposals();
  const [isAccepting, setIsAccepting] = useState(false);
  const [accepted, setAccepted] = useState(false);

  const proposal = getProposal(id || "");

  useEffect(() => {
    if (proposal && proposal.status === "sent") {
      markAsViewed(proposal.id);
    }
  }, [proposal?.id]);

  if (!proposal) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
        <div className="bg-white shadow-xl p-10 text-center max-w-md rounded-lg">
          <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <AlertCircle className="w-10 h-10 text-gray-400" />
          </div>
          <h1 className="text-2xl font-bold text-gray-800 mb-3">Orçamento não encontrado</h1>
          <p className="text-gray-500">
            Este link pode estar incorreto ou o orçamento foi removido.
          </p>
        </div>
      </div>
    );
  }

  const isExpired = new Date(proposal.validUntil) < new Date();
  const isApproved = proposal.status === "approved";
  const serviceType = proposal.serviceType ? SERVICE_TYPES[proposal.serviceType] : null;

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
    return new Date(dateString).toLocaleDateString("pt-BR");
  };

  // Success state
  if (accepted || isApproved) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100 flex items-center justify-center p-4">
        <div className="bg-white shadow-2xl p-10 text-center max-w-lg rounded-lg">
          <div className="w-28 h-28 bg-gradient-to-br from-green-400 to-green-600 rounded-full flex items-center justify-center mx-auto mb-8 shadow-lg">
            <CheckCircle2 className="w-16 h-16 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-800 mb-4">
            Orçamento Aprovado!
          </h1>
          <p className="text-gray-600 mb-8 text-lg">
            Obrigado pela confiança! Entraremos em contato em breve.
          </p>
          <div className="bg-gray-50 p-6 rounded-md">
            <div className="flex justify-between items-center">
              <span className="text-gray-500">Total</span>
              <span className="text-2xl font-bold text-green-600">{formatCurrency(proposal.total)}</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 py-6 px-4 print:bg-white print:py-0">
      <div className="max-w-3xl mx-auto">

        {/* Download Button */}
        <div className="flex justify-end mb-4 print:hidden">
          <Button
            variant="outline"
            onClick={() => window.print()}
            className="bg-white hover:bg-gray-50 rounded-md"
          >
            <Download size={18} className="mr-2" />
            Baixar PDF
          </Button>
        </div>

        {/* Main Document */}
        <div className="bg-white shadow-xl overflow-hidden print:shadow-none rounded-sm">

          {/* Header */}
          <div className="bg-gradient-to-r from-green-600 to-green-700 p-8 print:p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 bg-white/20 backdrop-blur rounded-md flex items-center justify-center">
                  <Leaf className="w-8 h-8 text-white" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-white">JARDINEI</h1>
                  <p className="text-green-200 text-sm">Paisagismo Profissional</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-green-200 text-sm">Orçamento</p>
                <p className="text-white font-mono font-bold">#{proposal.id.slice(-6).toUpperCase()}</p>
              </div>
            </div>
          </div>

          {/* Service Type Banner */}
          {serviceType && (
            <div className="bg-green-50 border-b border-green-100 px-8 py-4">
              <div className="flex items-center gap-3">
                <span className="text-3xl">{serviceType.icon}</span>
                <div>
                  <p className="text-sm text-green-600 font-medium">Tipo de Serviço</p>
                  <p className="text-xl font-bold text-gray-800">{serviceType.label}</p>
                </div>
              </div>
            </div>
          )}

          {/* Expired Warning */}
          {isExpired && (
            <div className="bg-red-50 border-b border-red-100 px-8 py-4 flex items-center gap-3 print:hidden">
              <AlertCircle className="w-6 h-6 text-red-500" />
              <div>
                <p className="text-red-700 font-semibold">Orçamento Expirado</p>
                <p className="text-red-600 text-sm">Válido até {formatDate(proposal.validUntil)}</p>
              </div>
            </div>
          )}

          {/* Client & Info Grid */}
          <div className="grid md:grid-cols-2 gap-6 p-8 border-b border-gray-100">
            <div>
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Cliente</p>
              <p className="text-xl font-bold text-gray-800">{proposal.client.name}</p>
              {proposal.client.phone && (
                <p className="flex items-center gap-2 text-gray-600 mt-2">
                  <Phone size={16} className="text-green-600" />
                  {proposal.client.phone}
                </p>
              )}
              {proposal.client.email && (
                <p className="flex items-center gap-2 text-gray-600 mt-1">
                  <Mail size={16} className="text-green-600" />
                  {proposal.client.email}
                </p>
              )}
            </div>
            <div className="md:text-right">
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Detalhes</p>
              <div className="space-y-1">
                <p className="text-gray-600">
                  <span className="text-gray-400">Data: </span>
                  <span className="font-medium">{formatDate(proposal.createdAt)}</span>
                </p>
                <p className={cn("", isExpired ? "text-red-600" : "text-gray-600")}>
                  <span className="text-gray-400">Validade: </span>
                  <span className="font-medium">{formatDate(proposal.validUntil)}</span>
                </p>
              </div>
            </div>
          </div>

          {/* Items */}
          <div className="p-8">
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-4">
              Itens do Orçamento
            </p>

            {/* Table Header */}
            <div className="hidden sm:grid grid-cols-12 gap-4 py-3 border-b-2 border-gray-200 text-xs font-semibold text-gray-400 uppercase tracking-wider">
              <div className="col-span-6">Descrição</div>
              <div className="col-span-2 text-center">Qtd</div>
              <div className="col-span-2 text-right">Valor</div>
              <div className="col-span-2 text-right">Total</div>
            </div>

            {/* Items */}
            <div className="divide-y divide-gray-100">
              {proposal.items.map((item, index) => (
                <div key={item.id} className="grid grid-cols-12 gap-4 py-4 items-center">
                  <div className="col-span-12 sm:col-span-6">
                    <p className="font-semibold text-gray-800">{item.name}</p>
                    {item.description && (
                      <p className="text-sm text-gray-500">{item.description}</p>
                    )}
                  </div>
                  <div className="col-span-4 sm:col-span-2 text-center">
                    <span className="sm:hidden text-xs text-gray-400 mr-2">Qtd:</span>
                    <span className="font-medium text-gray-700">{item.quantity}</span>
                  </div>
                  <div className="col-span-4 sm:col-span-2 text-right">
                    <span className="sm:hidden text-xs text-gray-400 mr-2">Unit:</span>
                    <span className="text-gray-600">{formatCurrency(item.unitPrice)}</span>
                  </div>
                  <div className="col-span-4 sm:col-span-2 text-right">
                    <span className="font-bold text-gray-800">{formatCurrency(item.quantity * item.unitPrice)}</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Total */}
            <div className="mt-6 pt-6 border-t-2 border-gray-200">
              <div className="flex justify-end items-center gap-4">
                <span className="text-sm text-gray-500 uppercase tracking-wide">Total</span>
                <span className="text-2xl font-bold text-gray-900">{formatCurrency(proposal.total)}</span>
              </div>
            </div>
          </div>

          {/* Notes */}
          {proposal.notes && (
            <div className="mx-8 mb-8 p-5 bg-amber-50 border border-amber-200 rounded-md">
              <p className="text-xs font-semibold text-amber-600 uppercase tracking-wider mb-2">Observações</p>
              <p className="text-amber-800">{proposal.notes}</p>
            </div>
          )}

          {/* Terms */}
          <div className="px-8 py-5 bg-gray-50 border-t border-gray-200 text-sm text-gray-500">
            <p>• Orçamento válido por 7 dias a partir da data de emissão</p>
            <p>• Valores sujeitos a alteração após o período de validade</p>
            <p>• Forma de pagamento a combinar</p>
          </div>

          {/* Approve Button */}
          {!isExpired && (
            <div className="p-8 bg-gray-50 border-t-2 border-green-500 print:hidden">
              <Button
                onClick={handleAccept}
                disabled={isAccepting}
                className="w-full h-16 text-xl font-bold bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 shadow-lg hover:shadow-xl transition-all rounded-md"
              >
                {isAccepting ? (
                  <>
                    <Clock className="mr-3 animate-spin" size={24} />
                    Processando...
                  </>
                ) : (
                  <>
                    <Check className="mr-3" size={24} />
                    Aprovar Orçamento
                  </>
                )}
              </Button>
            </div>
          )}

          {/* Footer */}
          <div className="bg-gray-800 text-white px-8 py-6">
            <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
              <div className="flex items-center gap-3">
                <Leaf className="w-6 h-6 text-green-400" />
                <span className="font-bold">JARDINEI</span>
              </div>
              <div className="flex items-center gap-6 text-sm text-gray-400">
                <span className="flex items-center gap-2">
                  <Phone size={14} />
                  (11) 99999-9999
                </span>
                <span className="flex items-center gap-2">
                  <Mail size={14} />
                  contato@jardinei.com
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Info */}
        <p className="text-center text-gray-400 text-sm mt-6 print:hidden">
          Documento gerado automaticamente por JARDINEI
        </p>
      </div>
    </div>
  );
}
