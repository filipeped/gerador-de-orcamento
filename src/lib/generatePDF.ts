// Converte uma imagem URL para base64
async function imageToBase64(url: string): Promise<string | null> {
  try {
    // Tenta buscar a imagem via fetch com CORS
    const response = await fetch(url, { mode: 'cors' });
    const blob = await response.blob();

    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result as string);
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(blob);
    });
  } catch (error) {
    console.warn('Não foi possível converter imagem para base64:', url, error);
    return null;
  }
}

// Pré-carrega todas as imagens do elemento como base64
async function preloadImages(element: HTMLElement): Promise<void> {
  const images = element.querySelectorAll('img');

  const promises = Array.from(images).map(async (img) => {
    const src = img.src;

    // Pula imagens que já são base64 ou data URLs
    if (src.startsWith('data:')) return;

    // Pula imagens locais (mesmo domínio)
    if (src.startsWith(window.location.origin)) return;

    try {
      const base64 = await imageToBase64(src);
      if (base64) {
        img.src = base64;
      }
    } catch (error) {
      console.warn('Erro ao pré-carregar imagem:', src, error);
    }
  });

  await Promise.all(promises);
}

export async function generateProposalPDF(elementId: string, filename: string): Promise<void> {
  const element = document.getElementById(elementId);

  if (!element) {
    console.error("Element not found:", elementId);
    return;
  }

  // Clonar o elemento para não modificar o original
  const clone = element.cloneNode(true) as HTMLElement;
  clone.style.position = 'absolute';
  clone.style.left = '-9999px';
  clone.style.top = '0';
  document.body.appendChild(clone);

  try {
    // Pré-carregar imagens como base64 no clone
    await preloadImages(clone);

    // Aguardar um pouco para garantir que as imagens foram atualizadas
    await new Promise(resolve => setTimeout(resolve, 100));

    // Dynamic import of html2pdf.js (lazy load ~200KB)
    const html2pdf = (await import("html2pdf.js")).default;

    const options = {
      margin: 10,
      filename: filename,
      image: { type: "jpeg", quality: 0.98 },
      html2canvas: {
        scale: 2,
        useCORS: true,
        logging: false,
        allowTaint: true,
      },
      jsPDF: { unit: "mm", format: "a4", orientation: "portrait" as const },
    };

    await html2pdf().set(options).from(clone).save();
  } finally {
    // Remover o clone
    document.body.removeChild(clone);
  }
}
