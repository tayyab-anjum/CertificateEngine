import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';

// Bundle the matching PDF.js worker locally instead of relying on an external CDN
pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

/**
 * Reads a PDF or Image file and converts it into a high-resolution Data URL canvas image
 * @param {File} file
 * @returns {Promise<{dataUrl: string, width: number, height: number}>}
 */
export const loadTemplateFromFile = async (file) => {
  const fileName = (file.name || '').toLowerCase();
  const isPdf = file.type === 'application/pdf' || fileName.endsWith('.pdf');

  if (isPdf) {
    try {
      const arrayBuffer = await file.arrayBuffer();
      const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
      const pdf = await loadingTask.promise;
      const page = await pdf.getPage(1);

      // Render at 2.5x scale for crisp print-ready output
      const viewport = page.getViewport({ scale: 2.5 });
      const canvas = document.createElement('canvas');
      const context = canvas.getContext('2d');

      canvas.width = viewport.width;
      canvas.height = viewport.height;

      await page.render({
        canvasContext: context,
        viewport
      }).promise;

      return {
        dataUrl: canvas.toDataURL('image/png'),
        width: canvas.width,
        height: canvas.height
      };
    } catch (err) {
      console.error('PDF JS load error:', err);
      throw new Error('Could not render PDF template page: ' + err.message);
    }
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        resolve({
          dataUrl: e.target.result,
          width: img.naturalWidth || 2000,
          height: img.naturalHeight || 1414
        });
      };
      img.onerror = () => reject(new Error('Selected image file could not be decoded.'));
      img.src = e.target.result;
    };
    reader.onerror = () => reject(new Error('Failed to read file from disk.'));
    reader.readAsDataURL(file);
  });
};
