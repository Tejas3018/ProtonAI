import type { UploadResponse, ChatResponse, YouTubeIngestResponse, DeleteResponse, ChatMode } from '@/types';

const BASE_URL = 'https://multimodal-rag-1-yf9h.onrender.com';

export async function uploadDocument(file: File): Promise<UploadResponse> {
  const formData = new FormData();
  formData.append('file', file);

  const response = await fetch(`${BASE_URL}/upload`, {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    throw new Error('Failed to upload document');
  }

  return response.json();
}

export async function sendChatMessage(
  message: string,
  docId?: string,
  mode?: ChatMode
): Promise<ChatResponse> {
  const body: Record<string, string | undefined> = {
    message,
  };

  if (docId) {
    body.doc_id = docId;
  }

  if (mode === 'websearch') {
    body.mode = 'web_search';
  } else if (mode === 'uigenerator') {
    body.mode = 'ui_generator';
  } else if (mode === 'documents' || mode === 'youtube') {
    body.mode = 'rag';
  }

  const response = await fetch(`${BASE_URL}/chat`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    throw new Error('Failed to send message');
  }

  return response.json();
}

export async function ingestYouTube(url: string): Promise<YouTubeIngestResponse> {
  const response = await fetch(`${BASE_URL}/youtube_ingest`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ url }),
  });

  const data = await response.json();

  if (data.error) {
    throw new Error(data.error);
  }

  return data;
}

export async function deleteDocument(docId: string): Promise<DeleteResponse> {
  const response = await fetch(`${BASE_URL}/delete_document`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ doc_id: docId }),
  });

  const data = await response.json();

  if (data.error) {
    throw new Error(data.error);
  }

  return data;
}
