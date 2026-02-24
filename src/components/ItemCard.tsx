"use client";

import Link from 'next/link';
import { formatDistanceToNow } from 'date-fns';
import { CheckCircle, Clock, FileText, AlertTriangle, RefreshCw, DollarSign } from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';

interface Item {
  id: string;
  title?: string;
  status: string;
  thumbnailPath?: string;
  createdAt: string;
  statusUpdatedAt?: string;
  valuation?: string;
  ai_category?: string;
  liquidity_score?: number;
  target_buy_price?: string;
}

const CategoryBadge = ({ category }: { category?: string }) => {
  if (!category) return null;
  const label = category.replace(/_/g, ' ');
  return (
    <span className="px-2 py-0.5 rounded-md bg-blue-500/10 text-blue-400 border border-blue-500/20 text-[8px] font-black uppercase tracking-widest backdrop-blur-md">
      {label}
    </span>
  );
};

const LiquidityIndicator = ({ score }: { score?: number }) => {
  if (!score) return null;
  return (
    <div className="flex items-center gap-1 mt-1">
      <div className="flex gap-0.5">
        {[...Array(10)].map((_, i) => (
          <div 
            key={i} 
            className={cn(
              "w-1 h-2 rounded-full",
              i < score ? "bg-cyan-500" : "bg-slate-800"
            )} 
          />
        ))}
      </div>
      <span className="text-[7px] font-black text-slate-500 ml-1">{score}/10</span>
    </div>
  );
};

const StatusBadge = ({ status }: { status: string }) => {
  switch (status) {
    case 'complete':
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-black tracking-tighter uppercase bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 backdrop-blur-md">
          <CheckCircle size={8} strokeWidth={3} /> Ready
        </span>
      );
    case 'error':
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-black tracking-tighter uppercase bg-red-500/10 text-red-400 border border-red-500/20">
          <AlertTriangle size={8} strokeWidth={3} /> Err
        </span>
      );
    default:
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-black tracking-tighter uppercase bg-blue-500/10 text-blue-400 border border-blue-500/20 animate-pulse">
          <Clock size={8} strokeWidth={3} /> Sync
        </span>
      );
  }
};

const statusToProgress = (status: string) => {
  switch (status) {
    case 'queued':
      return { percent: 0 };
    case 'processing_ocr':
      return { percent: 20 };
    case 'ocr_complete':
      return { percent: 35 };
    case 'processing_resize':
      return { percent: 50 };
    case 'resize_complete':
      return { percent: 65 };
    case 'processing_ai':
      return { percent: 85 };
    case 'complete':
      return { percent: 100 };
    case 'error':
      return { percent: 100 };
    default:
      return { percent: 0 };
  }
};

export function ItemCard({ item }: { item: Item }) {
  const progress = statusToProgress(item.status);
  const lastUpdateIso = item.statusUpdatedAt || item.createdAt;
  const lastUpdateMs = new Date(lastUpdateIso).getTime();
  const isProcessing = !['complete', 'error'].includes(item.status);
  const STALL_THRESHOLD_MS = 5 * 60 * 1000;
  const isStalled = isProcessing && Date.now() - lastUpdateMs > STALL_THRESHOLD_MS;
  return (
    <Link href={`/items/${item.id}`} className="block group">
      <motion.div 
        whileHover={{ y: -2 }}
        whileTap={{ scale: 0.98 }}
        className="relative border rounded-[1.2rem] overflow-hidden transition-luxury glass border-slate-800/40 hover:border-blue-500/30 shadow-xl h-full flex flex-col"
      >
        <div className="aspect-[1/1] bg-slate-950 relative flex items-center justify-center overflow-hidden border-b border-slate-800/50">
             {item.thumbnailPath ? (
                <img 
                    src={`/api/items/${item.id}/thumbnail`} 
                    alt={item.title || "Document"} 
                    className="object-cover w-full h-full group-hover:scale-110 transition-luxury duration-700 opacity-90 group-hover:opacity-100"
                    loading="lazy"
                />
             ) : (
                <FileText className="text-slate-800 w-6 h-6" />
             )}
             
             <div className="absolute top-1.5 right-1.5 z-10 scale-90 origin-top-right">
                <StatusBadge status={item.status} />
             </div>

             {item.valuation && (
               <div className="absolute bottom-1.5 left-1.5 z-10 flex flex-col gap-1">
                  <div className="px-2 py-0.5 rounded-md bg-black/80 backdrop-blur-xl border border-white/5 text-[9px] font-black text-emerald-400 flex items-center gap-1 shadow-2xl tracking-tighter">
                    <DollarSign size={8} strokeWidth={3} />
                    {item.valuation}
                  </div>
                  {item.target_buy_price && (
                    <div className="px-2 py-0.5 rounded-md bg-emerald-950/80 backdrop-blur-xl border border-emerald-500/20 text-[7px] font-black text-white flex items-center gap-1 shadow-2xl tracking-tighter uppercase">
                      Buy {item.target_buy_price}
                    </div>
                  )}
               </div>
             )}
        </div>
        
        <div className="p-3 flex-grow flex flex-col justify-end bg-slate-950/40">
            <div className="flex items-center justify-between gap-2 mb-1.5">
               <CategoryBadge category={item.ai_category} />
               <LiquidityIndicator score={item.liquidity_score} />
            </div>
            <h3 className="text-[11px] font-black truncate text-slate-200 mb-0.5 group-hover:text-blue-400 transition-colors tracking-tight" title={item.title}>
                {item.title || "..."}
            </h3>
            <div className="flex items-center justify-between text-[8px] font-bold text-slate-600 uppercase tracking-tighter font-mono">
                {formatDistanceToNow(new Date(item.createdAt), { addSuffix: true })}
                <div className="w-1 h-1 rounded-full bg-slate-800" />
            </div>
            <div className={cn(
              "text-[8px] font-bold uppercase tracking-tighter font-mono mt-1",
              isStalled ? "text-red-400" : "text-slate-600"
            )}>
              {isStalled
                ? `No update ${formatDistanceToNow(new Date(lastUpdateIso), { addSuffix: true })}`
                : `Updated ${formatDistanceToNow(new Date(lastUpdateIso), { addSuffix: true })}`}
            </div>
        </div>

        <div className="h-1 w-full bg-slate-950">
          <div
            className={cn(
              "h-full transition-all duration-500",
              item.status === 'error' ? "bg-red-500" :
              item.status === 'complete' ? "bg-emerald-500" :
              "bg-blue-500"
            )}
            style={{ width: `${progress.percent}%` }}
          />
        </div>
      </motion.div>
    </Link>
  );
}
