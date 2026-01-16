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
  const companyName = proposal.company?.name || "Empresa";
  const companyLogo = proposal.company?.logoUrl;
  const companyPhone = proposal.company?.phone;
  const companyEmail = proposal.company?.email;

  // Create HTML content for PDF
  const html = `
    <div id="pdf-content" style="font-family: Arial, sans-serif; padding: 20px; color: #1e293b; width: 100%; background: white;">
      <!-- Header -->
      <div style="background: #10b981; padding: 24px; margin: -20px -20px 0 -20px;">
        <table style="width: 100%;">
          <tr>
            <td style="vertical-align: middle;">
              ${companyLogo
                ? `<img src="${companyLogo}" alt="${companyName}" style="height: 40px; max-width: 150px; object-fit: contain; background: white; padding: 4px; border-radius: 6px;" />`
                : `<span style="font-size: 28px; color: white; font-weight: bold;">🌿</span>`
              }
              <span style="font-size: 24px; color: white; font-weight: bold; margin-left: 8px;">${companyName}</span>
            </td>
            <td style="text-align: right; vertical-align: middle;">
              <span style="font-size: 10px; color: rgba(255,255,255,0.7); text-transform: uppercase;">Orçamento</span>
              <br/>
              <span style="font-size: 16px; font-weight: bold; color: white;">#${proposal.id.slice(-6).toUpperCase()}</span>
            </td>
          </tr>
        </table>
      </div>

      <!-- Client Info -->
      <div style="padding: 24px 0; border-bottom: 1px solid #e2e8f0;">
        <table style="width: 100%;">
          <tr>
            <td style="vertical-align: top;">
              <p style="margin: 0; font-size: 10px; color: #94a3b8; text-transform: uppercase; font-weight: bold;">Para</p>
              <p style="margin: 8px 0 0 0; font-size: 18px; font-weight: bold; color: #1e293b;">${proposal.client.name}</p>
              ${proposal.client.phone ? `<p style="margin: 4px 0 0 0; font-size: 13px; color: #64748b;">${proposal.client.phone}</p>` : ""}
              ${proposal.client.email ? `<p style="margin: 4px 0 0 0; font-size: 13px; color: #64748b;">${proposal.client.email}</p>` : ""}
            </td>
            <td style="text-align: right; vertical-align: top;">
              <p style="margin: 0; font-size: 10px; color: #94a3b8; text-transform: uppercase; font-weight: bold;">Detalhes</p>
              <p style="margin: 8px 0 0 0; font-size: 13px; color: #64748b;">Emissão: <strong>${formatDate(proposal.createdAt)}</strong></p>
              <p style="margin: 4px 0 0 0; font-size: 13px; color: #64748b;">Validade: <strong>${formatDate(proposal.validUntil)}</strong></p>
            </td>
          </tr>
        </table>
      </div>

      <!-- Service Title -->
      <div style="padding: 12px 16px; background: #f0fdf4; margin: 16px 0; border-left: 4px solid #10b981;">
        <p style="margin: 0; font-weight: bold; color: #047857; font-size: 14px;">${proposal.title}</p>
      </div>

      <!-- Items Table -->
      <table style="width: 100%; border-collapse: collapse; margin-top: 16px;">
        <thead>
          <tr style="background: #f8fafc;">
            <th style="text-align: left; padding: 12px 8px; font-size: 11px; color: #64748b; text-transform: uppercase; border-bottom: 2px solid #e2e8f0;">Item</th>
            <th style="text-align: center; padding: 12px 8px; font-size: 11px; color: #64748b; text-transform: uppercase; border-bottom: 2px solid #e2e8f0; width: 60px;">Qtd</th>
            <th style="text-align: right; padding: 12px 8px; font-size: 11px; color: #64748b; text-transform: uppercase; border-bottom: 2px solid #e2e8f0; width: 100px;">Unitário</th>
            <th style="text-align: right; padding: 12px 8px; font-size: 11px; color: #64748b; text-transform: uppercase; border-bottom: 2px solid #e2e8f0; width: 100px;">Total</th>
          </tr>
        </thead>
        <tbody>
          ${proposal.items
            .map(
              (item, index) => `
            <tr style="background: ${index % 2 === 0 ? "#ffffff" : "#f8fafc"};">
              <td style="padding: 12px 8px; border-bottom: 1px solid #f1f5f9;">
                <strong style="color: #1e293b; font-size: 13px;">${item.name}</strong>
                ${item.description ? `<br/><span style="font-size: 11px; color: #94a3b8;">${item.description}</span>` : ""}
              </td>
              <td style="text-align: center; padding: 12px 8px; border-bottom: 1px solid #f1f5f9; font-size: 13px;">${item.quantity}</td>
              <td style="text-align: right; padding: 12px 8px; border-bottom: 1px solid #f1f5f9; color: #64748b; font-size: 13px;">${formatCurrency(item.unitPrice)}</td>
              <td style="text-align: right; padding: 12px 8px; border-bottom: 1px solid #f1f5f9; font-weight: bold; color: #1e293b; font-size: 13px;">${formatCurrency(item.quantity * item.unitPrice)}</td>
            </tr>
          `
            )
            .join("")}
        </tbody>
      </table>

      <!-- Total -->
      <div style="margin-top: 24px; padding: 16px; background: #f0fdf4; border: 2px solid #10b981; border-radius: 8px;">
        <table style="width: 100%;">
          <tr>
            <td style="font-size: 14px; font-weight: bold; color: #047857; text-transform: uppercase;">Total</td>
            <td style="text-align: right; font-size: 24px; font-weight: bold; color: #047857;">${formatCurrency(proposal.total)}</td>
          </tr>
        </table>
      </div>

      ${
        proposal.notes
          ? `
      <!-- Notes -->
      <div style="margin-top: 24px; padding: 16px; background: #fffbeb; border: 1px solid #fcd34d; border-radius: 8px;">
        <p style="margin: 0 0 8px 0; font-size: 11px; font-weight: bold; color: #b45309; text-transform: uppercase;">Observações</p>
        <p style="margin: 0; font-size: 13px; color: #92400e;">${proposal.notes}</p>
      </div>
      `
          : ""
      }

      <!-- Terms -->
      <div style="margin-top: 24px; padding: 16px; background: #f8fafc; border-radius: 8px;">
        <p style="margin: 0 0 6px 0; font-size: 11px; color: #64748b;">• Orçamento válido por 7 dias a partir da data de emissão</p>
        <p style="margin: 0 0 6px 0; font-size: 11px; color: #64748b;">• Valores sujeitos a alteração após o período de validade</p>
        <p style="margin: 0; font-size: 11px; color: #64748b;">• Forma de pagamento a combinar</p>
      </div>

      <!-- Footer -->
      <div style="margin-top: 24px; padding: 16px; background: #1e293b; margin: 24px -20px -20px -20px;">
        <table style="width: 100%;">
          <tr>
            <td>
              <span style="font-weight: bold; color: white; font-size: 14px;">${companyName}</span>
            </td>
            <td style="text-align: right; font-size: 12px; color: #94a3b8;">
              ${companyPhone ? companyPhone : ""}${companyPhone && companyEmail ? " | " : ""}${companyEmail ? companyEmail : ""}
            </td>
          </tr>
        </table>
      </div>
    </div>
  `;

  // Create container element
  const container = document.createElement("div");
  container.innerHTML = html;
  container.style.position = "fixed";
  container.style.left = "0";
  container.style.top = "0";
  container.style.width = "210mm";
  container.style.background = "white";
  container.style.zIndex = "-1000";
  container.style.opacity = "0";
  document.body.appendChild(container);

  // Wait for render
  await new Promise(resolve => setTimeout(resolve, 100));

  const options = {
    margin: 0,
    filename: `orcamento-${proposal.id.slice(-6).toUpperCase()}.pdf`,
    image: { type: "jpeg", quality: 0.98 },
    html2canvas: {
      scale: 2,
      useCORS: true,
      logging: false,
      width: 794,
      windowWidth: 794
    },
    jsPDF: { unit: "mm", format: "a4", orientation: "portrait" as const },
  };

  try {
    const element = container.querySelector("#pdf-content");
    if (element) {
      await html2pdf().set(options).from(element).save();
    }
  } finally {
    document.body.removeChild(container);
  }
}
