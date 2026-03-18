import React, { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { motion, AnimatePresence } from 'motion/react';
import { Upload, FileText, X } from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface FileUploaderProps {
  onFilesSelected: (files: File[]) => void;
  className?: string;
}

export const FileUploader: React.FC<FileUploaderProps> = ({ onFilesSelected, className }) => {
  const onDrop = useCallback((acceptedFiles: File[]) => {
    onFilesSelected(acceptedFiles);
  }, [onFilesSelected]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'image/*': ['.png', '.jpg', '.jpeg']
    }
  });

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        "relative group cursor-pointer",
        className
      )}
    >
      <div
        {...getRootProps()}
        className={cn(
          "border-2 border-dashed rounded-3xl p-12 transition-all duration-500 flex flex-col items-center justify-center gap-4",
          isDragActive 
            ? "border-indigo-500 bg-indigo-500/10 scale-[1.02]" 
            : "border-slate-700 bg-slate-900/50 hover:border-indigo-400 hover:bg-slate-800/50"
        )}
      >
        <input {...getInputProps()} />
        
        <motion.div
          animate={{
            y: isDragActive ? -10 : 0,
            scale: isDragActive ? 1.1 : 1
          }}
          className="w-20 h-20 rounded-2xl bg-indigo-500/20 flex items-center justify-center text-indigo-400 group-hover:text-indigo-300 transition-colors"
        >
          <Upload size={40} />
        </motion.div>

        <div className="text-center">
          <h3 className="text-xl font-semibold text-white mb-2">
            {isDragActive ? "Drop them here!" : "Upload your files"}
          </h3>
          <p className="text-slate-400 max-w-xs">
            Drag and drop PDFs or images, or click to browse.
            <span className="block mt-1 text-xs opacity-60">Max 50MB per file</span>
          </p>
        </div>

        <div className="absolute inset-0 rounded-3xl overflow-hidden pointer-events-none">
          <motion.div
            animate={{
              rotate: 360,
            }}
            transition={{
              duration: 20,
              repeat: Infinity,
              ease: "linear"
            }}
            className="absolute -top-1/2 -left-1/2 w-full h-full bg-gradient-to-br from-indigo-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"
          />
        </div>
      </div>
    </motion.div>
  );
};
