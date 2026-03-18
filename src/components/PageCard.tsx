import React from 'react';
import { motion, Reorder } from 'motion/react';
import { RotateCw, Trash2, GripVertical } from 'lucide-react';

interface PageCardProps {
  page: any;
  onRotate: (id: string) => void;
  onDelete: (id: string) => void;
}

export const PageCard: React.FC<PageCardProps> = ({ page, onRotate, onDelete }) => {
  return (
    <Reorder.Item
      value={page}
      id={page.id}
      className="relative group bg-slate-800 rounded-xl overflow-hidden border border-slate-700 hover:border-indigo-500/50 transition-colors"
    >
      <div className="aspect-[3/4] relative overflow-hidden bg-white">
        <motion.img
          animate={{ rotate: page.rotation }}
          src={page.thumbnail}
          alt={`Page ${page.pageIndex + 1}`}
          className="w-full h-full object-contain"
        />
        
        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
          <button
            onClick={() => onRotate(page.id)}
            className="p-2 bg-white/10 hover:bg-white/20 rounded-full text-white backdrop-blur-md transition-all"
          >
            <RotateCw size={18} />
          </button>
          <button
            onClick={() => onDelete(page.id)}
            className="p-2 bg-red-500/20 hover:bg-red-500/40 rounded-full text-red-400 backdrop-blur-md transition-all"
          >
            <Trash2 size={18} />
          </button>
        </div>
      </div>
      
      <div className="p-3 flex items-center justify-between bg-slate-900/50">
        <span className="text-xs font-medium text-slate-400">Page {page.pageIndex + 1}</span>
        <GripVertical size={14} className="text-slate-600 cursor-grab active:cursor-grabbing" />
      </div>
    </Reorder.Item>
  );
};
