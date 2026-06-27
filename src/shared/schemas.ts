import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export const registerSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  name: z.string().min(2, 'Name must be at least 2 characters').max(100),
});

export const forgotPasswordSchema = z.object({
  email: z.string().email('Invalid email address'),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(1),
  password: z.string().min(8, 'Password must be at least 8 characters'),
});

export const createBoardSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200),
  subject: z.string().max(200).optional(),
  description: z.string().max(2000).optional(),
  visibility: z.enum(['private', 'invite_only', 'public']).default('invite_only'),
});

export const updateBoardSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  subject: z.string().max(200).optional(),
  description: z.string().max(2000).optional(),
  visibility: z.enum(['private', 'invite_only', 'public']).optional(),
  isLocked: z.boolean().optional(),
});

export const saveBoardSchema = z.object({
  pageId: z.string(),
  elements: z.array(z.any()),
  appState: z.record(z.unknown()),
  version: z.number().int().positive(),
});

export const createInviteSchema = z.object({
  boardId: z.string(),
  maxUses: z.number().int().positive().optional(),
  expiresInHours: z.number().int().positive().optional(),
});

export const joinBoardSchema = z.object({
  inviteCode: z.string().min(4).max(20),
});

export const createPageSchema = z.object({
  boardId: z.string(),
  name: z.string().max(200).optional(),
  sceneData: z
    .object({
      elements: z.array(z.any()),
      appState: z.record(z.unknown()),
      files: z.record(z.unknown()),
    })
    .optional(),
});

export const updatePageSchema = z.object({
  name: z.string().max(200).optional(),
  isHidden: z.boolean().optional(),
  sceneData: z
    .object({
      elements: z.array(z.any()),
      appState: z.record(z.unknown()),
      files: z.record(z.unknown()),
    })
    .optional(),
});

export const anonymousJoinSchema = z.object({
  name: z.string().min(1).max(50),
  boardId: z.string(),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type CreateBoardInput = z.infer<typeof createBoardSchema>;
export type UpdateBoardInput = z.infer<typeof updateBoardSchema>;
export type SaveBoardInput = z.infer<typeof saveBoardSchema>;
export type JoinBoardInput = z.infer<typeof joinBoardSchema>;
export type CreatePageInput = z.infer<typeof createPageSchema>;
export type AnonymousJoinInput = z.infer<typeof anonymousJoinSchema>;
