import { Message, User } from '@shared/schema';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { format } from 'date-fns';
import { Trash2, Check, CheckCheck } from 'lucide-react';
import { useState } from 'react';

interface MessageBubbleProps {
  message: Message;
  isOwn: boolean;
  sender?: User;
  currentUserId: string;
  onDelete: (messageId: string) => void;
  onImageClick?: (imageUrl: string) => void;
}

export function MessageBubble({ message, isOwn, sender, currentUserId, onDelete, onImageClick }: MessageBubbleProps) {
  const [imageLoading, setImageLoading] = useState(true);

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const getAvatarUrl = (user: User) => {
    if (user.avatar) return user.avatar;
    return `https://ui-avatars.com/api/?name=${encodeURIComponent(user.username)}&background=random&size=128`;
  };

  const isRead = message.readBy.includes(message.receiverId!);

  return (
    <div
      className={`flex gap-3 ${isOwn ? 'flex-row-reverse' : 'flex-row'} group`}
      data-testid={`message-${message.id}`}
    >
      {!isOwn && sender && (
        <Avatar className="w-8 h-8 flex-shrink-0 self-end">
          <AvatarImage src={getAvatarUrl(sender)} alt={sender.username} />
          <AvatarFallback>{getInitials(sender.username)}</AvatarFallback>
        </Avatar>
      )}
      <div className={`flex flex-col gap-1 max-w-md ${isOwn ? 'items-end' : 'items-start'}`}>
        {!isOwn && sender && (
          <span className="text-xs font-medium text-muted-foreground px-3">
            {sender.username}
          </span>
        )}
        <div className={`relative ${isOwn ? 'ml-auto' : 'mr-auto'}`}>
          {message.isDeleted ? (
            <div
              className={`p-3 rounded-2xl italic text-sm text-muted-foreground ${
                isOwn ? 'bg-muted' : 'bg-muted/50'
              }`}
              data-testid="text-deleted-message"
            >
              This message was deleted
            </div>
          ) : message.messageType === 'image' ? (
            <div className="relative">
              <img
                src={message.content}
                alt="Shared image"
                className="rounded-lg max-w-sm cursor-pointer hover:opacity-90 transition-opacity"
                onClick={() => onImageClick?.(message.content)}
                onLoad={() => setImageLoading(false)}
                data-testid="img-message"
              />
              {imageLoading && (
                <div className="absolute inset-0 flex items-center justify-center bg-muted rounded-lg animate-pulse">
                  <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                </div>
              )}
            </div>
          ) : (
            <div
              className={`p-3 rounded-2xl text-sm ${
                isOwn
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-accent text-accent-foreground'
              }`}
              data-testid="text-message-content"
            >
              {message.content}
            </div>
          )}
          {isOwn && !message.isDeleted && (
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button
                  size="icon"
                  variant="ghost"
                  className="absolute -left-10 top-1/2 -translate-y-1/2 w-8 h-8 opacity-0 group-hover:opacity-100 transition-opacity"
                  data-testid={`button-delete-${message.id}`}
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Delete message?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This message will be deleted for everyone. This action cannot be undone.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel data-testid="button-cancel-delete">Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={() => onDelete(message.id)}
                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                    data-testid="button-confirm-delete"
                  >
                    Delete
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          )}
        </div>
        <div className={`flex items-center gap-1 px-3 ${isOwn ? 'flex-row-reverse' : 'flex-row'}`}>
          <span className="text-xs text-muted-foreground" data-testid="text-timestamp">
            {format(new Date(message.timestamp), 'HH:mm')}
          </span>
          {isOwn && !message.isDeleted && (
            <div className="text-muted-foreground" data-testid="icon-read-status">
              {isRead ? (
                <CheckCheck className="w-3 h-3" />
              ) : (
                <Check className="w-3 h-3" />
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
