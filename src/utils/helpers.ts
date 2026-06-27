import { customAlphabet } from 'nanoid';

const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export const generateInviteCode = customAlphabet(ALPHABET, 6);

export const generateBoardId = customAlphabet(ALPHABET, 8);

export function sanitizeElementData(elements: unknown[]): unknown[] {
  return elements.map((el: any) => {
    const { _isElement, ...sanitized } = el;
    return sanitized;
  });
}

export function calculatePageNumber(pageNumber: number, totalPages: number, action: 'add' | 'remove' | 'move'): number {
  switch (action) {
    case 'add':
      return totalPages + 1;
    case 'remove':
      return Math.max(1, pageNumber);
    case 'move':
      return Math.max(1, Math.min(pageNumber, totalPages));
    default:
      return pageNumber;
  }
}

export function parsePagination(query: { page?: string; limit?: string }): { page: number; limit: number; skip: number } {
  const page = Math.max(1, parseInt(query.page || '1', 10));
  const limit = Math.min(100, Math.max(1, parseInt(query.limit || '20', 10)));
  const skip = (page - 1) * limit;
  return { page, limit, skip };
}

export function formatResponse<T>(data: T, message?: string) {
  return { success: true, data, message };
}

export function formatError(error: string) {
  return { success: false, error };
}
