import html2pdf from "html2pdf.js";
import { Proposal } from "@/contexts/ProposalsContext";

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

export async function generateProposalPDF(proposal: Proposal): Promise<void> {
  // Create HTML content for PDF
  const html = `
    <div style="font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif; padding: 0; color: #1e293b; max-width: 800px; margin: 0 auto;">
      <!-- Header -->
      <div style="background: linear-gradient(135deg, #10b981 0%, #14b8a6 100%); padding: 32px; border-radius: 16px 16px 0 0;">
        <div style="display: flex; justify-content: space-between; align-items: flex-start;">
          <div style="display: flex; align-items: center; gap: 12px;">
            <div style="width: 48px; height: 48px; background: rgba(255,255,255,0.2); border-radius: 12px; display: flex; align-items: center; justify-content: center;">
              <span style="font-size: 24px;">🌿</span>
            </div>
            <div>
              <h1 style="margin: 0; font-size: 24px; font-weight: 700; color: white;">JARDINEI</h1>
              <p style="margin: 4px 0 0 0; font-size: 14px; color: rgba(255,255,255,0.8);">Paisagismo & Jardinagem</p>
            </div>
          </div>
          <div style="text-align: right;">
            <p style="margin: 0; font-size: 11px; color: rgba(255,255,255,0.7); text-transform: uppercase; letter-spacing: 1px;">Orçamento</p>
            <p style="margin: 4px 0 0 0; font-size: 18px; font-weight: 700; color: white; font-family: monospace;">#${proposal.id.slice(-6).toUpperCase()}</p>
          </div>
        </div>
      </div>

      <!-- Client Info -->
      <div style="padding: 32px; border-bottom: 1px solid #e2e8f0;">
        <div style="display: flex; justify-content: space-between;">
          <div>
            <p style="margin: 0; font-size: 11px; color: #94a3b8; text-transform: uppercase; letter-spacing: 1px; font-weight: 600;">Para</p>
            <p style="margin: 8px 0 0 0; font-size: 18px; font-weight: 700; color: #1e293b;">${proposal.client.name}</p>
            ${proposal.client.phone ? `<p style="margin: 8px 0 0 0; font-size: 14px; color: #64748b;">📱 ${proposal.client.phone}</p>` : ""}
            ${proposal.client.email ? `<p style="margin: 4px 0 0 0; font-size: 14px; color: #64748b;">✉️ ${proposal.client.email}</p>` : ""}
          </div>
          <div style="text-align: right;">
            <p style="margin: 0; font-size: 11px; color: #94a3b8; text-transform: uppercase; letter-spacing: 1px; font-weight: 600;">Detalhes</p>
            <p style="margin: 8px 0 0 0; font-size: 14px; color: #64748b;">Emissão: <strong>${formatDate(proposal.createdAt)}</strong></p>
            <p style="margin: 4px 0 0 0; font-size: 14px; color: #64748b;">Validade: <strong>${formatDate(proposal.validUntil)}</strong></p>
          </div>
        </div>
      </div>

      <!-- Service Title -->
      <div style="padding: 16px 32px; background: linear-gradient(90deg, rgba(16,185,129,0.1) 0%, rgba(20,184,166,0.05) 100%); border-bottom: 1px solid rgba(16,185,129,0.2);">
        <div style="display: flex; align-items: center; gap: 12px;">
          <div style="width: 8px; height: 8px; border-radius: 50%; background: #10b981;"></div>
          <p style="margin: 0; font-weight: 600; color: #047857;">${proposal.title}</p>
        </div>
      </div>

      <!-- Items -->
      <div style="padding: 32px;">
        <table style="width: 100%; border-collapse: collapse;">
          <thead>
            <tr style="border-bottom: 2px solid #e2e8f0;">
              <th style="text-align: left; padding: 12px 0; font-size: 11px; color: #94a3b8; text-transform: uppercase; letter-spacing: 1px; font-weight: 600;">Item</th>
              <th style="text-align: center; padding: 12px 0; font-size: 11px; color: #94a3b8; text-transform: uppercase; letter-spacing: 1px; font-weight: 600; width: 80px;">Qtd</th>
              <th style="text-align: right; padding: 12px 0; font-size: 11px; color: #94a3b8; text-transform: uppercase; letter-spacing: 1px; font-weight: 600; width: 120px;">Unitário</th>
              <th style="text-align: right; padding: 12px 0; font-size: 11px; color: #94a3b8; text-transform: uppercase; letter-spacing: 1px; font-weight: 600; width: 120px;">Total</th>
            </tr>
          </thead>
          <tbody>
            ${proposal.items
              .map(
                (item, index) => `
              <tr style="border-bottom: 1px solid #f1f5f9; ${index % 2 === 0 ? "background: #f8fafc;" : ""}">
                <td style="padding: 16px 8px 16px 0;">
                  <p style="margin: 0; font-weight: 600; color: #1e293b;">${item.name}</p>
                  ${item.description ? `<p style="margin: 4px 0 0 0; font-size: 13px; color: #94a3b8;">${item.description}</p>` : ""}
                </td>
                <td style="text-align: center; padding: 16px 0;">
                  <span style="background: #f1f5f9; color: #475569; padding: 4px 12px; border-radius: 8px; font-size: 14px; font-weight: 500;">${item.quantity}</span>
                </td>
                <td style="text-align: right; padding: 16px 0; color: #64748b; font-size: 14px;">${formatCurrency(item.unitPrice)}</td>
                <td style="text-align: right; padding: 16px 0; font-weight: 700; color: #1e293b; font-size: 14px;">${formatCurrency(item.quantity * item.unitPrice)}</td>
              </tr>
            `
              )
              .join("")}
          </tbody>
        </table>

        <!-- Total -->
        <div style="margin-top: 24px; padding: 20px; background: linear-gradient(90deg, rgba(16,185,129,0.1) 0%, rgba(20,184,166,0.1) 100%); border-radius: 12px;">
          <div style="display: flex; justify-content: space-between; align-items: center;">
            <span style="font-size: 12px; font-weight: 600; color: #047857; text-transform: uppercase; letter-spacing: 1px;">Total</span>
            <span style="font-size: 28px; font-weight: 700; color: #047857;">${formatCurrency(proposal.total)}</span>
          </div>
        </div>
      </div>

      ${
        proposal.notes
          ? `
      <!-- Notes -->
      <div style="margin: 0 32px 24px 32px; padding: 16px; background: linear-gradient(90deg, #fffbeb 0%, #fef3c7 100%); border: 1px solid rgba(245,158,11,0.3); border-radius: 12px;">
        <p style="margin: 0 0 8px 0; font-size: 11px; font-weight: 600; color: #b45309; text-transform: uppercase; letter-spacing: 1px;">Observações</p>
        <p style="margin: 0; font-size: 14px; color: #92400e;">${proposal.notes}</p>
      </div>
      `
          : ""
      }

      <!-- Terms -->
      <div style="padding: 20px 32px; background: #f8fafc; border-top: 1px solid #e2e8f0;">
        <p style="margin: 0 0 8px 0; font-size: 13px; color: #94a3b8;">• Orçamento válido por 7 dias a partir da data de emissão</p>
        <p style="margin: 0 0 8px 0; font-size: 13px; color: #94a3b8;">• Valores sujeitos a alteração após o período de validade</p>
        <p style="margin: 0; font-size: 13px; color: #94a3b8;">• Forma de pagamento a combinar</p>
      </div>

      <!-- Footer -->
      <div style="padding: 24px 32px; background: #1e293b; border-radius: 0 0 16px 16px;">
        <div style="display: flex; justify-content: space-between; align-items: center;">
          <div style="display: flex; align-items: center; gap: 8px;">
            <span style="font-size: 20px;">🌿</span>
            <span style="font-weight: 700; color: white;">JARDINEI</span>
          </div>
          <div style="display: flex; gap: 24px; font-size: 13px; color: #94a3b8;">
            <span>📱 (11) 99999-9999</span>
            <span>✉️ contato@jardinei.com</span>
          </div>
        </div>
      </div>
    </div>
  `;

  // Create temporary element
  const element = document.createElement("div");
  element.innerHTML = html;
  element.style.position = "absolute";
  element.style.left = "-9999px";
  element.style.top = "-9999px";
  document.body.appendChild(element);

  const options = {
    margin: 10,
    filename: `orcamento-${proposal.id.slice(-6).toUpperCase()}.pdf`,
    image: { type: "jpeg", quality: 0.98 },
    html2canvas: { scale: 2, useCORS: true, logging: false },
    jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
  };

  try {
    await html2pdf().set(options).from(element).save();
  } finally {
    document.body.removeChild(element);
  }
}
