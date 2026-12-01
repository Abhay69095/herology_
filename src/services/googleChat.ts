import { initializeApp, getApps } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  type User,
} from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';

export const GOOGLE_CHAT_SCOPES = [
  'https://www.googleapis.com/auth/chat.spaces.readonly',
  'https://www.googleapis.com/auth/chat.messages.readonly',
  'https://www.googleapis.com/auth/chat.messages.create',
] as const;

export const CHAT_CONSOLE_CONFIG_URL = `https://console.cloud.google.com/apis/api/chat.googleapis.com/hangouts-chat?project=${firebaseConfig.projectId}`;

const app = getApps().length > 0 ? getApps()[0] : initializeApp(firebaseConfig);
const auth = getAuth(app);

const provider = new GoogleAuthProvider();
for (const scope of GOOGLE_CHAT_SCOPES) {
  provider.addScope(scope);
}

let isSigningIn = false;
// Access token strictly cached in memory (never localStorage or sessionStorage)
let cachedAccessToken: string | null = null;

export function initChatAuth(
  onAuthSuccess?: (user: User, token: string) => void,
  onAuthFailure?: () => void
) {
  return onAuthStateChanged(auth, (user: User | null) => {
    if (user) {
      if (cachedAccessToken) {
        onAuthSuccess?.(user, cachedAccessToken);
      } else if (!isSigningIn) {
        cachedAccessToken = null;
        onAuthFailure?.();
      }
    } else {
      cachedAccessToken = null;
      onAuthFailure?.();
    }
  });
}

export async function signInWithGoogleForChat(): Promise<{
  user: User;
  accessToken: string;
}> {
  isSigningIn = true;
  try {
    const result = await signInWithPopup(auth, provider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (!credential?.accessToken) {
      throw new Error('Could not retrieve a Google Chat access token.');
    }
    cachedAccessToken = credential.accessToken;
    return { user: result.user, accessToken: cachedAccessToken };
  } finally {
    isSigningIn = false;
  }
}

export async function getChatAccessToken(): Promise<string | null> {
  return cachedAccessToken;
}

export async function signOutGoogleChat(): Promise<void> {
  await auth.signOut();
  cachedAccessToken = null;
}

export interface ChatSpace {
  name: string;
  displayName?: string;
  spaceType?: string;
  type?: string;
}

export interface ChatMessage {
  name: string;
  text?: string;
  createTime?: string;
  sender?: {
    name?: string;
    displayName?: string;
    type?: string;
  };
}

export class GoogleChatApiError extends Error {
  status: number;
  isChatAppUnconfigured: boolean;

  constructor(message: string, status: number, isChatAppUnconfigured = false) {
    super(message);
    this.status = status;
    this.isChatAppUnconfigured = isChatAppUnconfigured;
  }
}

async function parseChatError(res: Response): Promise<GoogleChatApiError> {
  let msg = `Google Chat API error (${res.status})`;
  let unconfigured = false;
  try {
    const payload = await res.json();
    const apiMsg = payload?.error?.message || msg;
    msg = apiMsg;
    if (
      res.status === 404 &&
      /chat app not found|configure the app/i.test(apiMsg)
    ) {
      unconfigured = true;
    }
  } catch {
    // fallback message
  }
  return new GoogleChatApiError(msg, res.status, unconfigured);
}

export async function listChatSpaces(accessToken: string): Promise<ChatSpace[]> {
  const res = await fetch('https://chat.googleapis.com/v1/spaces?pageSize=20', {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });
  if (!res.ok) {
    throw await parseChatError(res);
  }
  const data = await res.json();
  return Array.isArray(data.spaces) ? data.spaces : [];
}

export async function listSpaceMessages(
  accessToken: string,
  spaceName: string
): Promise<ChatMessage[]> {
  const res = await fetch(
    `https://chat.googleapis.com/v1/${spaceName}/messages?pageSize=25&orderBy=createTime%20desc`,
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    }
  );
  if (!res.ok) {
    throw await parseChatError(res);
  }
  const data = await res.json();
  const list = Array.isArray(data.messages) ? (data.messages as ChatMessage[]) : [];
  return [...list].reverse();
}

export async function sendSpaceMessage(
  accessToken: string,
  spaceName: string,
  text: string
): Promise<ChatMessage> {
  const res = await fetch(`https://chat.googleapis.com/v1/${spaceName}/messages`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ text }),
  });
  if (!res.ok) {
    throw await parseChatError(res);
  }
  return (await res.json()) as ChatMessage;
}
