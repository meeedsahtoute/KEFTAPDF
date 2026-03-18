import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  FileText, 
  Layers, 
  Scissors, 
  RotateCw, 
  Trash2, 
  Download, 
  Plus, 
  ArrowLeft,
  Settings,
  Type,
  Lock,
  History,
  Moon,
  Sun,
  PenTool
} from 'lucide-react';
import { Scene3D } from './components/Scene3D';
import { FileUploader } from './components/FileUploader';
import { PageCard } from './components/PageCard';
import { PDFCreator } from './components/PDFCreator';
import { PDFService, PDFPageInfo } from './services/pdfService';
import { useToast } from './components/Toast';
import { Reorder } from 'motion/react';
import confetti from 'canvas-confetti';

export default function App() {
  const API_KEY = import.meta.env.VITE_API_KEY
  const [view, setView] = useState<'home' | 'workspace' | 'creator'>('home');
  const [isDark, setIsDark] = useState(true);
  const { addToast } = useToast();
  const [files, setFiles] = useState<File[]>([]);
  const [pages, setPages] = useState<PDFPageInfo[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [watermark, setWatermark] = useState('');
  const [password, setPassword] = useState('');

  const toggleTheme = () => {
    setIsDark(!isDark);
    document.documentElement.classList.toggle('dark');
  };

  const handleFilesSelected = async (selectedFiles: File[]) => {
    setFiles(selectedFiles);
    setIsProcessing(true);
    
    try {
      if (selectedFiles.length === 1 && selectedFiles[0].type === 'application/pdf') {
        const pageInfos = await PDFService.getPagePreviews(selectedFiles[0]);
        setPages(pageInfos);
        setView('workspace');
      } else if (selectedFiles.every(f => f.type.startsWith('image/'))) {
        // Handle images -> PDF
        const pdfBytes = await PDFService.imagesToPDF(selectedFiles);
        const newFile = new File([pdfBytes as unknown as BlobPart], "merged-images.pdf", { type: 'application/pdf' });
        setFiles([newFile]);
        const pageInfos = await PDFService.getPagePreviews(newFile);
        setPages(pageInfos);
        setView('workspace');
        addToast("Images converted to PDF successfully!", 'success');
      } else {
        // Multiple PDFs for merging
        const pdfBytes = await PDFService.mergePDFs(selectedFiles);
        const newFile = new File([pdfBytes as unknown as BlobPart], "merged.pdf", { type: 'application/pdf' });
        setFiles([newFile]);
        const pageInfos = await PDFService.getPagePreviews(newFile);
        setPages(pageInfos);
        setView('workspace');
        addToast("PDFs merged successfully!", 'success');
      }
    } catch (error) {
      console.error("Error loading PDF:", error);
      addToast("Failed to process files. Please try again.", 'error');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleRotate = (id: string) => {
    setPages(prev => prev.map(p => 
      p.id === id ? { ...p, rotation: (p.rotation + 90) % 360 } : p
    ));
  };

  const handleDelete = (id: string) => {
    setPages(prev => prev.filter(p => p.id !== id));
  };

  const handleExport = async () => {
    if (!files[0]) return;
    setIsProcessing(true);
    
    try {
      const rotationMap: Record<number, number> = {};
      pages.forEach(p => {
        if (p.rotation !== 0) rotationMap[p.pageIndex] = p.rotation;
      });

      const result = await PDFService.modifyPDF(files[0], {
        reorder: pages.map(p => p.pageIndex),
        rotate: rotationMap,
        watermark: watermark || undefined,
      });

      const blob = new Blob([result as any], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `lumina-${files[0].name}`;
      a.click();
      
      confetti({
        particleCount: 150,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#4f46e5', '#10b981', '#f59e0b']
      });
      addToast("Export complete!", 'success');
    } catch (error) {
      console.error("Export failed:", error);
      addToast("Export failed. Please check your data.", 'error');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="min-h-screen text-[var(--text-color)] font-sans selection:bg-indigo-500/30 overflow-x-hidden relative">
      <Scene3D />
      
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 px-6 py-4 flex items-center justify-between backdrop-blur-md border-b border-white/5">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 bg-indigo-500 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/20">
            <FileText className="text-white" size={24} />
          </div>
          <span className="text-xl font-bold tracking-tight text-white">Kefta<span className="text-indigo-400">PDF</span></span>
        </div>
        
        <div className="hidden md:flex items-center gap-8 text-sm font-medium text-[var(--text-color)] opacity-70">
          <a href="#" className="hover:opacity-100 transition-opacity">Tools</a>
          <a href="#" className="hover:opacity-100 transition-opacity">Pricing</a>
          <a href="#" className="hover:opacity-100 transition-opacity">Security</a>
        </div>

        <div className="flex items-center gap-4">
          <button 
            onClick={toggleTheme}
            className="p-2 rounded-full glass-card hover:scale-105 transition-all text-[var(--text-color)] shadow-sm"
          >
            {isDark ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          <button className="px-5 py-2 glass-card rounded-full text-sm font-medium transition-all hover:bg-[var(--accent)] hover:text-white">
            Sign In
          </button>
        </div>
      </nav>

      <main className="pt-32 pb-20 px-6 max-w-7xl mx-auto relative z-10">
        <AnimatePresence mode="wait">
          {view === 'home' ? (
            <motion.div
              key="home"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="flex flex-col items-center text-center"
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.2 }}
                className="mb-6 px-4 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-bold uppercase tracking-widest"
              >
                The Future of PDF Management
              </motion.div>
              
              <h1 className="text-6xl md:text-8xl font-black text-white mb-8 tracking-tighter leading-[0.9]">
                CRAFT YOUR <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-emerald-400 to-amber-400">PERFECT PDF</span>
              </h1>
              
              <p className="text-xl text-slate-400 max-w-2xl mb-12 leading-relaxed">
                Experience the most fluid, animation-driven PDF suite ever built. 
                Merge, split, compress, and reorder with cinematic precision.
              </p>

              <FileUploader onFilesSelected={handleFilesSelected} className="w-full max-w-2xl" />

              <div className="mt-20 grid grid-cols-2 md:grid-cols-5 gap-6 w-full">
                {[
                  { icon: PenTool, label: 'Create', desc: 'New from scratch', action: () => setView('creator') },
                  { icon: Layers, label: 'Merge', desc: 'Combine multiple files', action: () => document.querySelector('input')?.click() },
                  { icon: Scissors, label: 'Split', desc: 'Extract specific pages', action: () => document.querySelector('input')?.click() },
                  { icon: RotateCw, label: 'Rotate', desc: 'Fix orientation', action: () => document.querySelector('input')?.click() },
                  { icon: Download, label: 'Compress', desc: 'Reduce file size', action: () => document.querySelector('input')?.click() },
                ].map((tool, i) => (
                  <motion.div
                    key={tool.label}
                    onClick={tool.action}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 + i * 0.1 }}
                    className="p-6 rounded-3xl glass-panel glass-card hover:border-[var(--accent)] hover:scale-105 transition-all group cursor-pointer animate-float"
                    style={{ animationDelay: `${i * 0.2}s` }}
                  >
                    <tool.icon className="text-[var(--accent)] mb-4 group-hover:scale-110 transition-transform" size={32} />
                    <h4 className="font-semibold mb-1 text-[var(--text-color)]">{tool.label}</h4>
                    <p className="text-xs opacity-60 text-[var(--text-color)]">{tool.desc}</p>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          ) : view === 'creator' ? (
            <PDFCreator onBack={() => setView('home')} />
          ) : (
            <motion.div
              key="workspace"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="grid grid-cols-1 lg:grid-cols-4 gap-8 h-[calc(100vh-12rem)]"
            >
              {/* Sidebar Controls */}
              <div className="lg:col-span-1 flex flex-col gap-6 overflow-y-auto pr-2 custom-scrollbar">
                <button 
                  onClick={() => setView('home')}
                  className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors mb-4"
                >
                  <ArrowLeft size={16} />
                  Back to Home
                </button>

                <div className="p-6 rounded-3xl bg-white/5 border border-white/5 space-y-6">
                  <h3 className="text-lg font-bold text-white flex items-center gap-2">
                    <Settings size={20} className="text-indigo-400" />
                    Workspace Tools
                  </h3>

                  <div className="space-y-4">
                    <div>
                      <label className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2 block">Watermark Text</label>
                      <div className="relative">
                        <Type className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
                        <input 
                          type="text" 
                          value={watermark}
                          onChange={(e) => setWatermark(e.target.value)}
                          placeholder="e.g. CONFIDENTIAL"
                          className="w-full bg-slate-900 border border-slate-700 rounded-xl py-2 pl-10 pr-4 text-sm focus:border-indigo-500 outline-none transition-colors"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2 block">Password Protect</label>
                      <div className="relative">
                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
                        <input 
                          type="password" 
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="••••••••"
                          className="w-full bg-slate-900 border border-slate-700 rounded-xl py-2 pl-10 pr-4 text-sm focus:border-indigo-500 outline-none transition-colors"
                        />
                      </div>
                    </div>

                    <div className="pt-4 border-t border-white/5">
                      <div className="flex items-center justify-between text-xs text-slate-400 mb-4">
                        <span>History</span>
                        <History size={14} />
                      </div>
                      <div className="space-y-2 opacity-50 pointer-events-none">
                        <div className="p-2 rounded-lg bg-white/5 text-[10px]">Rotated Page 1</div>
                        <div className="p-2 rounded-lg bg-white/5 text-[10px]">Reordered Pages</div>
                      </div>
                    </div>
                  </div>
                </div>

                <button
                  onClick={handleExport}
                  disabled={isProcessing}
                  className="w-full py-4 bg-indigo-500 hover:bg-indigo-600 disabled:bg-indigo-500/50 text-white rounded-2xl font-bold flex items-center justify-center gap-2 shadow-xl shadow-indigo-500/20 transition-all active:scale-95"
                >
                  {isProcessing ? (
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                      className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full"
                    />
                  ) : (
                    <>
                      <Download size={20} />
                      Export & Download
                    </>
                  )}
                </button>
              </div>

              {/* Main Workspace */}
              <div className="lg:col-span-3 bg-white/5 rounded-[2.5rem] border border-white/5 p-8 overflow-y-auto custom-scrollbar relative">
                <div className="flex items-center justify-between mb-8">
                  <div>
                    <h2 className="text-2xl font-black text-white">Document Editor</h2>
                    <p className="text-slate-400 text-sm">{pages.length} Pages • {files[0]?.name}</p>
                  </div>
                  
                  <div className="flex items-center gap-4">
                    <button className="p-3 bg-white/5 hover:bg-white/10 rounded-xl text-slate-400 hover:text-white transition-all">
                      <Plus size={20} />
                    </button>
                  </div>
                </div>

                <Reorder.Group 
                  axis="y" 
                  values={pages} 
                  onReorder={setPages}
                  className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-6"
                >
                  {pages.map((page) => (
                    <PageCard 
                      key={page.id} 
                      page={page} 
                      onRotate={handleRotate} 
                      onDelete={handleDelete} 
                    />
                  ))}
                </Reorder.Group>

                {pages.length === 0 && !isProcessing && (
                  <div className="h-64 flex flex-col items-center justify-center text-slate-500">
                    <FileText size={48} className="mb-4 opacity-20" />
                    <p>No pages in this document</p>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="py-10 border-t border-white/5 text-center text-slate-600 text-xs">
        <p>© 2026 Kefta PDF. All files are processed locally and deleted automatically.</p>
      </footer>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.1);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(255, 255, 255, 0.2);
        }
      `}</style>
    </div>
  );
}
