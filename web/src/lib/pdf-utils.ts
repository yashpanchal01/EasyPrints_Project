"use client";

// We won't import at top level to avoid SSR "DOMMatrix is not defined" errors
// import * as pdfjs from 'pdfjs-dist'; 

export const getPdfPageCount = async (file: File): Promise<number> => {
    try {
        // Dynamically import only when needed (client-side)
        const pdfjs = await import('pdfjs-dist');

        // Set worker (must match version)
        if (typeof window !== 'undefined' && 'Worker' in window) {
            // Using local file in public/ folder
            pdfjs.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';
        }

        console.log("PDF Utils: Starting parse for", file.name);
        const arrayBuffer = await file.arrayBuffer();

        // Load the document
        const loadingTask = pdfjs.getDocument({ data: arrayBuffer });

        // Wait for promise
        const pdf = await loadingTask.promise;
        console.log("PDF Utils: Parsed successfully. Pages:", pdf.numPages);

        return pdf.numPages;
    } catch (error) {
        console.error("PDF Utils: Error reading PDF:", error);
        return 0;
    }
};
