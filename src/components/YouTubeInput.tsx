import { useState } from 'react';
import { Video, Loader2, Play } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface YouTubeInputProps {
  onIngest: (url: string) => Promise<void>;
  isLoading: boolean;
}

export function YouTubeInput({ onIngest, isLoading }: YouTubeInputProps) {
  const [url, setUrl] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim()) return;

    setError(null);
    try {
      await onIngest(url.trim());
      setUrl('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load video');
    }
  };

  return (
    <div className="p-5 bg-gradient-to-br from-mode-youtube/5 via-mode-youtube/10 to-mode-youtube/5 border border-mode-youtube/20 rounded-3xl backdrop-blur-sm shadow-lg shadow-mode-youtube/5">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 rounded-2xl bg-mode-youtube/10 flex items-center justify-center">
          <Video className="w-5 h-5 text-mode-youtube" />
        </div>
        <div>
          <h3 className="font-semibold text-foreground">Load YouTube Video</h3>
          <p className="text-xs text-muted-foreground">Paste a URL to analyze the transcript</p>
        </div>
      </div>
      <form onSubmit={handleSubmit} className="flex gap-3">
        <Input
          placeholder="https://youtube.com/watch?v=..."
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          disabled={isLoading}
          className="flex-1 h-12 bg-background/50 border-mode-youtube/30 rounded-2xl focus-visible:ring-mode-youtube/50 focus-visible:border-mode-youtube/50 transition-all duration-300"
        />
        <Button
          type="submit"
          disabled={isLoading || !url.trim()}
          className="h-12 px-6 bg-gradient-to-r from-mode-youtube to-mode-youtube/80 hover:from-mode-youtube/90 hover:to-mode-youtube/70 text-white rounded-2xl shadow-lg shadow-mode-youtube/25 transition-all duration-300 hover:shadow-xl hover:shadow-mode-youtube/30 hover:scale-105 active:scale-95"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-5 h-5 mr-2 animate-spin" />
              Loading...
            </>
          ) : (
            <>
              <Play className="w-5 h-5 mr-2" />
              Load
            </>
          )}
        </Button>
      </form>
      {error && (
        <p className="mt-3 text-sm text-destructive bg-destructive/10 px-4 py-2 rounded-xl animate-fade-in">{error}</p>
      )}
    </div>
  );
}
