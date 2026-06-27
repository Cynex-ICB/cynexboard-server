export interface User {
  id: string;
  email: string;
  name: string;
  avatarUrl: string | null;
  role: UserRole;
  createdAt: string;
  updatedAt: string;
}

export type UserRole = 'teacher' | 'student' | 'admin';

export interface Board {
  id: string;
  title: string;
  subject: string | null;
  description: string | null;
  visibility: BoardVisibility;
  inviteCode: string;
  ownerId: string;
  owner: User;
  isActive: boolean;
  isLocked: boolean;
  currentPage: number;
  totalPages: number;
  createdAt: string;
  updatedAt: string;
  archivedAt: string | null;
}

export type BoardVisibility = 'private' | 'invite_only' | 'public';

export interface BoardPage {
  id: string;
  boardId: string;
  pageNumber: number;
  name: string | null;
  sceneData: SceneData;
  isHidden: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface SceneData {
  elements: ExcalidrawElement[];
  appState: Record<string, unknown>;
  files: Record<string, unknown>;
}

export interface ExcalidrawElement {
  id: string;
  type: string;
  x: number;
  y: number;
  width: number;
  height: number;
  angle: number;
  strokeColor: string;
  backgroundColor: string;
  fillStyle: string;
  strokeWidth: number;
  strokeStyle: string;
  roughness: number;
  opacity: number;
  groupIds: string[];
  roundness: number | null;
  seed: number;
  version: number;
  isDeleted: boolean;
  boundElements: Array<{ id: string; type: string }> | null;
  updated: number;
  link: string | null;
  locked: boolean;
  customData: Record<string, unknown>;
  [key: string]: unknown;
}

export interface BoardVersion {
  id: string;
  boardId: string;
  pageId: string;
  version: number;
  sceneData: SceneData;
  snapshot: string | null;
  createdAt: string;
}

export interface InviteCode {
  code: string;
  boardId: string;
  expiresAt: string | null;
  maxUses: number | null;
  currentUses: number;
  isActive: boolean;
}

export interface Presence {
  userId: string;
  userName: string;
  userRole: UserRole;
  boardId: string;
  cursor: { x: number; y: number } | null;
  pointer: { x: number; y: number } | null;
  selectedElementIds: string[];
  pageNumber: number;
  isOnline: boolean;
  lastActiveAt: string;
}

export interface CollaborationUpdate {
  type: CollaborationUpdateType;
  boardId: string;
  userId: string;
  pageId: string;
  elements: ExcalidrawElement[];
  appState: Record<string, unknown>;
  timestamp: number;
}

export type CollaborationUpdateType =
  | 'SCENE_UPDATE'
  | 'ELEMENTS_UPDATE'
  | 'PAGE_CHANGE'
  | 'CURSOR_MOVE'
  | 'POINTER_UPDATE'
  | 'SELECTION_CHANGE'
  | 'UNDO'
  | 'REDO'
  | 'LOCK_BOARD'
  | 'UNLOCK_BOARD'
  | 'SESSION_START'
  | 'SESSION_END';

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface SocketEvents {
  boardState: (data: { elements: ExcalidrawElement[]; appState: Record<string, unknown> }) => void;
  sceneUpdate: (data: CollaborationUpdate) => void;
  elementsUpdate: (data: { elements: ExcalidrawElement[]; pageId: string }) => void;
  pageChange: (data: { pageId: string; pageNumber: number }) => void;
  cursorUpdate: (data: Presence) => void;
  pointerUpdate: (data: Presence) => void;
  selectionUpdate: (data: { userId: string; selectedElementIds: string[] }) => void;
  boardLocked: (data: { locked: boolean }) => void;
  sessionStarted: () => void;
  sessionEnded: () => void;
  userJoined: (data: Presence) => void;
  userLeft: (data: { userId: string }) => void;
  presenceUpdate: (data: Presence[]) => void;
  error: (data: { message: string }) => void;
}
