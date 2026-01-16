import { FileText, Globe, Palette, Video } from 'lucide-react';
import type { ChatMode } from '@/types';
import { cn } from '@/lib/utils';

interface ModeSelectorProps {
  activeMode: ChatMode;
  onModeChange: (mode: ChatMode) => void;
}

const modes: { mode: ChatMode; label: string; icon: React.ElementType; colorVar: string }[] = [
  { mode: 'documents', label: 'Documents', icon: FileText, colorVar: 'mode-documents' },
  { mode: 'websearch', label: 'Web', icon: Globe, colorVar: 'mode-websearch' },
  { mode: 'uigenerator', label: 'UI', icon: Palette, colorVar: 'mode-uigenerator' },
  { mode: 'youtube', label: 'YouTube', icon: Video, colorVar: 'mode-youtube' },
];

export function ModeSelector({ activeMode, onModeChange }: ModeSelectorProps) {
  return (
    <div className="flex items-center gap-1.5 p-1.5 glass-panel rounded-2xl">
      {modes.map(({ mode, label, icon: Icon, colorVar }) => {
        const isActive = activeMode === mode;
        
        return (
          <button
            key={mode}
            onClick={() => onModeChange(mode)}
            className={cn(
              'relative flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all duration-300',
              isActive
                ? 'text-white shadow-lg scale-[1.03]'
                : 'text-muted-foreground hover:text-foreground hover:bg-secondary/60'
            )}
            style={isActive ? {
              background: `linear-gradient(135deg, hsl(var(--${colorVar})) 0%, hsl(var(--${colorVar}) / 0.8) 100%)`,
              boxShadow: `0 8px 24px -6px hsl(var(--${colorVar}) / 0.4)`
            } : undefined}
          >
            <Icon className="w-4 h-4" />
            <span className="hidden sm:inline">{label}</span>
            
            {/* Active ring glow */}
            {isActive && (
              <div 
                className="absolute inset-0 rounded-xl ring-2 ring-white/25 pointer-events-none"
                style={{
                  boxShadow: `inset 0 1px 0 0 rgba(255,255,255,0.15)`
                }}
              />
            )}
          </button>
        );
      })}
    </div>
  );
}