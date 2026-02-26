
"use client";

import { useQuery, useMutation, useConvexAuth } from "convex/react";
import { api } from "@/convex/_generated/api";
import { UserButton, useUser } from "@clerk/nextjs";
import { Search, MessageSquare, Send, ArrowLeft, Users, Image as ImageIcon, Loader2, Trash2, Plus, Info, Check, CheckCheck, ChevronDown } from "lucide-react";
import { useState, useEffect, useRef } from "react";

function UnreadBadge({ convId, userId }: { convId: any, userId: any }) {
  const count = useQuery(api.conversations.getUnreadCount, { conversationId: convId, userId: userId });
  if (!count || count === 0) return null;
  return <span className="bg-red-500 text-white text-[10px] font-bold h-5 w-5 flex items-center justify-center rounded-full ml-2">{count}</span>;
}

function formatTimestamp(time: number) {
  const date = new Date(time);
  const now = new Date();
  if (date.toDateString() === now.toDateString()) {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }
  return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
}

export default function DashboardPage() {
  const { isAuthenticated } = useConvexAuth();
  const { user: clerkUser } = useUser();
  const users = useQuery(api.users.getAllUsers);
  const conversations = useQuery(api.conversations.getMyConversations);
  const [isMounted, setIsMounted] = useState(false);

  const currentUser = users?.find(u => u.tokenIdentifier.includes(clerkUser?.id || ""));

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedConversation, setSelectedConversation] = useState<any>(null);
  const [conversationId, setConversationId] = useState<any>(null);
  const [messageText, setMessageText] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const [isGroupModalOpen, setIsGroupModalOpen] = useState(false);
  const [groupName, setGroupName] = useState("");
  const [selectedMembers, setSelectedMembers] = useState<string[]>([]);

  const otherUserId = selectedConversation?.isGroup 
    ? null 
    : (selectedConversation?.participants 
        ? selectedConversation.participants.find((id: any) => id !== currentUser?._id)
        : selectedConversation?._id);

  const presence = useQuery(api.presence.getUserPresence, otherUserId ? { userId: otherUserId } : "skip");
  const isOtherTyping = useQuery(api.presence.getTypingIndicator, (conversationId && otherUserId) ? { conversationId, otherUserId } : "skip");

  const startChat = useMutation(api.conversations.getOrCreateConversation);
  const sendMsg = useMutation(api.conversations.sendMessage);
  const updatePresence = useMutation(api.presence.updatePresence);
  const markAsSeen = useMutation(api.conversations.markAsSeen);
  const generateUploadUrl = useMutation(api.conversations.generateUploadUrl);
  const deleteMsg = useMutation(api.conversations.deleteMessage);
  const createNewGroup = useMutation(api.conversations.createGroup);

  const messages = useQuery(api.conversations.getMessages, conversationId ? { conversationId } : "skip");

  useEffect(() => { setIsMounted(true); }, []);
  
  useEffect(() => {
    if (conversationId && messages) markAsSeen({ conversationId });
  }, [messages, conversationId, markAsSeen]);

  // FIX: Heartbeat and Typing Logic
  useEffect(() => {
    
    const heartbeat = setInterval(() => {
      updatePresence({ typingIn: messageText.length > 0 ? conversationId : undefined });
    }, 10000);
 
    if (conversationId && messageText.length > 0) {
      updatePresence({ typingIn: conversationId });
    }

    const typingTimer = setTimeout(() => {
      updatePresence({ typingIn: undefined });
    }, 2000);

    return () => {
      clearInterval(heartbeat);
      clearTimeout(typingTimer);
    };
  }, [messageText, conversationId, updatePresence]);

  const scrollRef = useRef<HTMLDivElement>(null);
  useEffect(() => { scrollRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);

  const handleUserClick = async (user: any) => {
    const id = await startChat({ otherUserId: user._id });
    setConversationId(id);
    setSelectedConversation(user);
  };

  const handleConversationClick = (conv: any) => {
    setConversationId(conv._id);
    if (conv.isGroup) {
      setSelectedConversation(conv);
    } else {
      const otherId = conv.participants.find((id: any) => id !== currentUser?._id);
      const otherUser = users?.find(u => u._id === otherId);
      setSelectedConversation(otherUser || conv);
    }
  };

  if (!isMounted) return null;

  return (
    <div className="flex h-screen bg-white overflow-hidden text-gray-900 font-sans">
      <aside className={`w-full md:w-96 border-r flex flex-col bg-gray-50 ${conversationId ? 'hidden md:flex' : 'flex'}`}>
        <div className="p-4 border-b bg-white flex items-center justify-between shadow-sm">
          <div className="flex items-center gap-2 text-blue-600 font-bold text-xl"><Users size={24} /> Tars Chat</div>
          <div className="flex gap-2 items-center">
             <button onClick={() => setIsGroupModalOpen(true)} className="p-2 bg-blue-50 text-blue-600 rounded-full hover:bg-blue-100 transition-colors"><Plus size={20} /></button>
             <UserButton />
          </div>
        </div>

        <div className="p-4 bg-white">
          <div className="relative group">
            <Search className="absolute left-3 top-3 text-gray-400" size={18} />
            <input type="text" placeholder="Search chats..." className="w-full pl-10 pr-4 py-2.5 bg-gray-100 rounded-xl outline-none focus:ring-2 focus:ring-blue-500/20" onChange={(e) => setSearchTerm(e.target.value)} />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-2">
          <p className="text-[10px] font-bold text-gray-400 px-4 mb-2 uppercase tracking-wider">Your Chats</p>
          {conversations?.map((conv) => {
            const otherUser = users?.find(u => u._id === conv.participants.find((p:any) => p !== currentUser?._id));
            return (
              <div key={conv._id} onClick={() => handleConversationClick(conv)} className={`flex items-center gap-4 p-4 mx-2 my-1 rounded-2xl cursor-pointer transition-all ${conversationId === conv._id ? "bg-blue-600 text-white shadow-lg" : "hover:bg-white hover:shadow-sm"}`}>
                <div className="w-12 h-12 rounded-full bg-blue-100 overflow-hidden border-2 border-white shadow-sm relative flex items-center justify-center">
                  {conv.isGroup ? <Users className="text-blue-600" /> : <img src={otherUser?.image || "/placeholder.png"} className="w-full h-full object-cover" alt="" />}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-center">
                    <h3 className="font-semibold truncate">{conv.isGroup ? conv.name : otherUser?.name}</h3>
                    {currentUser && conversationId !== conv._id && <UnreadBadge convId={conv._id} userId={currentUser._id} />}
                  </div>
                  <p className={`text-xs truncate ${conversationId === conv._id ? "text-blue-100" : "text-gray-500"}`}>Click to message</p>
                </div>
              </div>
            );
          })}

          <p className="text-[10px] font-bold text-gray-400 px-4 mt-6 mb-2 uppercase tracking-wider">All Users</p>
          {users?.filter(u => u._id !== currentUser?._id && u.name.toLowerCase().includes(searchTerm.toLowerCase())).map((user) => (
            <div key={user._id} onClick={() => handleUserClick(user)} className="flex items-center gap-4 p-4 mx-2 my-1 rounded-2xl cursor-pointer hover:bg-white transition-all opacity-80 hover:opacity-100">
              <img src={user.image} className="w-10 h-10 rounded-full border border-gray-200 shadow-sm" alt="" />
              <h3 className="font-medium text-sm text-gray-700">{user.name}</h3>
            </div>
          ))}
        </div>
      </aside>

      <main className={`flex-1 flex flex-col bg-white ${!conversationId ? 'hidden md:flex' : 'flex'}`}>
        {conversationId ? (
          <>
            <header className="p-4 border-b flex items-center gap-4 bg-white/90 sticky top-0 z-10 backdrop-blur-md">
              <button onClick={() => setConversationId(null)} className="md:hidden p-2 hover:bg-gray-100 rounded-full transition-colors"><ArrowLeft size={24} /></button>
              <div className="w-10 h-10 rounded-full bg-blue-100 overflow-hidden border ring-2 ring-blue-50 flex items-center justify-center">
                {selectedConversation?.isGroup ? <Users className="text-blue-600" /> : <img src={selectedConversation?.image || "/placeholder.png"} className="w-full h-full object-cover" alt="" />}
              </div>
              <div>
                <h2 className="font-bold leading-tight">{selectedConversation?.name}</h2>
                <div className="flex items-center gap-2">
                  {!selectedConversation?.isGroup && (
                    <>
                      {presence?.status === "online" ? (
                        <><div className="w-2 h-2 bg-green-500 rounded-full"></div><span className="text-[11px] text-green-600 font-bold">Online</span></>
                      ) : (
                        <span className="text-[11px] text-gray-500">{presence?.lastSeen ? `Last seen ${formatTimestamp(presence.lastSeen)}` : "Offline"}</span>
                      )}
                    </>
                  )}
                  {isOtherTyping && <span className="text-[11px] text-blue-500 font-bold italic animate-pulse ml-2">typing...</span>}
                </div>
              </div>
            </header>

            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/50">
              {messages?.map((msg: any) => {
                const isMe = String(msg.senderId) === String(currentUser?._id);
                return (
                  <div key={msg._id} className={`group flex items-center gap-2 ${!isMe ? "justify-start" : "justify-end flex-row-reverse"}`}>
                    {isMe && <button onClick={() => deleteMsg({ messageId: msg._id })} className="opacity-0 group-hover:opacity-100 p-2 text-gray-400 hover:text-red-500 transition-all active:scale-95"><Trash2 size={16} /></button>}
                    <div className={`max-w-[75%] p-3.5 rounded-2xl shadow-md relative ${!isMe ? "bg-white text-gray-800 rounded-tl-none border border-gray-100" : "bg-blue-600 text-white rounded-tr-none"}`}>
                      {msg.format === "image" ? <img src={msg.body} className="rounded-lg max-h-60 w-full object-cover mb-1 shadow-sm" alt="" /> : <p className="text-[15px] leading-relaxed pr-8">{msg.body}</p>}
                      <div className="flex items-center justify-end gap-1 mt-1 opacity-90 text-[10px]">
                        <span>{formatTimestamp(msg._creationTime)}</span>
                        {isMe && <span className="flex items-center">{msg.seen === true ? <CheckCheck size={16} className="text-[#34B7F1] ml-0.5" strokeWidth={4} /> : <Check size={16} className="text-gray-300 ml-0.5" strokeWidth={2} />}</span>}
                      </div>
                    </div>
                  </div>
                );
              })}
              <div ref={scrollRef} />
            </div>

            <form onSubmit={(e) => { e.preventDefault(); if (messageText.trim()) { sendMsg({ body: messageText, conversationId, format: "text" }); setMessageText(""); } }} className="p-4 bg-white border-t flex gap-3 items-center">
              <div className="flex-1 flex items-center bg-gray-100 rounded-2xl px-3 shadow-inner focus-within:ring-2 focus-within:ring-blue-500/20 transition-all">
                <button type="button" onClick={() => (document.getElementById('fileInput') as HTMLInputElement).click()} className="p-2 text-gray-500 hover:text-blue-600 transition-colors">{isUploading ? <Loader2 className="animate-spin" size={20} /> : <ImageIcon size={20} />}</button>
                <input type="file" id="fileInput" className="hidden" accept="image/*" onChange={async (e) => {
                  const file = e.target.files?.[0]; if (!file || !conversationId) return; setIsUploading(true);
                  try {
                    const postUrl = await generateUploadUrl();
                    const result = await fetch(postUrl, { method: "POST", body: file });
                    const { storageId } = await result.json();
                    await sendMsg({ body: storageId, format: "image", conversationId });
                  } finally { setIsUploading(false); }
                }} />
                <input type="text" value={messageText} onChange={(e) => setMessageText(e.target.value)} placeholder="Write a message..." className="flex-1 p-3.5 bg-transparent outline-none text-[15px]" />
              </div>
              <button type="submit" disabled={!messageText.trim()} className="p-3.5 bg-blue-600 text-white rounded-2xl shadow-md active:scale-95 transition-all"><Send size={20} /></button>
            </form>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center bg-gray-50/30 text-gray-400">
            <MessageSquare size={48} className="text-blue-500 opacity-40 mb-4" />
            <h2 className="text-xl font-bold text-gray-700">Select a contact</h2>
            <p className="text-sm">Start a real-time conversation</p>
          </div>
        )}
      </main>

      {/* Group Modal */}
      {isGroupModalOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl w-full max-w-md p-6 shadow-2xl animate-in zoom-in duration-200">
            <h2 className="text-2xl font-bold mb-4 text-gray-800">New Group</h2>
            <input type="text" placeholder="Group Name" className="w-full p-3 bg-gray-50 rounded-xl mb-4 outline-none border focus:border-blue-500 transition-all" value={groupName} onChange={(e) => setGroupName(e.target.value)} />
            <div className="max-h-48 overflow-y-auto mb-6 space-y-1">
              {users?.filter(u => u._id !== currentUser?._id).map(u => (
                <label key={u._id} className="flex items-center gap-3 p-2 hover:bg-gray-50 rounded-lg cursor-pointer transition-colors">
                  <input type="checkbox" className="w-5 h-5 text-blue-600" onChange={(e) => e.target.checked ? setSelectedMembers([...selectedMembers, u._id]) : setSelectedMembers(selectedMembers.filter(id => id !== u._id))} />
                  <span className="font-medium text-gray-700">{u.name}</span>
                </label>
              ))}
            </div>
            <div className="flex gap-3">
              <button onClick={() => setIsGroupModalOpen(false)} className="flex-1 p-3 bg-gray-100 rounded-xl font-bold text-gray-600 hover:bg-gray-200 transition-colors">Cancel</button>
              <button onClick={async () => { await createNewGroup({ name: groupName, participantIds: selectedMembers as any }); setIsGroupModalOpen(false); }} className="flex-1 p-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-colors">Create</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}