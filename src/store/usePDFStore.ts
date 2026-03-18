import { create } from 'zustand';

interface PDFState {
  files: File[];
  currentFile: File | null;
  pages: any[];
  isProcessing: boolean;
  setFiles: (files: File[]) => void;
  setCurrentFile: (file: File | null) => void;
  setPages: (pages: any[]) => void;
  setIsProcessing: (status: boolean) => void;
  reset: () => void;
}

export const usePDFStore = create<PDFState>((set) => ({
  files: [],
  currentFile: null,
  pages: [],
  isProcessing: false,
  setFiles: (files) => set({ files }),
  setCurrentFile: (currentFile) => set({ currentFile }),
  setPages: (pages) => set({ pages }),
  setIsProcessing: (isProcessing) => set({ isProcessing }),
  reset: () => set({ files: [], currentFile: null, pages: [], isProcessing: false }),
}));
