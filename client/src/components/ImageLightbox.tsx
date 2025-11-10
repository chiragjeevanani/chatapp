import { Dialog, DialogContent } from '@/components/ui/dialog';

interface ImageLightboxProps {
  imageUrl: string | null;
  onClose: () => void;
}

export function ImageLightbox({ imageUrl, onClose }: ImageLightboxProps) {
  return (
    <Dialog open={!!imageUrl} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-4xl p-0 overflow-hidden bg-transparent border-none">
        {imageUrl && (
          <img
            src={imageUrl}
            alt="Full size"
            className="w-full h-auto max-h-[90vh] object-contain"
            data-testid="img-lightbox"
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
