import { useState, useCallback } from 'react';
import type { Document } from '@/types';
import { uploadDocument as uploadDocumentApi, deleteDocument as deleteDocumentApi, ingestYouTube } from '@/lib/api';

export function useDocuments() {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [activeDocId, setActiveDocId] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isDeleting, setIsDeleting] = useState<string | null>(null);

  const uploadDocument = useCallback(async (file: File): Promise<Document | null> => {
    // Check for duplicate names
    if (documents.some(doc => doc.name === file.name)) {
      throw new Error('A document with this name already exists');
    }

    setIsUploading(true);
    try {
      const response = await uploadDocumentApi(file);
      
      const docType: Document['type'] = file.type.startsWith('image/') 
        ? 'image' 
        : file.type === 'application/pdf' || file.name.endsWith('.pdf')
          ? 'pdf'
          : 'text';

      // Create blob URL for preview (images and PDFs)
      const fileUrl = URL.createObjectURL(file);

      const newDoc: Document = {
        id: response.doc_id,
        name: response.file_name,
        type: docType,
        url: fileUrl,
      };

      setDocuments(prev => [...prev, newDoc]);
      return newDoc;
    } finally {
      setIsUploading(false);
    }
  }, [documents]);

  const deleteDoc = useCallback(async (docId: string) => {
    setIsDeleting(docId);
    try {
      await deleteDocumentApi(docId);
      setDocuments(prev => prev.filter(doc => doc.id !== docId));
      if (activeDocId === docId) {
        setActiveDocId(null);
      }
    } finally {
      setIsDeleting(null);
    }
  }, [activeDocId]);

  const ingestYouTubeVideo = useCallback(async (url: string) => {
    const response = await ingestYouTube(url);
    
    // Extract YouTube video ID from the URL or title
    const extractYouTubeId = (url: string): string | null => {
      const patterns = [
        /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/,
        /\(([a-zA-Z0-9_-]{11})\)$/,
      ];
      for (const pattern of patterns) {
        const match = url.match(pattern) || response.title?.match(pattern);
        if (match) return match[1];
      }
      return null;
    };

    const youtubeId = extractYouTubeId(url);

    const newDoc: Document = {
      id: response.doc_id,
      name: response.title || `YouTube: ${url}`,
      type: 'youtube',
      youtubeId: youtubeId || undefined,
    };

    setDocuments(prev => [...prev, newDoc]);
    setActiveDocId(response.doc_id);
    
    return response;
  }, []);

  const activeDocument = documents.find(doc => doc.id === activeDocId) || null;

  return {
    documents,
    activeDocument,
    activeDocId,
    setActiveDocId,
    uploadDocument,
    deleteDocument: deleteDoc,
    ingestYouTubeVideo,
    isUploading,
    isDeleting,
  };
}
