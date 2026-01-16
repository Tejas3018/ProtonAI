export interface Document {
  id: string;
  name: string;
  type: 'pdf' | 'image' | 'text' | 'youtube';
  url?: string; // Local blob URL for preview (PDFs, images)
  youtubeId?: string; // YouTube video ID for embedding
}

export type ChatMode = 'documents' | 'websearch' | 'uigenerator' | 'youtube';

export interface ChatMessage {
  id: string;
  role: 'user' | 'bot';
  content: string;
  source?: 'rag' | 'web_search' | 'ui_generator' | 'tool';
  timestamp: Date;
}

export interface UploadResponse {
  status: string;
  doc_id: string;
  file_name: string;
}

export interface ChatResponse {
  response: string;
  source: 'rag' | 'web_search' | 'ui_generator' | 'tool';
}

export interface YouTubeIngestResponse {
  status: string;
  doc_id: string;
  title: string;
  summary: string;
  error?: string;
}

export interface DeleteResponse {
  status: string;
  doc_id: string;
  error?: string;
}
