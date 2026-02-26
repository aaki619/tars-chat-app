"use client";

import { useConvexAuth, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useEffect } from "react";
import { SignInButton, UserButton, SignedIn, SignedOut } from "@clerk/nextjs";
import Link from "next/link";

export default function Home() {
  const { isAuthenticated } = useConvexAuth();
  const storeUser = useMutation(api.users.storeUser);

   
  useEffect(() => {
    if (isAuthenticated) {
      storeUser();
    }
  }, [isAuthenticated, storeUser]);

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-b from-blue-50 to-white p-24">
      <div className="text-center space-y-6">
        <h1 className="text-5xl font-extrabold text-blue-600 tracking-tight">
          Tars Chat App
        </h1>
        <p className="text-gray-600 text-lg">
          Internship Coding Challenge 2026 - Real-time Messaging
        </p>
        
        <SignedOut>
          <div className="bg-white p-8 rounded-2xl shadow-xl border border-gray-100">
            <p className="mb-6 text-gray-500 font-medium">Please sign in to start chatting</p>
            <SignInButton mode="modal">
              <button className="bg-blue-600 text-white px-8 py-3 rounded-full font-semibold hover:bg-blue-700 transition-all transform hover:scale-105 shadow-lg">
                Sign In with Google
              </button>
            </SignInButton>
          </div>
        </SignedOut>

        <SignedIn>
          <div className="flex flex-col items-center space-y-6 bg-white p-10 rounded-2xl shadow-xl border border-green-100">
            <div className="p-1 bg-green-500 rounded-full">
              <UserButton afterSignOutUrl="/" />
            </div>
            <div className="text-center">
              <p className="text-green-600 font-bold text-xl italic">✓ Account Synced</p>
              <p className="text-gray-500 text-sm">Welcome back to your workspace</p>
            </div>
            
            <Link href="/dashboard">
              <button className="bg-gray-900 text-white px-10 py-4 rounded-xl font-bold hover:bg-black transition-all shadow-2xl flex items-center gap-2">
                Go to Chat Dashboard →
              </button>
            </Link>
          </div>
        </SignedIn>
      </div>
    </main>
  );
}