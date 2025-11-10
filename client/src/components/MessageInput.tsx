import { useState, useRef, KeyboardEvent, ChangeEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Send, Image as ImageIcon, X } from 'lucide-react';

interface MessageInputProps {
  onSendText: (content: string) => void;
  onSendImage: (file: File) => void;
  onTyping: () => void;
  onStopTyping: () => void;
  disabled?: boolean;
}

export function MessageInput({ onSendText, onSendImage, onTyping, onStopTyping, disabled }: MessageInputProps) {
  const [message, setMessage] = useState('');
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const handleMessageChange = (e: ChangeEvent<HTMLTextAreaElement>) => {
    setMessage(e.target.value);
    
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }
    
    onTyping();
    
    typingTimeoutRef.current = setTimeout(() => {
      onStopTyping();
    }, 2000);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleSend = () => {
    if (selectedFile) {
      onSendImage(selectedFile);
      setImagePreview(null);
      setSelectedFile(null);
    } else if (message.trim()) {
      onSendText(message.trim());
      setMessage('');
    }
    
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }
    onStopTyping();
  };

  const handleImageSelect = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type.startsWith('image/')) {
      setSelectedFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const clearImage = () => {
    setImagePreview(null);
    setSelectedFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="border-t p-4 bg-background">
      {imagePreview && (
        <div className="mb-3 relative inline-block">
          <img
            src={imagePreview}
            alt="Preview"
            className="max-h-32 rounded-lg"
            data-testid="img-preview"
          />
          <Button
            size="icon"
            variant="destructive"
            className="absolute -top-2 -right-2 w-6 h-6 rounded-full"
            onClick={clearImage}
            data-testid="button-clear-image"
          >
            <X className="w-4 h-4" />
          </Button>
        </div>
      )}
      <div className="flex items-end gap-2">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleImageSelect}
          data-testid="input-file"
        />
        <Button
          size="icon"
          variant="ghost"
          className="w-10 h-10 rounded-full flex-shrink-0"
          onClick={() => fileInputRef.current?.click()}
          disabled={disabled || !!imagePreview}
          data-testid="button-image"
        >
          <ImageIcon className="w-5 h-5" />
        </Button>
        <Textarea
          value={message}
          onChange={handleMessageChange}
          onKeyDown={handleKeyDown}
          placeholder="Type a message..."
          className="flex-1 resize-none min-h-12 max-h-32 text-sm"
          rows={1}
          disabled={disabled || !!imagePreview}
          data-testid="input-message"
        />
        {(message.trim() || imagePreview) && (
          <Button
            size="icon"
            className="w-10 h-10 rounded-full flex-shrink-0"
            onClick={handleSend}
            disabled={disabled}
            data-testid="button-send"
          >
            <Send className="w-5 h-5" />
          </Button>
        )}
      </div>
    </div>
  );
}
