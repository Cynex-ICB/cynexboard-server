export const API_PREFIX = '/api/v1';

export const SOCKET_NAMESPACE = {
  BOARD: '/board',
  PRESENCE: '/presence',
} as const;

export const SOCKET_EVENTS = {
  CONNECT: 'connect',
  DISCONNECT: 'disconnect',
  JOIN_BOARD: 'join:board',
  LEAVE_BOARD: 'leave:board',
  BOARD_STATE: 'board:state',
  SCENE_UPDATE: 'scene:update',
  ELEMENTS_UPDATE: 'elements:update',
  PAGE_CHANGE: 'page:change',
  CURSOR_MOVE: 'cursor:move',
  POINTER_UPDATE: 'pointer:update',
  SELECTION_CHANGE: 'selection:change',
  UNDO: 'undo',
  REDO: 'redo',
  LOCK_BOARD: 'board:lock',
  UNLOCK_BOARD: 'board:unlock',
  SESSION_START: 'session:start',
  SESSION_END: 'session:end',
  USER_JOINED: 'user:joined',
  USER_LEFT: 'user:left',
  PRESENCE_UPDATE: 'presence:update',
  ERROR: 'error',
} as const;

export const INVITE_CODE_LENGTH = 6;
export const BOARD_ID_LENGTH = 8;
export const DEFAULT_PAGE_LIMIT = 20;
export const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
export const SESSION_DURATION_HOURS = 24;
export const RATE_LIMIT_WINDOW_MS = 60 * 1000; // 1 minute
export const RATE_LIMIT_MAX_REQUESTS = 100;

export const EXCALIDRAW_VERSION = '0.17.6';

export const ERROR_MESSAGES = {
  UNAUTHORIZED: 'Unauthorized access',
  FORBIDDEN: 'You do not have permission to perform this action',
  NOT_FOUND: 'Resource not found',
  BOARD_NOT_FOUND: 'Board not found',
  USER_NOT_FOUND: 'User not found',
  INVALID_CREDENTIALS: 'Invalid email or password',
  INVALID_INVITE: 'Invalid or expired invite code',
  BOARD_LOCKED: 'Board is currently locked',
  SESSION_EXPIRED: 'Session has expired',
  STUDENT_READONLY: 'Students cannot modify the board',
  EMAIL_EXISTS: 'An account with this email already exists',
  RATE_LIMIT: 'Too many requests, please try again later',
  VALIDATION_ERROR: 'Validation error',
  FILE_TOO_LARGE: 'File size exceeds the maximum allowed size',
  INVALID_FILE_TYPE: 'File type is not supported',
} as const;
