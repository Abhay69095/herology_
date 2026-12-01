import React, { useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import { ExternalLink, LogOut, MessageSquare, RefreshCw, Send, ShieldAlert } from 'lucide-react';
import {
  CHAT_CONSOLE_CONFIG_URL,
  GoogleChatApiError,
  initChatAuth,
  listChatSpaces,
  listSpaceMessages,
  sendSpaceMessage,
  signInWithGoogleForChat,
  signOutGoogleChat,
  type ChatMessage,
  type ChatSpace,
} from '../services/googleChat';
import { useStore } from '../context/StoreContext';

export function GoogleChatConcierge({ prefillTopic }: { prefillTopic?: string }) {
  const { showToast } = useStore();
  const [needsAuth, setNeedsAuth] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [isSigningIn, setIsSigningIn] = useState(false);

  const [spaces, setSpaces] = useState<ChatSpace[]>([]);
  const [selectedSpace, setSelectedSpace] = useState<string>('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loadingSpaces, setLoadingSpaces] = useState(false);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [apiError, setApiError] = useState<{
    message: string;
    isChatAppUnconfigured: boolean;
  } | null>(null);

  const [draftText, setDraftText] = useState(
    prefillTopic
      ? `Hello HOROLOGY Concierge, I would like private consultation details regarding ${prefillTopic}.`
      : ''
  );
  const [pendingConfirmMessage, setPendingConfirmMessage] = useState<string | null>(null);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    const unsubscribe = initChatAuth(
      (authUser, token) => {
        setUser(authUser);
        setAccessToken(token);
        setNeedsAuth(false);
      },
      () => {
        setUser(null);
        setAccessToken(null);
        setNeedsAuth(true);
      }
    );
    return () => unsubscribe();
  }, []);

  const fetchSpaces = async (token: string) => {
    setLoadingSpaces(true);
    setApiError(null);
    try {
      const list = await listChatSpaces(token);
      setSpaces(list);
      if (list.length > 0 && !selectedSpace) {
        setSelectedSpace(list[0].name);
      }
    } catch (err) {
      if (err instanceof GoogleChatApiError) {
        setApiError({
          message: err.message,
          isChatAppUnconfigured: err.isChatAppUnconfigured,
        });
      } else {
        setApiError({
          message: err instanceof Error ? err.message : 'Unable to connect to Google Chat.',
          isChatAppUnconfigured: false,
        });
      }
    } finally {
      setLoadingSpaces(false);
    }
  };

  const fetchMessages = async (token: string, spaceName: string) => {
    if (!spaceName) return;
    setLoadingMessages(true);
    setApiError(null);
    try {
      const list = await listSpaceMessages(token, spaceName);
      setMessages(list);
    } catch (err) {
      if (err instanceof GoogleChatApiError) {
        setApiError({
          message: err.message,
          isChatAppUnconfigured: err.isChatAppUnconfigured,
        });
      } else {
        setApiError({
          message: err instanceof Error ? err.message : 'Unable to load messages.',
          isChatAppUnconfigured: false,
        });
      }
    } finally {
      setLoadingMessages(false);
    }
  };

  useEffect(() => {
    if (accessToken) {
      fetchSpaces(accessToken);
    }
  }, [accessToken]);

  useEffect(() => {
    if (accessToken && selectedSpace) {
      fetchMessages(accessToken, selectedSpace);
    }
  }, [accessToken, selectedSpace]);

  const handleSignIn = async () => {
    setIsSigningIn(true);
    setApiError(null);
    try {
      const { user: authUser, accessToken: token } = await signInWithGoogleForChat();
      setUser(authUser);
      setAccessToken(token);
      setNeedsAuth(false);
      showToast('Signed in with Google for Boutique Concierge.', 'success');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Google Sign-In was cancelled or failed.';
      setApiError({ message: msg, isChatAppUnconfigured: false });
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    await signOutGoogleChat();
    setSpaces([]);
    setMessages([]);
    setSelectedSpace('');
    setApiError(null);
    showToast('Signed out of Google Chat Concierge.', 'info');
  };

  const handleRequestSend = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = draftText.trim();
    if (!trimmed || !selectedSpace) return;
    setPendingConfirmMessage(trimmed);
  };

  const handleConfirmSend = async () => {
    if (!accessToken || !selectedSpace || !pendingConfirmMessage) return;
    setSending(true);
    setApiError(null);
    try {
      await sendSpaceMessage(accessToken, selectedSpace, pendingConfirmMessage);
      setDraftText('');
      setPendingConfirmMessage(null);
      showToast('Message delivered to Google Chat space.', 'success');
      await fetchMessages(accessToken, selectedSpace);
    } catch (err) {
      if (err instanceof GoogleChatApiError) {
        setApiError({
          message: err.message,
          isChatAppUnconfigured: err.isChatAppUnconfigured,
        });
      } else {
        setApiError({
          message: err instanceof Error ? err.message : 'Failed to send Google Chat message.',
          isChatAppUnconfigured: false,
        });
      }
      setPendingConfirmMessage(null);
    } finally {
      setSending(false);
    }
  };

  const activeSpaceObj = spaces.find((s) => s.name === selectedSpace);

  return (
    <div className="border border-[#1E1918]/15 bg-[#FFF9F0] p-6 md:p-8">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#1E1918]/10 pb-5">
        <div>
          <p className="text-xs font-semibold tracking-[0.18em] text-[#790B13] uppercase">
            Private Client Services
          </p>
          <h3 className="mt-1 font-serif text-2xl font-medium text-[#1E1918]">
            Google Chat Boutique Concierge
          </h3>
          <p className="mt-1 text-sm text-[#5C524E]">
            Connect your Google Workspace account to view boutique spaces and message our horology specialists directly.
          </p>
        </div>

        {!needsAuth && user && (
          <div className="flex items-center gap-3">
            <span className="text-xs text-[#5C524E]">{user.email}</span>
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-1.5 border border-[#1E1918]/20 px-3 py-1.5 text-xs font-medium text-[#1E1918] transition-colors hover:border-[#790B13] hover:text-[#790B13]"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        )}
      </div>

      {needsAuth ? (
        <div className="py-8">
          <p className="mb-5 max-w-xl text-sm leading-relaxed text-[#5C524E]">
            Sign in with a Business or Enterprise Google Workspace account enabled for Google Chat to list spaces and send concierge inquiries. Consumer <code className="font-mono text-xs">@gmail.com</code> accounts are not supported by the Google Chat API.
          </p>
          <button
            type="button"
            onClick={handleSignIn}
            disabled={isSigningIn}
            className="gsi-material-button"
          >
            <div className="gsi-material-button-state" />
            <div className="gsi-material-button-content-wrapper">
              <div className="gsi-material-button-icon">
                <svg
                  version="1.1"
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 48 48"
                  style={{ display: 'block' }}
                >
                  <path
                    fill="#EA4335"
                    d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
                  />
                  <path
                    fill="#4285F4"
                    d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
                  />
                  <path
                    fill="#34A853"
                    d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
                  />
                  <path fill="none" d="M0 0h48v48H0z" />
                </svg>
              </div>
              <span className="gsi-material-button-contents">
                {isSigningIn ? 'Connecting...' : 'Sign in with Google'}
              </span>
            </div>
          </button>
          {apiError && (
            <p className="mt-4 text-sm text-[#790B13]">{apiError.message}</p>
          )}
        </div>
      ) : (
        <div className="mt-6 space-y-5">
          {apiError && (
            <div className="border border-[#790B13]/30 bg-[#FFF0DC] p-4">
              <div className="flex items-start gap-3">
                <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-[#790B13]" />
                <div className="text-sm text-[#1E1918]">
                  <p className="font-semibold text-[#790B13]">Google Chat Configuration Notice</p>
                  <p className="mt-1">{apiError.message}</p>
                  {apiError.isChatAppUnconfigured && (
                    <a
                      href={CHAT_CONSOLE_CONFIG_URL}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-2 inline-flex items-center gap-1.5 font-medium text-[#790B13] underline underline-offset-4"
                    >
                      <span>Configure Google Chat App in Cloud Console</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
              </div>
            </div>
          )}

          <div className="grid gap-6 md:grid-cols-12">
            {/* Spaces Column */}
            <div className="md:col-span-4">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-semibold tracking-wider text-[#5C524E] uppercase">
                  Your Chat Spaces
                </span>
                <button
                  type="button"
                  onClick={() => accessToken && fetchSpaces(accessToken)}
                  disabled={loadingSpaces}
                  className="inline-flex items-center gap-1 text-xs text-[#790B13] hover:underline"
                >
                  <RefreshCw className={`h-3 w-3 ${loadingSpaces ? 'animate-spin' : ''}`} />
                  <span>Refresh</span>
                </button>
              </div>

              {loadingSpaces ? (
                <p className="py-4 text-sm text-[#5C524E]">Loading spaces...</p>
              ) : spaces.length === 0 ? (
                <div className="border border-[#1E1918]/10 bg-[#FFF0DC]/40 p-4 text-xs leading-relaxed text-[#5C524E]">
                  No Google Chat spaces found for this Workspace account. Create or join a space in Google Chat to begin messaging.
                </div>
              ) : (
                <div className="space-y-1.5">
                  {spaces.map((space) => {
                    const active = space.name === selectedSpace;
                    return (
                      <button
                        key={space.name}
                        type="button"
                        onClick={() => setSelectedSpace(space.name)}
                        className={`flex w-full items-center gap-2.5 border px-3 py-2.5 text-left text-sm transition-colors ${
                          active
                            ? 'border-[#790B13] bg-[#790B13] text-[#FFF0DC]'
                            : 'border-[#1E1918]/12 bg-white text-[#1E1918] hover:border-[#790B13]'
                        }`}
                      >
                        <MessageSquare className="h-4 w-4 shrink-0" />
                        <span className="truncate font-medium">
                          {space.displayName || space.name}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Messages & Composer Column */}
            <div className="flex flex-col border border-[#1E1918]/12 bg-white md:col-span-8">
              <div className="flex items-center justify-between border-b border-[#1E1918]/10 px-4 py-3">
                <span className="text-sm font-semibold text-[#1E1918]">
                  {activeSpaceObj?.displayName || (selectedSpace ? selectedSpace : 'Select a space')}
                </span>
                {selectedSpace && accessToken && (
                  <button
                    type="button"
                    onClick={() => fetchMessages(accessToken, selectedSpace)}
                    disabled={loadingMessages}
                    className="text-xs text-[#790B13] hover:underline"
                  >
                    {loadingMessages ? 'Updating...' : 'Reload Messages'}
                  </button>
                )}
              </div>

              <div className="h-64 space-y-3 overflow-y-auto p-4">
                {!selectedSpace ? (
                  <p className="text-sm text-[#5C524E]">
                    Select a Google Chat space on the left to view recent boutique messages.
                  </p>
                ) : loadingMessages ? (
                  <p className="text-sm text-[#5C524E]">Loading conversation...</p>
                ) : messages.length === 0 ? (
                  <p className="text-sm text-[#5C524E]">No messages in this space yet.</p>
                ) : (
                  messages.map((msg) => (
                    <div key={msg.name} className="border-b border-[#1E1918]/8 pb-2.5 last:border-b-0">
                      <div className="flex items-baseline justify-between gap-2 text-xs text-[#5C524E]">
                        <span className="font-semibold text-[#1E1918]">
                          {msg.sender?.displayName || 'Workspace Member'}
                        </span>
                        {msg.createTime && (
                          <span className="tabular-nums">
                            {new Date(msg.createTime).toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-sm text-[#1E1918]">{msg.text || '(Attachment)'}</p>
                    </div>
                  ))
                )}
              </div>

              <form
                onSubmit={handleRequestSend}
                className="flex gap-2 border-t border-[#1E1918]/10 p-3"
              >
                <label htmlFor="chat-concierge-input" className="sr-only">
                  Message to Google Chat space
                </label>
                <input
                  id="chat-concierge-input"
                  type="text"
                  value={draftText}
                  onChange={(e) => setDraftText(e.target.value)}
                  disabled={!selectedSpace}
                  placeholder={
                    selectedSpace
                      ? 'Write a concierge message to this space...'
                      : 'Select a space to message'
                  }
                  className="flex-1 border border-[#1E1918]/20 bg-[#FFF9F0] px-3 py-2 text-sm text-[#1E1918] outline-none focus:border-[#790B13] disabled:opacity-50"
                />
                <button
                  type="submit"
                  disabled={!selectedSpace || !draftText.trim()}
                  className="inline-flex items-center gap-1.5 bg-[#790B13] px-4 py-2 text-xs font-semibold tracking-wider text-[#FFF0DC] uppercase transition-colors hover:bg-[#5A070D] disabled:opacity-40"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>Send</span>
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Explicit User Confirmation Dialog before sending message to Google Chat */}
      {pendingConfirmMessage !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="chat-confirm-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        >
          <div className="w-full max-w-md border border-[#1E1918]/15 bg-[#FFF9F0] p-6 shadow-xl">
            <h4 id="chat-confirm-title" className="font-serif text-2xl text-[#1E1918]">
              Confirm Google Chat Message
            </h4>
            <p className="mt-2 text-sm text-[#5C524E]">
              You are about to send the following message to{' '}
              <strong className="text-[#1E1918]">
                {activeSpaceObj?.displayName || selectedSpace}
              </strong>
              :
            </p>
            <blockquote className="mt-3 border border-[#1E1918]/12 bg-white p-3 text-sm text-[#1E1918]">
              {pendingConfirmMessage}
            </blockquote>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setPendingConfirmMessage(null)}
                disabled={sending}
                className="border border-[#1E1918]/20 px-4 py-2 text-xs font-semibold tracking-wider text-[#1E1918] uppercase hover:border-[#1E1918]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmSend}
                disabled={sending}
                className="bg-[#790B13] px-5 py-2 text-xs font-semibold tracking-wider text-[#FFF0DC] uppercase hover:bg-[#5A070D] disabled:opacity-60"
              >
                {sending ? 'Sending...' : 'Confirm & Send'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
