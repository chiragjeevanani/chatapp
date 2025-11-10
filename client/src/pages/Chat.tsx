import { useState, useEffect, useRef, useCallback } from 'react';
import { useLocation } from 'wouter';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useAuth } from '@/contexts/AuthContext';
import { useSocket } from '@/contexts/SocketContext';
import { UserWithUnreadCount, Message, User } from '@shared/schema';
import { UserListItem } from '@/components/UserListItem';
import { MessageBubble } from '@/components/MessageBubble';
import { MessageInput } from '@/components/MessageInput';
import { TypingIndicator } from '@/components/TypingIndicator';
import { ImageLightbox } from '@/components/ImageLightbox';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { useToast } from '@/hooks/use-toast';
import { apiRequest, queryClient } from '@/lib/queryClient';
import { Menu, LogOut, Search, MessageSquare } from 'lucide-react';
import { format, isToday, isYesterday } from 'date-fns';

export default function Chat() {
  const [, setLocation] = useLocation();
  const { user: currentUser, logout, token } = useAuth();
  const { sendMessage, onMessage, isConnected } = useSocket();
  const { toast } = useToast();
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [typingUsers, setTypingUsers] = useState<Set<string>>(new Set());
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const [userScrolled, setUserScrolled] = useState(false);

  const { data: users = [], isLoading: usersLoading } = useQuery<UserWithUnreadCount[]>({
    queryKey: ['/api/users'],
    refetchInterval: 30000,
  });

  const { data: chatMessages = [], isLoading: messagesLoading } = useQuery<Message[]>({
    queryKey: ['/api/messages', selectedUserId],
    enabled: !!selectedUserId,
  });

  useEffect(() => {
    if (chatMessages) {
      setMessages(chatMessages);
    }
  }, [chatMessages]);

  const selectedUser = users.find(u => u.id === selectedUserId);

  const scrollToBottom = useCallback((force = false) => {
    if (!userScrolled || force) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [userScrolled]);

  useEffect(() => {
    scrollToBottom(true);
  }, [selectedUserId, scrollToBottom]);

  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  const handleScroll = useCallback((event: any) => {
    const target = event.target;
    const isAtBottom = target.scrollHeight - target.scrollTop - target.clientHeight < 100;
    setUserScrolled(!isAtBottom);
  }, []);

  useEffect(() => {
    if (!currentUser) {
      setLocation('/login');
      return;
    }

    const unsubscribe = onMessage((data) => {
      if (data.type === 'message' && data.message) {
        const msg = data.message as Message;
        if (msg.senderId === selectedUserId || msg.receiverId === selectedUserId || 
            msg.senderId === currentUser.id || msg.receiverId === currentUser.id) {
          setMessages(prev => {
            if (prev.find(m => m.id === msg.id)) return prev;
            return [...prev, msg];
          });

          if (msg.receiverId === currentUser.id && msg.senderId === selectedUserId) {
            sendMessage({
              type: 'messageRead',
              messageId: msg.id,
              readerId: currentUser.id,
            });
          }

          queryClient.invalidateQueries({ queryKey: ['/api/users'] });
        }
      } else if (data.type === 'typing') {
        if (data.senderId === selectedUserId) {
          setTypingUsers(prev => new Set(prev).add(data.senderId));
        }
      } else if (data.type === 'stopTyping') {
        setTypingUsers(prev => {
          const next = new Set(prev);
          next.delete(data.senderId);
          return next;
        });
      } else if (data.type === 'presence') {
        queryClient.invalidateQueries({ queryKey: ['/api/users'] });
      } else if (data.type === 'deleteMessage') {
        setMessages(prev =>
          prev.map(m => m.id === data.messageId ? { ...m, isDeleted: true } : m)
        );
      } else if (data.type === 'messageRead') {
        setMessages(prev =>
          prev.map(m => {
            if (m.id === data.messageId) {
              return { ...m, readBy: [...m.readBy, data.readerId] };
            }
            return m;
          })
        );
      }
    });

    return unsubscribe;
  }, [currentUser, selectedUserId, onMessage, sendMessage, setLocation]);

  useEffect(() => {
    if (selectedUserId && messages.length > 0 && currentUser) {
      const unreadMessages = messages.filter(
        m => m.receiverId === currentUser.id && !m.readBy.includes(currentUser.id)
      );
      
      unreadMessages.forEach(msg => {
        sendMessage({
          type: 'messageRead',
          messageId: msg.id,
          readerId: currentUser.id,
        });
      });
    }
  }, [selectedUserId, messages, currentUser, sendMessage]);

  const sendTextMutation = useMutation({
    mutationFn: async (content: string) => {
      return apiRequest<Message>('POST', '/api/messages', {
        receiverId: selectedUserId,
        messageType: 'text',
        content,
      });
    },
    onSuccess: (newMessage) => {
      sendMessage({
        type: 'message',
        message: newMessage,
      });
      queryClient.invalidateQueries({ queryKey: ['/api/users'] });
    },
    onError: (error: any) => {
      toast({
        title: 'Failed to send message',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  const sendImageMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append('image', file);
      formData.append('receiverId', selectedUserId!);
      
      const response = await fetch('/api/messages/image', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });
      
      if (!response.ok) {
        throw new Error('Failed to upload image');
      }
      
      return response.json();
    },
    onSuccess: (newMessage) => {
      sendMessage({
        type: 'image',
        message: newMessage,
      });
      queryClient.invalidateQueries({ queryKey: ['/api/users'] });
    },
    onError: (error: any) => {
      toast({
        title: 'Failed to send image',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  const deleteMessageMutation = useMutation({
    mutationFn: async (messageId: string) => {
      return apiRequest('DELETE', `/api/messages/${messageId}`, {});
    },
    onSuccess: (_, messageId) => {
      sendMessage({
        type: 'deleteMessage',
        messageId,
        requesterId: currentUser!.id,
      });
    },
    onError: (error: any) => {
      toast({
        title: 'Failed to delete message',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  const handleSendText = (content: string) => {
    sendTextMutation.mutate(content);
  };

  const handleSendImage = (file: File) => {
    sendImageMutation.mutate(file);
  };

  const handleTyping = () => {
    if (selectedUserId && isConnected) {
      sendMessage({
        type: 'typing',
        senderId: currentUser!.id,
        receiverId: selectedUserId,
      });
    }
  };

  const handleStopTyping = () => {
    if (selectedUserId && isConnected) {
      sendMessage({
        type: 'stopTyping',
        senderId: currentUser!.id,
        receiverId: selectedUserId,
      });
    }
  };

  const handleLogout = () => {
    logout();
    setLocation('/login');
  };

  const filteredUsers = users.filter(u =>
    u.username.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getDateDivider = (date: Date) => {
    if (isToday(date)) return 'Today';
    if (isYesterday(date)) return 'Yesterday';
    return format(date, 'MMMM d, yyyy');
  };

  const renderMessages = () => {
    let lastDate: string | null = null;
    const elements: JSX.Element[] = [];

    messages.forEach((message, index) => {
      const messageDate = new Date(message.timestamp);
      const dateDivider = getDateDivider(messageDate);

      if (dateDivider !== lastDate) {
        elements.push(
          <div key={`date-${index}`} className="flex justify-center my-4">
            <span className="text-xs text-muted-foreground bg-muted px-3 py-1 rounded-full">
              {dateDivider}
            </span>
          </div>
        );
        lastDate = dateDivider;
      }

      const sender = users.find(u => u.id === message.senderId);
      elements.push(
        <MessageBubble
          key={message.id}
          message={message}
          isOwn={message.senderId === currentUser?.id}
          sender={sender}
          currentUserId={currentUser!.id}
          onDelete={(id) => deleteMessageMutation.mutate(id)}
          onImageClick={setLightboxImage}
        />
      );
    });

    return elements;
  };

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

  const UserListContent = () => (
    <>
      <div className="p-4 border-b">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <MessageSquare className="w-6 h-6 text-primary" />
            <h1 className="text-xl font-semibold">ChatApp</h1>
          </div>
          <Button
            size="icon"
            variant="ghost"
            className="w-10 h-10"
            onClick={handleLogout}
            data-testid="button-logout"
          >
            <LogOut className="w-5 h-5" />
          </Button>
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search users..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 h-10"
            data-testid="input-search"
          />
        </div>
      </div>
      <ScrollArea className="flex-1">
        {usersLoading ? (
          <div className="p-4 space-y-3">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="flex items-center gap-3">
                <Skeleton className="w-12 h-12 rounded-full" />
                <div className="flex-1">
                  <Skeleton className="h-4 w-24 mb-2" />
                  <Skeleton className="h-3 w-32" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-8 text-center">
            <MessageSquare className="w-16 h-16 text-muted-foreground mb-4" />
            <p className="text-sm text-muted-foreground max-w-xs">
              {searchQuery ? 'No users found' : 'No users available'}
            </p>
          </div>
        ) : (
          <div className="divide-y">
            {filteredUsers.map(user => (
              <UserListItem
                key={user.id}
                user={user}
                isActive={selectedUserId === user.id}
                onClick={() => {
                  setSelectedUserId(user.id);
                  setMobileMenuOpen(false);
                }}
              />
            ))}
          </div>
        )}
      </ScrollArea>
    </>
  );

  if (!currentUser) {
    return null;
  }

  return (
    <div className="flex h-screen bg-background">
      <aside className="hidden lg:flex lg:w-80 flex-col border-r">
        <UserListContent />
      </aside>

      <main className="flex-1 flex flex-col">
        {selectedUser ? (
          <>
            <header className="h-16 border-b flex items-center justify-between px-4">
              <div className="flex items-center gap-3">
                <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
                  <SheetTrigger asChild>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="lg:hidden w-10 h-10"
                      data-testid="button-menu"
                    >
                      <Menu className="w-5 h-5" />
                    </Button>
                  </SheetTrigger>
                  <SheetContent side="left" className="p-0 w-80">
                    <div className="flex flex-col h-full">
                      <UserListContent />
                    </div>
                  </SheetContent>
                </Sheet>
                <Avatar className="w-10 h-10">
                  <AvatarImage src={getAvatarUrl(selectedUser)} alt={selectedUser.username} />
                  <AvatarFallback>{getInitials(selectedUser.username)}</AvatarFallback>
                </Avatar>
                <div>
                  <h2 className="text-sm font-medium" data-testid="text-chat-username">
                    {selectedUser.username}
                  </h2>
                  <p className="text-xs text-muted-foreground" data-testid="text-chat-status">
                    {selectedUser.isOnline ? 'Online' : 'Offline'}
                  </p>
                </div>
              </div>
            </header>

            <ScrollArea
              className="flex-1 p-4"
              onScrollCapture={handleScroll}
              data-testid="scroll-messages"
            >
              {messagesLoading ? (
                <div className="space-y-3">
                  {[...Array(5)].map((_, i) => (
                    <div key={i} className={`flex gap-3 ${i % 2 === 0 ? 'flex-row-reverse' : ''}`}>
                      <Skeleton className="w-8 h-8 rounded-full flex-shrink-0" />
                      <Skeleton className={`h-12 ${i % 2 === 0 ? 'w-48' : 'w-64'} rounded-2xl`} />
                    </div>
                  ))}
                </div>
              ) : messages.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center">
                  <MessageSquare className="w-16 h-16 text-muted-foreground mb-4" />
                  <p className="text-sm text-muted-foreground max-w-xs">
                    No messages yet. Start a conversation!
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {renderMessages()}
                  {Array.from(typingUsers).map(userId => {
                    const typingUser = users.find(u => u.id === userId);
                    return typingUser ? (
                      <TypingIndicator key={userId} username={typingUser.username} />
                    ) : null;
                  })}
                  <div ref={messagesEndRef} />
                </div>
              )}
            </ScrollArea>

            <MessageInput
              onSendText={handleSendText}
              onSendImage={handleSendImage}
              onTyping={handleTyping}
              onStopTyping={handleStopTyping}
              disabled={!isConnected || sendTextMutation.isPending || sendImageMutation.isPending}
            />
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
            <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
              <SheetTrigger asChild>
                <Button
                  size="icon"
                  variant="ghost"
                  className="lg:hidden absolute top-4 left-4 w-10 h-10"
                  data-testid="button-menu"
                >
                  <Menu className="w-5 h-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="p-0 w-80">
                <div className="flex flex-col h-full">
                  <UserListContent />
                </div>
              </SheetContent>
            </Sheet>
            <MessageSquare className="w-16 h-16 text-muted-foreground mb-4" />
            <h2 className="text-xl font-semibold mb-2">Select a conversation</h2>
            <p className="text-sm text-muted-foreground max-w-xs">
              Choose a user from the sidebar to start chatting
            </p>
          </div>
        )}
      </main>

      <ImageLightbox imageUrl={lightboxImage} onClose={() => setLightboxImage(null)} />
    </div>
  );
}
