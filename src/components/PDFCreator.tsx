import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useToast } from './Toast';
import { PDFService } from '../services/pdfService';
import { ArrowLeft, Image as ImageIcon, FileText, Download, Trash2, Plus } from 'lucide-react';
import { useDropzone } from 'react-dropzone';
import confetti from 'canvas-confetti';

interface PDFCreatorProps {
  onBack: () => void;
}

type BlockType = 'text' | 'image';

interface Block {
  id: string;
  type: BlockType;
  content: string | File;
  previewUrl?: string;
}

export const PDFCreator: React.FC<PDFCreatorProps> = ({ onBack }) => {
  const [blocks, setBlocks] = useState<Block[]>([{ id: '1', type: 'text', content: '' }]);
  const [isGenerating, setIsGenerating] = useState(false);
  const { addToast } = useToast();

  const addTextBlock = () => {
    setBlocks([...blocks, { id: Math.random().toString(), type: 'text', content: '' }]);
  };

  const onDrop = (acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      const newBlocks = acceptedFiles.map(file => ({
        id: Math.random().toString(),
        type: 'image' as BlockType,
        content: file,
        previewUrl: URL.createObjectURL(file)
      }));
      setBlocks([...blocks, ...newBlocks]);
    }
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': ['.png', '.jpg', '.jpeg'] }
  });

  const updateTextBlock = (id: string, text: string) => {
    setBlocks(blocks.map(b => b.id === id ? { ...b, content: text } : b));
  };

  const removeBlock = (id: string) => {
    setBlocks(blocks.filter(b => b.id !== id));
  };

  const handleGenerate = async () => {
    setIsGenerating(true);
    try {
      const pdfBytes = await PDFService.createDocument(blocks);
      const blob = new Blob([pdfBytes as any], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `created-document-${Date.now()}.pdf`;
      a.click();
      
      confetti({
        particleCount: 150,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#4f46e5', '#10b981', '#f59e0b']
      });
      addToast("Successfully generated and downloaded PDF!", 'success');
    } catch (error) {
      console.error(error);
      addToast("Failed to generate PDF.", 'error');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      className="p-8 max-w-4xl mx-auto min-h-[80vh] flex flex-col gap-8"
    >
      <div className="flex items-center justify-between">
        <button 
          onClick={onBack}
          className="flex items-center gap-2 opacity-70 hover:opacity-100 transition-opacity text-[var(--text-color)]"
        >
          <ArrowLeft size={20} /> Back to Dashboard
        </button>
        <button 
          onClick={handleGenerate}
          disabled={isGenerating}
          className="px-6 py-3 bg-[var(--accent)] text-white font-bold rounded-2xl shadow-xl shadow-[var(--accent)]/20 hover:scale-105 transition-all flex items-center gap-2 active:scale-95 disabled:opacity-50 disabled:hover:scale-100"
        >
          {isGenerating ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Download size={20} />}
          Generate PDF
        </button>
      </div>

      <div className="flex-1 glass-card p-8 rounded-[2rem] shadow-2xl space-y-6">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-black bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 to-purple-400">
            Document Creator
          </h2>
          <p className="opacity-60 text-sm mt-2">Add text and images to build your perfect PDF</p>
        </div>

        <AnimatePresence>
          {blocks.map((block) => (
            <motion.div 
              key={block.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative group"
            >
              <button 
                onClick={() => removeBlock(block.id)}
                className="absolute -right-12 top-1/2 -translate-y-1/2 p-2 text-rose-500 opacity-0 group-hover:opacity-100 hover:bg-rose-500/10 rounded-xl transition-all"
              >
                <Trash2 size={20} />
              </button>

              {block.type === 'text' ? (
                <div className="relative">
                  <FileText className="absolute left-4 top-4 opacity-30" size={20} />
                  <textarea
                    value={block.content as string}
                    onChange={(e) => updateTextBlock(block.id, e.target.value)}
                    placeholder="Type your document content here..."
                    className="w-full min-h-[120px] bg-[var(--bg-color)] border border-[var(--card-border)] rounded-2xl p-4 pl-12 text-[var(--text-color)] focus:border-[var(--accent)] focus:ring-1 focus:ring-[var(--accent)] outline-none transition-all resize-y"
                  />
                </div>
              ) : (
                <div className="relative rounded-2xl overflow-hidden border border-[var(--card-border)] bg-[var(--bg-color)] p-2">
                  <img src={block.previewUrl} alt="uploaded" className="max-w-full rounded-xl max-h-[300px] object-contain mx-auto" />
                </div>
              )}
            </motion.div>
          ))}
        </AnimatePresence>

        <div className="flex gap-4 pt-4 border-t border-[var(--card-border)]">
          <button 
            onClick={addTextBlock}
            className="flex-1 py-4 glass-panel rounded-2xl border border-[var(--card-border)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-all flex flex-col items-center gap-2 group"
          >
            <div className="p-3 bg-[var(--accent)]/10 rounded-xl group-hover:scale-110 transition-transform">
              <Plus size={24} className="text-[var(--accent)]" />
            </div>
            <span className="font-semibold text-sm">Add Text</span>
          </button>

          <div
            {...getRootProps()} 
            className={`flex-1 py-4 glass-panel rounded-2xl border transition-all flex flex-col items-center gap-2 cursor-pointer group ${isDragActive ? 'border-[var(--accent)] bg-[var(--accent)]/5 scale-[1.02]' : 'border-[var(--card-border)] hover:border-[var(--accent)] hover:text-[var(--accent)]'}`}
          >
            <input {...getInputProps()} />
            <div className="p-3 bg-[var(--accent)]/10 text-[var(--accent)] rounded-xl group-hover:scale-110 transition-transform">
              <ImageIcon size={24} />
            </div>
            <span className="font-semibold text-sm">{isDragActive ? 'Drop Image' : 'Add Image'}</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
};
