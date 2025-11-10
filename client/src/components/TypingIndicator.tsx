export function TypingIndicator({ username }: { username: string }) {
  return (
    <div className="flex items-center gap-2 p-2" data-testid="typing-indicator">
      <span className="text-xs text-muted-foreground">{username} is typing</span>
      <div className="inline-flex items-center gap-1">
        <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
        <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
        <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
      </div>
    </div>
  );
}
