import { useState, useRef, useEffect } from 'react';
import { Send, Loader2, FileText, AlertCircle, Zap, Bot, Sparkles, ImagePlus, X, Image as ImageIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { ModeSelector } from './ModeSelector';
import { ChatMessage } from './ChatMessage';
import { YouTubeInput } from './YouTubeInput';
import { ThemeToggle } from './ThemeToggle';
import type { ChatMode, ChatMessage as ChatMessageType, Document } from '@/types';
import { sendChatMessage } from '@/lib/api';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

interface ChatAreaProps {
  activeDocument: Document | null;
  activeDocId: string | null;
  onYouTubeIngest: (url: string) => Promise<{ summary: string }>;
  onUploadDocument: (file: File) => Promise<Document | null>;
}

const modePlaceholders: Record<ChatMode, string> = {
  documents: 'Ask a question about your documents...',
  websearch: 'Search the web with AI...',
  uigenerator: 'Describe the UI component you want...',
  youtube: 'Ask about the loaded YouTube video...',
};

export function ChatArea({ activeDocument, activeDocId, onYouTubeIngest, onUploadDocument }: ChatAreaProps) {
  const [messages, setMessages] = useState<ChatMessageType[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [activeMode, setActiveMode] = useState<ChatMode>('documents');
  const [isLoading, setIsLoading] = useState(false);
  const [isYouTubeLoading, setIsYouTubeLoading] = useState(false);
  const [youtubeIngested, setYoutubeIngested] = useState(false);
  const [attachedImage, setAttachedImage] = useState<{ file: File; preview: string } | null>(null);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (activeMode !== 'youtube' || !activeDocId) {
      setYoutubeIngested(false);
    }
  }, [activeMode, activeDocId]);

  useEffect(() => {
    if (activeDocument?.type === 'youtube') {
      setYoutubeIngested(true);
    }
  }, [activeDocument]);

  const handleYouTubeIngest = async (url: string) => {
    setIsYouTubeLoading(true);
    try {
      const response = await onYouTubeIngest(url);
      setYoutubeIngested(true);
      
      const summaryMessage: ChatMessageType = {
        id: crypto.randomUUID(),
        role: 'bot',
        content: `📺 **Video Loaded Successfully!**\n\n${response.summary}`,
        source: 'rag',
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, summaryMessage]);
    } finally {
      setIsYouTubeLoading(false);
    }
  };

  const handleSend = async () => {
    const trimmedInput = inputValue.trim();
    if (!trimmedInput || isLoading) return;

    if ((activeMode === 'documents' || activeMode === 'youtube') && !activeDocId) {
      const errorMessage: ChatMessageType = {
        id: crypto.randomUUID(),
        role: 'bot',
        content: activeMode === 'youtube'
          ? 'Please load a YouTube video first using the input above.'
          : 'Please select a document from the sidebar first.',
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, errorMessage]);
      return;
    }

    const userMessage: ChatMessageType = {
      id: crypto.randomUUID(),
      role: 'user',
      content: trimmedInput,
      timestamp: new Date(),
    };
    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);

    try {
      const docId = (activeMode === 'documents' || activeMode === 'youtube') ? activeDocId : undefined;
      const response = await sendChatMessage(trimmedInput, docId || undefined, activeMode);

      const botMessage: ChatMessageType = {
        id: crypto.randomUUID(),
        role: 'bot',
        content: response.response,
        source: response.source,
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, botMessage]);
    } catch (err) {
      const errorMessage: ChatMessageType = {
        id: crypto.randomUUID(),
        role: 'bot',
        content: 'Something went wrong contacting the server. Please try again.',
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleImageSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast.error('Please select an image file');
      return;
    }

    // Validate file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      toast.error('Image must be less than 10MB');
      return;
    }

    const preview = URL.createObjectURL(file);
    setAttachedImage({ file, preview });
  };

  const handleRemoveImage = () => {
    if (attachedImage) {
      URL.revokeObjectURL(attachedImage.preview);
      setAttachedImage(null);
    }
    if (imageInputRef.current) {
      imageInputRef.current.value = '';
    }
  };

  const handleUploadAttachedImage = async () => {
    if (!attachedImage) return;

    setIsUploadingImage(true);
    try {
      const doc = await onUploadDocument(attachedImage.file);
      if (doc) {
        toast.success(`Image "${doc.name}" uploaded successfully!`);
        handleRemoveImage();
      }
    } catch (err) {
      toast.error('Failed to upload image');
    } finally {
      setIsUploadingImage(false);
    }
  };

  const needsDocument = (activeMode === 'documents' || activeMode === 'youtube') && !activeDocId;
  const showYouTubeInput = activeMode === 'youtube' && !youtubeIngested;

  return (
    <div className="flex-1 flex flex-col h-full relative overflow-hidden">
      {/* Floating orbs background */}
      <div className="floating-orbs" />
      
      {/* Subtle grid pattern */}
      <div className="absolute inset-0 grid-pattern opacity-30 pointer-events-none" />
      
      {/* Additional gradient overlays */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-primary/5 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-accent/5 rounded-full blur-[100px] pointer-events-none" />
      
      {/* Header */}
      <header className="relative flex items-center justify-between px-6 py-4 border-b border-border/30 glass-panel-strong z-20">
        {/* Accent line */}
        <div className="absolute inset-x-0 bottom-0 h-[2px] bg-gradient-to-r from-transparent via-primary/40 to-transparent" />
        
        <div className="flex items-center gap-4">
          <div className="relative">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary via-primary to-accent flex items-center justify-center shadow-xl neon-glow ring-1 ring-white/20">
              <Zap className="w-7 h-7 text-white" />
            </div>
            <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-accent rounded-xl border-2 border-background flex items-center justify-center shadow-lg">
              <Sparkles className="w-2.5 h-2.5 text-accent-foreground" />
            </div>
          </div>
          <div>
            <h1 className="text-3xl font-black tracking-tight flex items-center">
              <span className="gradient-text">Proton</span>
              <span className="text-foreground ml-0.5">AI</span>
            </h1>
            <p className="text-xs text-muted-foreground flex items-center gap-2 mt-0.5">
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 bg-accent rounded-full animate-pulse shadow-sm shadow-accent" />
                Multimodal Intelligence
              </span>
            </p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <ModeSelector activeMode={activeMode} onModeChange={setActiveMode} />
          <ThemeToggle />
        </div>
      </header>

      {/* Active Document Indicator */}
      {(activeMode === 'documents' || activeMode === 'youtube') && activeDocument && (
        <div className="relative px-6 py-4 glass-panel border-b border-border/30 z-10">
          <div className="flex items-center gap-4 text-sm max-w-4xl mx-auto">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center shadow-sm">
              <FileText className="w-5 h-5 text-primary" />
            </div>
            <div>
              <span className="text-muted-foreground text-xs uppercase tracking-wider font-medium">Active Context</span>
              <p className="font-semibold text-foreground">{activeDocument.name}</p>
            </div>
          </div>
        </div>
      )}

      {/* YouTube Input */}
      {showYouTubeInput && (
        <div className="px-6 pt-5 relative z-10 max-w-4xl mx-auto w-full">
          <YouTubeInput onIngest={handleYouTubeIngest} isLoading={isYouTubeLoading} />
        </div>
      )}

      {/* Messages */}
      <div className="flex-1 overflow-y-auto scrollbar-thin px-6 py-6 relative z-10">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center animate-fade-in px-4">
            {/* Decorative rings */}
            <div className="absolute w-[500px] h-[500px] rounded-full border border-primary/5 animate-pulse" />
            <div className="absolute w-[400px] h-[400px] rounded-full border border-accent/5" />
            <div className="absolute w-[300px] h-[300px] rounded-full border border-primary/10" />
            
            <div className="relative mb-8 z-10">
              {/* Main icon container */}
              <div className="relative w-32 h-32 rounded-[2.5rem] glass-card flex items-center justify-center shadow-2xl neon-border overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-accent/10" />
                <Bot className="w-16 h-16 text-primary relative z-10" />
              </div>
              
              {/* Floating accent badges */}
              <div className="absolute -top-4 -right-4 w-12 h-12 bg-gradient-to-br from-accent to-accent/80 rounded-2xl flex items-center justify-center shadow-xl neon-glow-accent animate-float">
                <Zap className="w-6 h-6 text-white" />
              </div>
              <div className="absolute -bottom-3 -left-3 w-10 h-10 bg-gradient-to-br from-primary to-primary/80 rounded-xl flex items-center justify-center shadow-lg animate-pulse">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              
              {/* Subtle glow behind icon */}
              <div className="absolute inset-0 -z-10 blur-3xl opacity-30 bg-gradient-to-br from-primary to-accent rounded-full scale-150" />
            </div>
            
            <h2 className="text-4xl sm:text-5xl font-black mb-4 tracking-tight z-10">
              <span className="gradient-text">Welcome to ProtonAI</span>
            </h2>
            
            <p className="text-muted-foreground max-w-md mb-8 text-base sm:text-lg leading-relaxed z-10">
              Your intelligent knowledge companion powered by multimodal AI.
            </p>
            
            {/* Feature pills */}
            <div className="flex flex-wrap justify-center gap-2 z-10">
              <span className="px-4 py-2 rounded-full glass-button text-xs font-medium text-muted-foreground border border-border/30 flex items-center gap-2 hover:border-primary/30 hover:text-primary transition-all duration-300">
                <FileText className="w-3.5 h-3.5" />
                Documents
              </span>
              <span className="px-4 py-2 rounded-full glass-button text-xs font-medium text-muted-foreground border border-border/30 flex items-center gap-2 hover:border-mode-websearch/30 hover:text-mode-websearch transition-all duration-300">
                <span className="w-3.5 h-3.5 text-mode-websearch">🌐</span>
                Web Search
              </span>
              <span className="px-4 py-2 rounded-full glass-button text-xs font-medium text-muted-foreground border border-border/30 flex items-center gap-2 hover:border-mode-youtube/30 hover:text-mode-youtube transition-all duration-300">
                <span className="text-mode-youtube">▶</span>
                YouTube
              </span>
            </div>
          </div>
        ) : (
          <div className="space-y-5 max-w-4xl mx-auto">
            {messages.map((message) => (
              <ChatMessage key={message.id} message={message} />
            ))}
            {isLoading && (
              <div className="flex items-center gap-4 glass-card p-5 max-w-fit animate-pulse-soft">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center">
                  <Loader2 className="w-5 h-5 animate-spin text-primary" />
                </div>
                <span className="text-sm font-semibold text-muted-foreground">Thinking...</span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* Input Area */}
      <div className="relative px-6 py-5 border-t border-border/30 glass-panel-strong z-20">
        {/* Top accent line */}
        <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-border/50 to-transparent" />
        
        {needsDocument && (
          <div className="flex items-center gap-4 mb-4 p-4 glass-card bg-amber-500/10 border-amber-500/20 max-w-4xl mx-auto animate-fade-in">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 flex items-center justify-center shadow-sm">
              <AlertCircle className="w-5 h-5 text-amber-500" />
            </div>
            <span className="text-sm font-medium text-amber-700 dark:text-amber-400">
              {activeMode === 'youtube'
                ? 'Load a YouTube video to start chatting about it.'
                : 'Select a document from the sidebar to ask questions.'}
            </span>
          </div>
        )}
        {/* Attached Image Preview */}
        {attachedImage && (
          <div className="max-w-4xl mx-auto mb-4 animate-fade-in">
            <div className="inline-flex items-center gap-3 p-3 glass-card group">
              <div className="relative">
                <img
                  src={attachedImage.preview}
                  alt="Attached"
                  className="w-16 h-16 object-cover rounded-xl ring-2 ring-primary/20"
                />
                <div className="absolute -top-1 -right-1 w-5 h-5 bg-accent rounded-full flex items-center justify-center shadow-md">
                  <ImageIcon className="w-3 h-3 text-white" />
                </div>
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-sm font-medium text-foreground truncate max-w-[200px]">
                  {attachedImage.file.name}
                </span>
                <span className="text-xs text-muted-foreground">
                  {(attachedImage.file.size / 1024).toFixed(1)} KB
                </span>
              </div>
              <div className="flex items-center gap-2 ml-2">
                <Button
                  onClick={handleUploadAttachedImage}
                  disabled={isUploadingImage}
                  size="sm"
                  className="h-8 px-3 rounded-xl bg-primary/90 hover:bg-primary text-white text-xs font-medium"
                >
                  {isUploadingImage ? (
                    <Loader2 className="w-3 h-3 animate-spin" />
                  ) : (
                    'Upload'
                  )}
                </Button>
                <Button
                  onClick={handleRemoveImage}
                  variant="ghost"
                  size="sm"
                  className="h-8 w-8 p-0 rounded-xl hover:bg-destructive/10 text-muted-foreground hover:text-destructive"
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>
        )}

        <div className="flex gap-3 max-w-4xl mx-auto">
          {/* Image Upload Button */}
          <input
            ref={imageInputRef}
            type="file"
            accept="image/*"
            onChange={handleImageSelect}
            className="hidden"
          />
          <Button
            onClick={() => imageInputRef.current?.click()}
            variant="outline"
            className={cn(
              'h-[60px] w-[60px] rounded-2xl shrink-0',
              'glass-button border-border/40',
              'hover:border-primary/40 hover:bg-primary/5',
              'transition-all duration-300 hover:scale-105 active:scale-95',
              attachedImage && 'border-primary/50 bg-primary/10'
            )}
          >
            <ImagePlus className={cn(
              'w-5 h-5 transition-colors',
              attachedImage ? 'text-primary' : 'text-muted-foreground'
            )} />
          </Button>

          <div className="flex-1 relative">
            <Textarea
              ref={textareaRef}
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={modePlaceholders[activeMode]}
              disabled={isLoading}
              className={cn(
                'flex-1 min-h-[60px] max-h-36 resize-none rounded-2xl pr-4',
                'bg-card/50 border-border/40 backdrop-blur-sm',
                'focus-visible:ring-primary/40 focus-visible:border-primary/40',
                'transition-all duration-300 placeholder:text-muted-foreground/50',
                'text-base'
              )}
              rows={1}
            />
          </div>
          <Button
            onClick={handleSend}
            disabled={isLoading || !inputValue.trim()}
            className={cn(
              'h-[60px] w-[60px] rounded-2xl shrink-0',
              'bg-gradient-to-br from-primary via-primary to-accent',
              'hover:from-primary/90 hover:via-primary/90 hover:to-accent/90',
              'text-white font-semibold shadow-xl neon-glow',
              'transition-all duration-300 hover:scale-105 active:scale-95',
              'disabled:opacity-50 disabled:hover:scale-100 disabled:shadow-lg'
            )}
          >
            {isLoading ? (
              <Loader2 className="w-6 h-6 animate-spin" />
            ) : (
              <Send className="w-6 h-6" />
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}