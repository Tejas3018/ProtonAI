import { DocumentSidebar } from '@/components/DocumentSidebar';
import { ChatArea } from '@/components/ChatArea';
import { useDocuments } from '@/hooks/useDocuments';

const Index = () => {
  const {
    documents,
    activeDocument,
    activeDocId,
    setActiveDocId,
    uploadDocument,
    deleteDocument,
    ingestYouTubeVideo,
    isUploading,
    isDeleting,
  } = useDocuments();

  const handleYouTubeIngest = async (url: string) => {
    const response = await ingestYouTubeVideo(url);
    return { summary: response.summary };
  };

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      <DocumentSidebar
        documents={documents}
        activeDocId={activeDocId}
        onSelectDocument={setActiveDocId}
        onUpload={uploadDocument}
        onDelete={deleteDocument}
        isUploading={isUploading}
        isDeleting={isDeleting}
      />
      <ChatArea
        activeDocument={activeDocument}
        activeDocId={activeDocId}
        onYouTubeIngest={handleYouTubeIngest}
        onUploadDocument={uploadDocument}
      />
    </div>
  );
};

export default Index;
