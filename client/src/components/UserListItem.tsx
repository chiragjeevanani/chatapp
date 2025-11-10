import { UserWithUnreadCount } from '@shared/schema';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { formatDistanceToNow } from 'date-fns';

interface UserListItemProps {
  user: UserWithUnreadCount;
  isActive: boolean;
  onClick: () => void;
}

export function UserListItem({ user, isActive, onClick }: UserListItemProps) {
  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const getAvatarUrl = (user: UserWithUnreadCount) => {
    if (user.avatar) return user.avatar;
    return `https://ui-avatars.com/api/?name=${encodeURIComponent(user.username)}&background=random&size=128`;
  };

  const getLastSeenText = () => {
    if (user.isOnline) return 'Online';
    return `Last seen ${formatDistanceToNow(new Date(user.lastSeen), { addSuffix: true })}`;
  };

  return (
    <button
      onClick={onClick}
      className={`w-full p-3 flex items-center gap-3 transition-all duration-200 hover-elevate active-elevate-2 ${
        isActive ? 'bg-accent' : ''
      }`}
      data-testid={`user-item-${user.id}`}
    >
      <div className="relative flex-shrink-0">
        <Avatar className="w-12 h-12">
          <AvatarImage src={getAvatarUrl(user)} alt={user.username} />
          <AvatarFallback>{getInitials(user.username)}</AvatarFallback>
        </Avatar>
        <div
          className={`absolute top-0 right-0 w-3 h-3 rounded-full border-2 border-background ${
            user.isOnline ? 'bg-status-online' : 'bg-status-offline'
          }`}
          aria-label={user.isOnline ? 'Online' : 'Offline'}
        />
      </div>
      <div className="flex-1 min-w-0 text-left">
        <div className="flex items-center justify-between gap-2">
          <p className="text-sm font-medium truncate" data-testid={`text-username-${user.id}`}>
            {user.username}
          </p>
          {user.unreadCount > 0 && (
            <Badge
              variant="default"
              className="min-w-5 h-5 rounded-full text-xs px-1.5 flex items-center justify-center"
              data-testid={`badge-unread-${user.id}`}
            >
              {user.unreadCount > 99 ? '99+' : user.unreadCount}
            </Badge>
          )}
        </div>
        <p className="text-xs text-muted-foreground mt-1 truncate" data-testid={`text-status-${user.id}`}>
          {getLastSeenText()}
        </p>
      </div>
    </button>
  );
}
