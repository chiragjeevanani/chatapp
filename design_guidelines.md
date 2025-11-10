# Design Guidelines: Real-Time Messaging Application

## Design Approach

**Selected System:** Material Design 3 principles adapted for messaging
**Justification:** Messaging apps require established, familiar interaction patterns. Material Design provides proven components for chat interfaces with strong visual feedback and clear information hierarchy. Drawing inspiration from WhatsApp's clarity and Discord's organization.

**Core Principles:**
- Conversation-first: Messages are the hero, UI recedes
- Immediate feedback: All actions show instant visual response
- Information density: Maximize useful content, minimize chrome
- Familiar patterns: Users shouldn't learn new messaging paradigms

## Typography System

**Font Family:** Inter via Google Fonts CDN
- Primary: Inter (400, 500, 600)
- Monospace: SF Mono for timestamps

**Type Scale:**
- Message content: text-sm (14px) - optimized for reading volume
- User names: text-sm font-medium (14px, 500 weight)
- Timestamps: text-xs (12px) in reduced opacity
- Page headers: text-xl font-semibold (20px, 600 weight)
- Sidebar user names: text-sm font-medium
- Input placeholder: text-sm
- Badges/counts: text-xs font-medium

## Layout System

**Spacing Primitives:** Tailwind units of 1, 2, 3, 4, 6, 8, 12
- Micro spacing (gaps, padding): 1, 2, 3
- Component spacing: 4, 6
- Section spacing: 8, 12
- Consistent rhythm prevents visual clutter

**Grid Structure:**
Desktop (lg+): 320px fixed sidebar + flex-1 chat area
Tablet (md): 280px sidebar + flex-1 chat
Mobile: Full-width with drawer overlay

**Container Constraints:**
- Max chat width: none (fluid)
- Message bubbles: max-w-md for readability
- Sidebar: fixed widths prevent reflow

## Component Library

### Authentication Pages
**Login/Register Cards:**
- Centered modal-style card: max-w-md, p-8
- Form spacing: space-y-6 for inputs
- Input height: h-12 for touch targets
- Button height: h-12, full width
- Logo/header: mb-8 from form start
- Error messages: text-sm, mt-1 below inputs

### Main Chat Layout

**Left Sidebar (User List):**
- Full height with overflow-y-auto
- User item: p-3, hover background transition
- Avatar: w-12 h-12, rounded-full
- Online indicator: w-3 h-3 absolute dot, positioned top-right on avatar
- Unread badge: absolute top-0 right-0, min-w-5 h-5, rounded-full, text-xs, centered text
- Last seen text: text-xs, mt-1, truncate
- Active user: distinct background treatment
- Search/filter input: h-10, sticky top-0, mb-2

**Chat Window Header:**
- Fixed height: h-16
- User info left-aligned: avatar (w-10 h-10) + name + status
- Actions right-aligned: icon buttons w-10 h-10
- Border bottom separator

**Message List:**
- Container: flex-1, overflow-y-auto, p-4
- Message spacing: space-y-3
- Own messages: ml-auto, max-w-md
- Other messages: mr-auto, max-w-md
- Message bubble: p-3, rounded-2xl (own messages) / rounded-2xl (others)
- Avatar for others: w-8 h-8, mr-3, self-end
- Timestamp: text-xs, mt-1, outside bubble
- Image messages: rounded-lg, max-w-sm, cursor-pointer
- Deleted message: p-3, italic, reduced opacity
- Read receipts: text-xs icons, inline with timestamp
- Date dividers: text-xs, text-center, my-4

**Typing Indicator:**
- Position: absolute bottom, p-2
- Animated dots: w-2 h-2, three dots with stagger animation
- Container: inline-flex, items-center, gap-1

**Message Input Area:**
- Fixed height: min-h-16, max-h-32 (grows with content)
- Container: border-top, p-4
- Input layout: flex items-end gap-2
- Textarea: flex-1, resize-none, rounded-lg, p-3, min-h-12
- Image button: w-10 h-10, rounded-full icon button
- Send button: w-10 h-10, rounded-full, only visible when content exists
- Image preview: absolute top, max-h-32, rounded-lg, with close button

### UI Components

**Buttons:**
- Primary: h-10 to h-12, px-6, rounded-lg, font-medium
- Icon buttons: w-10 h-10, rounded-full, centered icon
- Floating action buttons: w-14 h-14, rounded-full, shadow-lg

**Inputs:**
- Standard height: h-12
- Padding: px-4
- Border radius: rounded-lg
- Focus: ring treatment (ring-2)

**Avatars:**
- Small: w-8 h-8 (message list)
- Medium: w-10 h-10 (header)
- Large: w-12 h-12 (sidebar)
- All rounded-full with object-cover

**Badges:**
- Notification: min-w-5 h-5, rounded-full, text-xs
- Status dots: w-2 h-2 to w-3 h-3, rounded-full

**Modals/Overlays:**
- Backdrop: fixed inset-0, backdrop-blur-sm
- Content: max-w-lg, p-6, rounded-xl, centered
- Mobile drawer: slide from left, w-80, h-full

### State Indicators

**Loading States:**
- Skeleton screens for initial load: animate-pulse, rounded elements matching content
- Message sending: reduced opacity (opacity-60) with spinner
- Image uploading: progress overlay on preview

**Empty States:**
- Centered content: flex flex-col items-center justify-center
- Icon: w-16 h-16, mb-4
- Message: text-sm, text-center, max-w-xs

**Hover/Active States:**
- Interactive items: transition-all duration-200
- Hover: subtle background shift
- Active: slight scale-95 or background deepening
- Focus: ring-2 outline

## Responsive Behavior

**Mobile (< 768px):**
- Sidebar becomes full-screen drawer
- Header adds menu toggle (hamburger)
- Message bubbles: max-w-[85%]
- Reduced padding: p-2 instead of p-4
- Input area: compact, icon buttons w-9 h-9

**Tablet (768px - 1024px):**
- Sidebar: w-64
- Normal message widths
- Touch-optimized spacing maintained

**Desktop (1024px+):**
- Sidebar: w-80
- Comfortable spacing
- Hover states active

## Animations

**Minimal, Purposeful Only:**
- New message: slide-in from bottom (150ms ease-out)
- Typing indicator: dot bounce (subtle, continuous during typing)
- Presence changes: fade transition (200ms)
- Hover states: 150ms ease transitions
- NO scroll animations, parallax, or decorative motion

## Accessibility

**Focus Management:**
- Visible focus rings on all interactive elements (ring-2)
- Logical tab order: sidebar → header → messages → input
- Trap focus in modals

**ARIA Labels:**
- Icon buttons: aria-label descriptors
- Online status: aria-live regions
- Message list: role="log" with aria-live="polite"
- Input: proper label associations

**Keyboard Navigation:**
- Enter to send, Shift+Enter for newline
- Esc to close modals/drawers
- Arrow keys in user list

## Images

**Profile Avatars:**
- Placeholder service for demo users (e.g., ui-avatars.com with initials)
- Uploaded avatars: cropped to square, optimized

**Message Images:**
- Thumbnails: max-w-sm in chat, maintain aspect ratio
- Full view modal: click to open lightbox overlay
- Loading state: skeleton with spinner

**No Hero Image:** This is a functional app interface, not a landing page. Focus is entirely on the chat functionality.