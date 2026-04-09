import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import ReactMarkdown from 'react-markdown';
import { BookOpen, ChevronLeft, ChevronRight, Loader2, Menu, X, Sparkles } from 'lucide-react';
import { generateOutline, generatePageContent } from './services/geminiService';
import { EbookOutline } from './types';
import { cn } from './lib/utils';

export default function App() {
  const [showCover, setShowCover] = useState(true);
  const [outline, setOutline] = useState<EbookOutline | null>(null);
  const [currentPageIndex, setCurrentPageIndex] = useState(0);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isGeneratingPage, setIsGeneratingPage] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    async function init() {
      try {
        const data = await generateOutline();
        setOutline(data);
      } catch (error) {
        console.error("Failed to generate outline:", error);
      } finally {
        setIsLoading(false);
      }
    }
    init();
  }, []);

  const currentPage = outline?.pages[currentPageIndex];

  useEffect(() => {
    if (!showCover && currentPage && !currentPage.content && !isGeneratingPage) {
      loadPageContent(currentPageIndex);
    }
    if (contentRef.current) {
      contentRef.current.scrollTop = 0;
    }
  }, [currentPageIndex, outline, showCover]);

  async function loadPageContent(index: number) {
    if (!outline) return;
    
    const page = outline.pages[index];
    if (page.content || page.status === 'generating') return;

    setIsGeneratingPage(true);
    
    const newPages = [...outline.pages];
    newPages[index] = { ...page, status: 'generating' };
    setOutline({ ...outline, pages: newPages });

    try {
      const content = await generatePageContent(page.title, "FAZENDO DINHEIRO CUSTE O QUE CUSTAR");
      
      const updatedPages = [...newPages];
      updatedPages[index] = { ...page, content, status: 'completed' };
      setOutline({ ...outline, pages: updatedPages });
    } catch (error) {
      console.error("Failed to generate page content:", error);
      const updatedPages = [...newPages];
      updatedPages[index] = { ...page, status: 'pending' };
      setOutline({ ...outline, pages: updatedPages });
    } finally {
      setIsGeneratingPage(false);
    }
  }

  const handleNext = () => {
    if (outline && currentPageIndex < outline.pages.length - 1) {
      setCurrentPageIndex(prev => prev + 1);
    }
  };

  const handlePrev = () => {
    if (currentPageIndex > 0) {
      setCurrentPageIndex(prev => prev - 1);
    }
  };

  if (isLoading) {
    return (
      <div className="fixed inset-0 flex flex-col items-center justify-center bg-[#fdfcfb] text-[#1a1a1a]">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center space-y-6"
        >
          <div className="relative w-24 h-24 mx-auto">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
              className="absolute inset-0 border-t-2 border-[#c2410c] rounded-full"
            />
            <BookOpen className="absolute inset-0 m-auto w-10 h-10 text-[#c2410c]" />
          </div>
          <div className="space-y-2">
            <h1 className="text-3xl font-serif italic">Preparando seu Guia...</h1>
            <p className="text-[#1a1a1a]/60 font-sans tracking-wide uppercase text-xs">Gerando estrutura de 50 páginas com IA</p>
          </div>
        </motion.div>
      </div>
    );
  }

  if (showCover) {
    return (
      <div className="fixed inset-0 bg-[#050505] text-white overflow-hidden flex flex-col justify-center items-center p-6">
        <div className="absolute inset-0 opacity-40">
          <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-transparent to-[#050505] z-10" />
          <img 
            src="https://images.unsplash.com/photo-1518458028785-8fbcd101ebb9?q=80&w=2000&auto=format&fit=crop" 
            alt="Money Background" 
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
        </div>

        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="relative z-20 text-center space-y-12 max-w-5xl"
        >
          <div className="space-y-2">
            <motion.span 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-xs font-mono uppercase tracking-[0.5em] text-[#c2410c] font-bold"
            >
              O Guia Definitivo da Independência
            </motion.span>
            <div className="overflow-hidden">
              <motion.h1 
                initial={{ y: "100%" }}
                animate={{ y: 0 }}
                transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                className="text-[10vw] leading-[0.85] font-serif font-black uppercase tracking-tighter italic"
              >
                FAZENDO <br />
                <span className="text-[#c2410c]">DINHEIRO</span> <br />
                CUSTE O QUE CUSTAR
              </motion.h1>
            </div>
          </div>

          <motion.button
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1 }}
            onClick={() => setShowCover(false)}
            className="group relative px-12 py-5 bg-white text-black font-bold uppercase tracking-widest text-sm hover:bg-[#c2410c] hover:text-white transition-all duration-500"
          >
            Começar Leitura
            <div className="absolute -inset-1 border border-white/20 group-hover:border-[#c2410c]/50 transition-all" />
          </motion.button>
        </motion.div>

        <div className="absolute bottom-12 left-12 right-12 flex justify-between items-end z-20">
          <div className="space-y-1">
            <p className="text-[10px] font-mono uppercase tracking-widest text-white/40">Autor</p>
            <p className="text-2xl font-serif font-bold italic tracking-tighter">FG</p>
          </div>
          <div className="text-right space-y-1">
            <p className="text-[10px] font-mono uppercase tracking-widest text-white/40">Status</p>
            <p className="text-sm font-mono text-[#c2410c]">ACESSO LIBERADO</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-[#fdfcfb] text-[#1a1a1a] overflow-hidden font-sans">
      {/* Sidebar */}
      <AnimatePresence>
        {(isSidebarOpen || (typeof window !== 'undefined' && window.innerWidth >= 1024)) && (
          <motion.aside
            initial={{ x: -300 }}
            animate={{ x: 0 }}
            exit={{ x: -300 }}
            className={cn(
              "fixed inset-y-0 left-0 z-50 w-80 bg-white border-r border-[#1a1a1a]/10 flex flex-col shadow-2xl lg:shadow-none lg:static lg:z-0",
              !isSidebarOpen && "hidden lg:flex"
            )}
          >
            <div className="p-6 border-b border-[#1a1a1a]/5 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <BookOpen className="w-5 h-5 text-[#c2410c]" />
                <span className="font-serif font-bold text-lg tracking-tight">Sumário</span>
              </div>
              <button onClick={() => setIsSidebarOpen(false)} className="lg:hidden p-2 hover:bg-[#1a1a1a]/5 rounded-full">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-4 space-y-1 custom-scrollbar">
              {outline?.pages.map((page, idx) => (
                <button
                  key={page.id}
                  onClick={() => {
                    setCurrentPageIndex(idx);
                    if (window.innerWidth < 1024) setIsSidebarOpen(false);
                  }}
                  className={cn(
                    "w-full text-left px-4 py-3 rounded-lg transition-all flex items-start gap-3 group",
                    currentPageIndex === idx 
                      ? "bg-[#c2410c]/5 text-[#c2410c] border border-[#c2410c]/20" 
                      : "hover:bg-[#1a1a1a]/5 text-[#1a1a1a]/70"
                  )}
                >
                  <span className={cn(
                    "text-[10px] font-mono mt-1 w-5 opacity-50",
                    currentPageIndex === idx && "opacity-100"
                  )}>
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span className="text-sm font-medium leading-tight">{page.title}</span>
                  {page.status === 'completed' && (
                    <div className="ml-auto w-1.5 h-1.5 rounded-full bg-[#c2410c]/40" />
                  )}
                </button>
              ))}
            </div>

            <div className="p-6 border-t border-[#1a1a1a]/5 bg-[#fdfcfb]/50">
              <div className="flex items-center gap-2 text-[10px] font-mono uppercase tracking-widest text-[#1a1a1a]/40">
                <Sparkles className="w-3 h-3" />
                <span>Powered by Gemini 3</span>
              </div>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <main className="flex-1 flex flex-col relative min-w-0">
        {/* Header */}
        <header className="h-16 border-b border-[#1a1a1a]/5 flex items-center justify-between px-6 bg-[#fdfcfb]/80 backdrop-blur-md sticky top-0 z-40">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsSidebarOpen(true)}
              className="lg:hidden p-2 hover:bg-[#1a1a1a]/5 rounded-full"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="hidden sm:block">
              <h2 className="text-xs font-mono uppercase tracking-[0.2em] text-[#1a1a1a]/40 truncate max-w-[200px] lg:max-w-md">
                {outline?.title}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1 bg-[#1a1a1a]/5 p-1 rounded-full">
              <button 
                onClick={handlePrev}
                disabled={currentPageIndex === 0}
                className="p-1.5 hover:bg-white rounded-full disabled:opacity-30 transition-all shadow-sm"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="text-[10px] font-mono px-2 min-w-[60px] text-center">
                {currentPageIndex + 1} / 50
              </span>
              <button 
                onClick={handleNext}
                disabled={!outline || currentPageIndex === outline.pages.length - 1}
                className="p-1.5 hover:bg-white rounded-full disabled:opacity-30 transition-all shadow-sm"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </header>

        {/* Ebook Page */}
        <div 
          ref={contentRef}
          className="flex-1 overflow-y-auto p-6 md:p-12 lg:p-20 flex justify-center custom-scrollbar"
        >
          <div className="max-w-2xl w-full">
            <AnimatePresence mode="wait">
              <motion.article
                key={currentPageIndex}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3 }}
                className="space-y-12"
              >
                <header className="space-y-4 text-center">
                  <span className="text-xs font-mono uppercase tracking-[0.3em] text-[#c2410c] font-bold">
                    Página {currentPageIndex + 1}
                  </span>
                  <h1 className="text-4xl md:text-5xl lg:text-6xl font-serif leading-tight">
                    {currentPage?.title}
                  </h1>
                  <div className="w-12 h-1 bg-[#c2410c]/20 mx-auto rounded-full" />
                </header>

                <div className="markdown-body min-h-[400px]">
                  {currentPage?.status === 'generating' ? (
                    <div className="flex flex-col items-center justify-center py-20 space-y-4 opacity-40">
                      <Loader2 className="w-8 h-8 animate-spin" />
                      <p className="text-sm font-mono uppercase tracking-widest">Escrevendo conteúdo...</p>
                    </div>
                  ) : currentPage?.content ? (
                    <ReactMarkdown>{currentPage.content}</ReactMarkdown>
                  ) : (
                    <div className="flex flex-col items-center justify-center py-20 space-y-4 opacity-40">
                      <p className="text-sm font-mono uppercase tracking-widest">Aguardando geração...</p>
                    </div>
                  )}
                </div>

                {/* Footer of the page */}
                <footer className="pt-20 border-t border-[#1a1a1a]/5 flex flex-col sm:flex-row items-center justify-between gap-6">
                  <div className="text-[10px] font-mono text-[#1a1a1a]/30 uppercase tracking-widest">
                    © 2026 Guia da Renda Variável
                  </div>
                  <div className="flex gap-4">
                    {currentPageIndex > 0 && (
                      <button 
                        onClick={handlePrev}
                        className="text-xs font-medium hover:text-[#c2410c] transition-colors flex items-center gap-2"
                      >
                        <ChevronLeft className="w-3 h-3" /> Anterior
                      </button>
                    )}
                    {outline && currentPageIndex < outline.pages.length - 1 && (
                      <button 
                        onClick={handleNext}
                        className="text-xs font-medium hover:text-[#c2410c] transition-colors flex items-center gap-2"
                      >
                        Próximo <ChevronRight className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                </footer>
              </motion.article>
            </AnimatePresence>
          </div>
        </div>
      </main>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(0, 0, 0, 0.05);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(0, 0, 0, 0.1);
        }
      `}</style>
    </div>
  );
}
