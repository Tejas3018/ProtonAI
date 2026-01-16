import { X, FileText, Image, Video, ExternalLink, Download, Maximize2 } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import type { Document } from '@/types';
import { cn } from '@/lib/utils';

interface DocumentPreviewModalProps {
  document: Document | null;
  isOpen: boolean;
  onClose: () => void;
}

function getDocIcon(type: Document['type']) {
  switch (type) {
    case 'pdf':
      return <FileText className="w-6 h-6" />;
    case 'image':
      return <Image className="w-6 h-6" />;
    case 'youtube':
      return <Video className="w-6 h-6" />;
    default:
      return <FileText className="w-6 h-6" />;
  }
}

function getDocTypeColor(type: Document['type']) {
  switch (type) {
    case 'pdf':
      return 'text-mode-documents bg-mode-documents/10';
    case 'image':
      return 'text-mode-uigenerator bg-mode-uigenerator/10';
    case 'youtube':
      return 'text-mode-youtube bg-mode-youtube/10';
    default:
      return 'text-muted-foreground bg-muted';
  }
}

function getDocTypeGradient(type: Document['type']) {
  switch (type) {
    case 'pdf':
      return 'from-mode-documents/20 via-mode-documents/10 to-transparent';
    case 'image':
      return 'from-mode-uigenerator/20 via-mode-uigenerator/10 to-transparent';
    case 'youtube':
      return 'from-mode-youtube/20 via-mode-youtube/10 to-transparent';
    default:
      return 'from-muted/20 via-muted/10 to-transparent';
  }
}

export function DocumentPreviewModal({ document, isOpen, onClose }: DocumentPreviewModalProps) {
  if (!document) return null;

  const handleDownload = () => {
    if (document.url) {
      const a = window.document.createElement('a');
      a.href = document.url;
      a.download = document.name;
      a.click();
    }
  };

  const handleOpenInNewTab = () => {
    if (document.url) {
      window.open(document.url, '_blank');
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-5xl w-full max-h-[92vh] p-0 overflow-hidden bg-card/98 backdrop-blur-3xl border-border/30 shadow-2xl rounded-3xl">
        {/* Gradient Background Effect */}
        <div className={cn(
          "absolute inset-0 bg-gradient-to-br opacity-50 pointer-events-none rounded-3xl",
          getDocTypeGradient(document.type)
        )} />
        
        <DialogHeader className="relative p-6 pb-4 border-b border-border/30 bg-gradient-to-r from-background/50 to-background/30 backdrop-blur-sm">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className={cn(
                'w-14 h-14 rounded-2xl flex items-center justify-center shadow-lg transition-transform hover:scale-105',
                getDocTypeColor(document.type)
              )}>
                {getDocIcon(document.type)}
              </div>
              <div>
                <DialogTitle className="text-xl font-bold text-foreground">
                  {document.name}
                </DialogTitle>
                <p className="text-sm text-muted-foreground capitalize mt-1 flex items-center gap-2">
                  <span className={cn(
                    "w-2 h-2 rounded-full",
                    document.type === 'pdf' && "bg-mode-documents",
                    document.type === 'image' && "bg-mode-uigenerator",
                    document.type === 'youtube' && "bg-mode-youtube",
                    document.type === 'text' && "bg-muted-foreground"
                  )} />
                  {document.type} Document
                </p>
              </div>
            </div>
            
            {/* Action Buttons */}
            <div className="flex items-center gap-2">
              {document.url && document.type !== 'youtube' && (
                <>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={handleOpenInNewTab}
                    className="rounded-xl hover:bg-primary/10 hover:text-primary transition-colors"
                    title="Open in new tab"
                  >
                    <Maximize2 className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={handleDownload}
                    className="rounded-xl hover:bg-primary/10 hover:text-primary transition-colors"
                    title="Download"
                  >
                    <Download className="w-4 h-4" />
                  </Button>
                </>
              )}
            </div>
          </div>
        </DialogHeader>
        
        <div className="relative p-6 overflow-y-auto max-h-[calc(92vh-120px)] scrollbar-thin">
          {/* YouTube Preview */}
          {document.type === 'youtube' && document.youtubeId ? (
            <div className="space-y-6">
              <div className="aspect-video w-full rounded-2xl overflow-hidden bg-black/10 dark:bg-white/5 shadow-xl ring-1 ring-border/20">
                <iframe
                  src={`https://www.youtube.com/embed/${document.youtubeId}?rel=0&modestbranding=1`}
                  title="YouTube video player"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="w-full h-full"
                />
              </div>
              <div className="flex items-center justify-center">
                <Button
                  variant="outline"
                  onClick={() => window.open(`https://www.youtube.com/watch?v=${document.youtubeId}`, '_blank')}
                  className="gap-2 rounded-xl hover:bg-mode-youtube/10 hover:text-mode-youtube hover:border-mode-youtube/30 transition-all"
                >
                  <ExternalLink className="w-4 h-4" />
                  Watch on YouTube
                </Button>
              </div>
            </div>
          ) : document.type === 'image' && document.url ? (
            /* Image Preview */
            <div className="space-y-4">
              <div className="relative rounded-2xl overflow-hidden bg-gradient-to-br from-muted/30 to-muted/10 shadow-xl ring-1 ring-border/20">
                <img
                  src={document.url}
                  alt={document.name}
                  className="w-full h-auto max-h-[60vh] object-contain mx-auto"
                  loading="lazy"
                />
              </div>
              <div className="flex items-center justify-center gap-3">
                <div className="px-4 py-2 rounded-full bg-mode-uigenerator/10 text-mode-uigenerator text-sm font-medium flex items-center gap-2">
                  <Image className="w-4 h-4" />
                  Image analyzed and indexed
                </div>
              </div>
            </div>
          ) : document.type === 'pdf' && document.url ? (
            /* PDF Preview */
            <div className="space-y-4">
              <div className="relative rounded-2xl overflow-hidden bg-white dark:bg-gray-900 shadow-xl ring-1 ring-border/20" style={{ height: '65vh' }}>
                <iframe
                  src={`${document.url}#toolbar=1&navpanes=0&scrollbar=1`}
                  title={document.name}
                  className="w-full h-full"
                  style={{ border: 'none' }}
                />
              </div>
              <div className="flex items-center justify-center gap-3">
                <div className="px-4 py-2 rounded-full bg-mode-documents/10 text-mode-documents text-sm font-medium flex items-center gap-2">
                  <FileText className="w-4 h-4" />
                  PDF indexed and ready for questions
                </div>
              </div>
            </div>
          ) : document.type === 'pdf' ? (
            /* PDF Fallback (no URL) */
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <div className="relative mb-8">
                <div className="w-28 h-28 rounded-3xl bg-gradient-to-br from-mode-documents/20 to-mode-documents/5 flex items-center justify-center shadow-2xl">
                  <FileText className="w-14 h-14 text-mode-documents" />
                </div>
                <div className="absolute -bottom-2 -right-2 w-10 h-10 bg-mode-documents rounded-xl flex items-center justify-center shadow-lg">
                  <span className="text-white text-xs font-bold">PDF</span>
                </div>
              </div>
              <h3 className="text-xl font-bold text-foreground mb-3">PDF Document</h3>
              <p className="text-muted-foreground max-w-sm mb-6">
                This PDF has been processed and indexed. Ask questions about its content using the chat.
              </p>
              <div className="px-5 py-2.5 rounded-full bg-mode-documents/10 text-mode-documents text-sm font-semibold">
                ID: {document.id.slice(0, 12)}...
              </div>
            </div>
          ) : document.type === 'image' ? (
            /* Image Fallback (no URL) */
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <div className="relative mb-8">
                <div className="w-28 h-28 rounded-3xl bg-gradient-to-br from-mode-uigenerator/20 to-mode-uigenerator/5 flex items-center justify-center shadow-2xl">
                  <Image className="w-14 h-14 text-mode-uigenerator" />
                </div>
                <div className="absolute -bottom-2 -right-2 w-10 h-10 bg-mode-uigenerator rounded-xl flex items-center justify-center shadow-lg">
                  <span className="text-white text-xs font-bold">IMG</span>
                </div>
              </div>
              <h3 className="text-xl font-bold text-foreground mb-3">Image Document</h3>
              <p className="text-muted-foreground max-w-sm mb-6">
                This image has been analyzed and captioned. Ask questions about its content.
              </p>
              <div className="px-5 py-2.5 rounded-full bg-mode-uigenerator/10 text-mode-uigenerator text-sm font-semibold">
                ID: {document.id.slice(0, 12)}...
              </div>
            </div>
          ) : document.type === 'youtube' ? (
            /* YouTube Fallback (no ID) */
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <div className="relative mb-8">
                <div className="w-28 h-28 rounded-3xl bg-gradient-to-br from-mode-youtube/20 to-mode-youtube/5 flex items-center justify-center shadow-2xl">
                  <Video className="w-14 h-14 text-mode-youtube" />
                </div>
                <div className="absolute -bottom-2 -right-2 w-10 h-10 bg-mode-youtube rounded-xl flex items-center justify-center shadow-lg">
                  <span className="text-white text-xs font-bold">▶</span>
                </div>
              </div>
              <h3 className="text-xl font-bold text-foreground mb-3">YouTube Video</h3>
              <p className="text-muted-foreground max-w-sm mb-6">
                This video's transcript has been indexed. Ask questions about its content.
              </p>
              <div className="px-5 py-2.5 rounded-full bg-mode-youtube/10 text-mode-youtube text-sm font-semibold">
                ID: {document.id.slice(0, 12)}...
              </div>
            </div>
          ) : (
            /* Text/Other Fallback */
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <div className="relative mb-8">
                <div className="w-28 h-28 rounded-3xl bg-gradient-to-br from-muted/30 to-muted/10 flex items-center justify-center shadow-2xl">
                  <FileText className="w-14 h-14 text-muted-foreground" />
                </div>
              </div>
              <h3 className="text-xl font-bold text-foreground mb-3">Text Document</h3>
              <p className="text-muted-foreground max-w-sm mb-6">
                This document has been indexed and is ready for questions.
              </p>
              <div className="px-5 py-2.5 rounded-full bg-muted text-muted-foreground text-sm font-semibold">
                ID: {document.id.slice(0, 12)}...
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}