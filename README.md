# Tars Chat App - Internship Coding Challenge 2026

A real-time, full-stack chat application built for the Tars Full-stack Engineer Internship challenge.

##  Live Demo
[Insert your Vercel Link Here]

## ✨ Features Implemented (All 14 Requirements)
1. **Authentication**: Secure login/logout via Clerk.
2. **User List & Search**: Discovery of all registered users with real-time search.
3. **One-on-One DMs**: Private real-time messaging using Convex.
4. **Smart Timestamps**: Contextual time/date display (Today, Older, Different Year).
5. **Empty States**: Helpful messages for no chats or search results.
6. **Responsive Layout**: Mobile-first design with Tailwind CSS.
7. **Online/Offline Status**: Real-time green indicators and "Last Seen" tracking.
8. **Typing Indicator**: Debounced "typing..." animation.
9. **Unread Message Count**: Real-time notification badges in the sidebar.
10. **Smart Auto-Scroll**: Automatic scrolling to new messages with manual override.
11. **Delete Messages**: Soft delete functionality for user's own messages.
12. **File/Image Sharing**: Support for uploading and viewing images in chat.
13. **Loading States**: Smooth UI transitions and skeleton loaders.
14. **Group Chat**: Ability to create and participate in multi-user groups.

##  Tech Stack
- **Frontend**: Next.js 14, Tailwind CSS, Lucide React
- **Backend**: Convex (Real-time Database & Functions)
- **Auth**: Clerk

##  Installation
1. Clone the repo: `git clone https://github.com/aaki619/tars-chat-app.git`
2. Install dependencies: `npm install`
3. Set up `.env.local` with your Clerk and Convex keys.
4. Run development server: `npx convex dev` and `npm run dev`
