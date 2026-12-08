import { z } from 'zod';
const title = z.string().trim().min(3).max(100);
const description = z.string().trim().max(1000).optional();
const priority = z.enum(['low', 'medium', 'high']);
const status = z.enum(['open', 'in-progress', 'resolved']);
export const createIssueSchema = z.object({ title, description, priority: priority.optional(), status: status.optional() });
export const updateIssueSchema = z.object({
  title: title.optional(), description, priority: priority.optional(), status: status.optional()
}).refine((value) => Object.keys(value).length > 0, 'At least one field is required');
export const listIssuesSchema = z.object({
  search: z.string().max(100).optional().default(''),
  status: status.optional(),
  priority: priority.optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10)
});
export const idSchema = z.string().regex(/^[a-f\d]{24}$/i, 'Invalid issue id');
