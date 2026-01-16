import { useState, useRef } from 'react';
import { FileText, Image, Video, Trash2, Upload, Search, Loader2, X, Eye, Sparkles, Layers } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { DocumentPreviewModal } from './DocumentPreviewModal';
import type { Document } from '@/types';
import { cn } from '@/lib/utils';

interface DocumentSidebarProps {
  documents: Document[];
  activeDocId: string | null;
  onSelectDocument: (docId: string) => void;
  onUpload: (file: File) => Promise<Document | null>;
  onDelete: (docId: string) => Promise<void>;
  isUploading: boolean;
  isDeleting: string | null;
}

function getDocIcon(type: Document['type']) {
  switch (type) {
    case 'pdf':
      return <FileText className="w-4 h-4" />;
    case 'image':
      return <Image className="w-4 h-4" />;
    case 'youtube':
      return <Video className="w-4 h-4" />;
    default:
      return <FileText className="w-4 h-4" />;
  }
}

function getDocTypeColor(type: Document['type']) {
  switch (type) {
    case 'pdf':
      return 'text-mode-documents';
    case 'image':
      return 'text-mode-uigenerator';
    case 'youtube':
      return 'text-mode-youtube';
    default:
      return 'text-muted-foreground';
  }
}

function getDocTypeBg(type: Document['type']) {
  switch (type) {
    case 'pdf':
      return 'bg-mode-documents/15 shadow-mode-documents/20';
    case 'image':
      return 'bg-mode-uigenerator/15 shadow-mode-uigenerator/20';
    case 'youtube':
      return 'bg-mode-youtube/15 shadow-mode-youtube/20';
    default:
      return 'bg-muted';
  }
}

export function DocumentSidebar({
  documents,
  activeDocId,
  onSelectDocument,
  onUpload,
  onDelete,
  isUploading,
  isDeleting,
}: DocumentSidebarProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [documentToDelete, setDocumentToDelete] = useState<Document | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [previewDocument, setPreviewDocument] = useState<Document | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const filteredDocuments = documents.filter(doc =>
    doc.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadError(null);
    try {
      await onUpload(file);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Upload failed');
    }

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleDeleteClick = (doc: Document, e: React.MouseEvent) => {
    e.stopPropagation();
    setDocumentToDelete(doc);
    setDeleteDialogOpen(true);
  };

  const handlePreviewClick = (doc: Document, e: React.MouseEvent) => {
    e.stopPropagation();
    setPreviewDocument(doc);
  };

  const confirmDelete = async () => {
    if (documentToDelete) {
      try {
        await onDelete(documentToDelete.id);
      } catch (err) {
        console.error('Delete failed:', err);
      }
    }
    setDeleteDialogOpen(false);
    setDocumentToDelete(null);
  };

  return (
    <>
      <aside className="w-80 h-full flex flex-col relative overflow-hidden glass-panel-strong border-r border-border/30">
        {/* Animated background gradient */}
        <div className="absolute inset-0 bg-gradient-to-b from-primary/5 via-transparent to-accent/5 pointer-events-none" />
        <div className="absolute top-0 right-0 w-40 h-40 bg-primary/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-20 left-0 w-32 h-32 bg-accent/10 rounded-full blur-3xl pointer-events-none" />
        
        {/* Top accent line */}
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-primary/60 to-transparent" />
        
        {/* Header */}
        <div className="relative p-5 border-b border-border/30">
          <div className="flex items-center gap-3 mb-5">
            <div className="relative">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-primary via-primary/80 to-accent flex items-center justify-center shadow-lg neon-glow">
                <Layers className="w-5 h-5 text-white" />
              </div>
              <div className="absolute -top-1 -right-1 w-4 h-4 bg-accent rounded-full border-2 border-background flex items-center justify-center shadow-lg">
                <Sparkles className="w-2 h-2 text-accent-foreground" />
              </div>
            </div>
            <div>
              <h2 className="text-lg font-bold text-foreground tracking-tight">Documents</h2>
              <p className="text-xs text-muted-foreground flex items-center gap-1.5">
                <span className="inline-block w-1.5 h-1.5 bg-accent rounded-full animate-pulse" />
                {documents.length} files indexed
              </p>
            </div>
          </div>
          
          {/* Search */}
          <div className="relative mb-4">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search documents..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-11 h-12 glass-button rounded-2xl border-border/30 focus-visible:ring-primary/40 focus-visible:border-primary/40 placeholder:text-muted-foreground/60"
            />
          </div>

          {/* Upload Button */}
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.png,.jpg,.jpeg,.gif,.webp,.txt,.md"
            onChange={handleFileChange}
            className="hidden"
          />
          <Button
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading}
            className="w-full h-13 bg-gradient-to-r from-primary via-primary to-primary/80 hover:from-primary/90 hover:via-primary/90 hover:to-primary/70 text-white font-semibold rounded-2xl shadow-lg neon-glow transition-all duration-300 hover:scale-[1.02] active:scale-[0.98]"
          >
            {isUploading ? (
              <>
                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                <span>Uploading...</span>
              </>
            ) : (
              <>
                <Upload className="w-5 h-5 mr-2" />
                <span>Upload Document</span>
              </>
            )}
          </Button>

          {uploadError && (
            <div className="mt-3 p-3 glass-card bg-destructive/10 border-destructive/30 flex items-center gap-2 animate-fade-in">
              <span className="text-xs text-destructive flex-1">{uploadError}</span>
              <button onClick={() => setUploadError(null)} className="hover:bg-destructive/20 rounded-xl p-1.5 transition-colors">
                <X className="w-3 h-3 text-destructive" />
              </button>
            </div>
          )}
        </div>

        {/* Document List */}
        <div className="flex-1 overflow-y-auto scrollbar-thin p-3 relative z-10">
          {filteredDocuments.length === 0 ? (
            <div className="text-center py-16 animate-fade-in">
              <div className="relative inline-block mb-5">
                <div className="w-20 h-20 rounded-3xl glass-card flex items-center justify-center">
                  <FileText className="w-9 h-9 text-muted-foreground/40" />
                </div>
                <div className="absolute -bottom-1 -right-1 w-7 h-7 rounded-xl bg-primary/10 flex items-center justify-center">
                  <Upload className="w-3.5 h-3.5 text-primary/50" />
                </div>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {documents.length === 0
                  ? 'No documents yet.\nUpload to get started.'
                  : 'No matches found.'}
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {filteredDocuments.map((doc, index) => (
                <div
                  key={doc.id}
                  onClick={() => onSelectDocument(doc.id)}
                  className={cn(
                    'group relative flex items-center gap-3 p-3.5 rounded-2xl transition-all duration-300 cursor-pointer animate-slide-in',
                    'hover:bg-card/60 hover:backdrop-blur-sm hover:shadow-lg hover:shadow-primary/5',
                    activeDocId === doc.id && 'doc-item-active'
                  )}
                  style={{ animationDelay: `${index * 60}ms` }}
                >
                  {/* Active indicator */}
                  {activeDocId === doc.id && (
                    <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-gradient-to-b from-primary to-accent rounded-r-full" />
                  )}
                  
                  {/* Type Icon */}
                  <div className={cn(
                    'w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 transition-all duration-300 shadow-sm',
                    getDocTypeBg(doc.type),
                    getDocTypeColor(doc.type),
                    'group-hover:scale-110 group-hover:shadow-md'
                  )}>
                    {getDocIcon(doc.type)}
                  </div>
                  
                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-foreground truncate">
                      {doc.name}
                    </p>
                    <p className="text-xs text-muted-foreground capitalize flex items-center gap-1.5 mt-0.5">
                      <span className={cn('w-1.5 h-1.5 rounded-full', getDocTypeBg(doc.type))} />
                      {doc.type}
                    </p>
                  </div>
                  
                  {/* Status Badge */}
                  {activeDocId === doc.id && (
                    <span className="text-[10px] font-bold bg-gradient-to-r from-primary to-accent text-white px-2.5 py-1 rounded-full shadow-sm uppercase tracking-wider">
                      Active
                    </span>
                  )}
                  
                  {/* Action Buttons */}
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-all duration-300 translate-x-2 group-hover:translate-x-0">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={(e) => handlePreviewClick(doc, e)}
                      className="h-9 w-9 rounded-xl glass-button text-muted-foreground hover:text-primary hover:bg-primary/10"
                    >
                      <Eye className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={(e) => handleDeleteClick(doc, e)}
                      disabled={isDeleting === doc.id}
                      className="h-9 w-9 rounded-xl glass-button text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                    >
                      {isDeleting === doc.id ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Trash2 className="w-4 h-4" />
                      )}
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        
        {/* Bottom gradient fade */}
        <div className="absolute bottom-0 left-0 right-0 h-20 bg-gradient-to-t from-background/80 to-transparent pointer-events-none" />
      </aside>

      {/* Document Preview Modal */}
      <DocumentPreviewModal
        document={previewDocument}
        isOpen={!!previewDocument}
        onClose={() => setPreviewDocument(null)}
      />

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent className="glass-panel-strong border-border/30 rounded-3xl">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-xl font-bold">Delete Document</AlertDialogTitle>
            <AlertDialogDescription className="text-muted-foreground">
              Are you sure you want to delete "<span className="font-semibold text-foreground">{documentToDelete?.name}</span>"? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="gap-3">
            <AlertDialogCancel className="rounded-2xl glass-button border-border/30">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              className="bg-gradient-to-r from-destructive to-destructive/80 text-destructive-foreground hover:from-destructive/90 hover:to-destructive/70 rounded-2xl shadow-lg"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}