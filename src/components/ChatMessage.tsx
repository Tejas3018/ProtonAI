import { Bot, User, Globe, Palette, FileText, Wrench } from 'lucide-react';
import type { ChatMessage as ChatMessageType } from '@/types';
import { cn } from '@/lib/utils';

interface ChatMessageProps {
  message: ChatMessageType;
}

function getSourceBadge(source?: string) {
  switch (source) {
    case 'rag':
      return { label: 'RAG', icon: FileText, className: 'bg-mode-documents/10 text-mode-documents border-mode-documents/20' };
    case 'web_search':
      return { label: 'Web', icon: Globe, className: 'bg-mode-websearch/10 text-mode-websearch border-mode-websearch/20' };
    case 'ui_generator':
      return { label: 'UI', icon: Palette, className: 'bg-mode-uigenerator/10 text-mode-uigenerator border-mode-uigenerator/20' };
    case 'tool':
      return { label: 'Tool', icon: Wrench, className: 'bg-accent/10 text-accent border-accent/20' };
    default:
      return null;
  }
}

function formatContent(content: string, source?: string) {
  // Handle code blocks for UI generator
  if (source === 'ui_generator') {
    return (
      <pre className="bg-background/80 backdrop-blur-sm rounded-xl p-4 overflow-x-auto text-sm border border-border/50">
        <code>{content}</code>
      </pre>
    );
  }

  // Convert markdown-style formatting and URLs
  const parts = content.split(/(\*\*.*?\*\*|\n|https?:\/\/[^\s]+)/g);
  
  return parts.map((part, index) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={index} className="font-semibold">{part.slice(2, -2)}</strong>;
    }
    if (part === '\n') {
      return <br key={index} />;
    }
    if (part.match(/^https?:\/\//)) {
      return (
        <a
          key={index}
          href={part}
          target="_blank"
          rel="noopener noreferrer"
          className="text-primary hover:text-primary/80 underline underline-offset-2 transition-colors"
        >
          {part}
        </a>
      );
    }
    return part;
  });
}

export function ChatMessage({ message }: ChatMessageProps) {
  const isUser = message.role === 'user';
  const sourceBadge = !isUser ? getSourceBadge(message.source) : null;

  return (
    <div
      className={cn(
        'flex gap-4 animate-fade-in',
        isUser ? 'flex-row-reverse' : 'flex-row'
      )}
    >
      {/* Avatar */}
      <div
        className={cn(
          'w-11 h-11 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-lg ring-1 ring-white/10',
          isUser
            ? 'bg-gradient-to-br from-primary via-primary to-primary/80 shadow-primary/30'
            : 'glass-card bg-gradient-to-br from-card to-card/80 border-border/30'
        )}
      >
        {isUser ? (
          <User className="w-5 h-5 text-primary-foreground" />
        ) : (
          <Bot className="w-5 h-5 text-primary" />
        )}
      </div>

      {/* Message Content */}
      <div
        className={cn(
          'flex flex-col max-w-[80%] gap-2',
          isUser ? 'items-end' : 'items-start'
        )}
      >
        <div
          className={cn(
            'px-5 py-4 rounded-3xl transition-all duration-300',
            isUser
              ? 'chat-bubble-user'
              : 'chat-bubble-bot'
          )}
        >
          <div className="text-sm leading-relaxed whitespace-pre-wrap">
            {formatContent(message.content, message.source)}
          </div>
        </div>
        
        {/* Source Badge & Timestamp */}
        <div className={cn(
          'flex items-center gap-2 px-1',
          isUser ? 'flex-row-reverse' : 'flex-row'
        )}>
          {sourceBadge && (
            <div className={cn(
              'flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-semibold uppercase tracking-wide border',
              sourceBadge.className
            )}>
              <sourceBadge.icon className="w-3 h-3" />
              {sourceBadge.label}
            </div>
          )}
          <span className="text-[10px] text-muted-foreground/60">
            {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </span>
        </div>
      </div>
    </div>
  );
}
