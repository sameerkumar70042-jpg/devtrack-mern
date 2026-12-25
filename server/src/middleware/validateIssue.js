import mongoose from 'mongoose';
import { z } from 'zod';
import { ISSUE_PRIORITIES, ISSUE_STATUSES } from '../models/Issue.js';

/**
 * Normalizes tags by trimming whitespace, removing empty strings,
 * and deduplicating case-insensitively while preserving original casing.
 */
function normalizeTags(tags) {
  const seen = new Set();
  const cleaned = [];

  for (const raw of tags) {
    const tag = raw.trim();
    if (!tag) continue;
    const key = tag.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      cleaned.push(tag);
    }
  }

  return cleaned;
}

const tagSchema = z
  .string({ invalid_type_error: 'Each tag must be a string' })
  .trim()
  .min(1, 'Tags cannot be empty')
  .max(30, 'Each tag cannot exceed 30 characters');

const issueFieldsSchema = {
  title: z
    .string({ required_error: 'Title is required' })
    .trim()
    .min(3, 'Title must be at least 3 characters')
    .max(120, 'Title cannot exceed 120 characters'),
  description: z
    .string({ required_error: 'Description is required' })
    .trim()
    .min(10, 'Description must be at least 10 characters')
    .max(2000, 'Description cannot exceed 2000 characters'),
  status: z.enum(ISSUE_STATUSES, {
    errorMap: () => ({ message: 'Status must be one of: Open, In Progress, Resolved' }),
  }),
  priority: z.enum(ISSUE_PRIORITIES, {
    errorMap: () => ({ message: 'Priority must be one of: Low, Medium, High' }),
  }),
  tags: z
    .array(tagSchema, { invalid_type_error: 'Tags must be an array of strings' })
    .max(10, 'An issue can have at most 10 tags')
    .transform(normalizeTags),
  assignee: z
    .string({ required_error: 'Assignee name is required' })
    .trim()
    .min(2, 'Assignee name must be at least 2 characters')
    .max(60, 'Assignee name cannot exceed 60 characters'),
};

const createIssueSchema = z
  .object({
    title: issueFieldsSchema.title,
    description: issueFieldsSchema.description,
    status: issueFieldsSchema.status.default('Open'),
    priority: issueFieldsSchema.priority.default('Medium'),
    tags: issueFieldsSchema.tags.default([]),
    assignee: issueFieldsSchema.assignee,
  })
  .strict();

const updateIssueSchema = z
  .object({
    title: issueFieldsSchema.title.optional(),
    description: issueFieldsSchema.description.optional(),
    status: issueFieldsSchema.status.optional(),
    priority: issueFieldsSchema.priority.optional(),
    tags: issueFieldsSchema.tags.optional(),
    assignee: issueFieldsSchema.assignee.optional(),
  })
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Provide at least one valid field to update',
  });

const queryParamsSchema = z.object({
  search: z.string().trim().max(120, 'Search query is too long').optional(),
  status: z
    .enum(ISSUE_STATUSES, {
      errorMap: () => ({ message: 'Invalid status filter. Use Open, In Progress, or Resolved' }),
    })
    .optional(),
  priority: z
    .enum(ISSUE_PRIORITIES, {
      errorMap: () => ({ message: 'Invalid priority filter. Use Low, Medium, or High' }),
    })
    .optional(),
  sort: z
    .enum(['newest', 'oldest', 'priority_desc', 'priority_asc'], {
      errorMap: () => ({
        message: 'Invalid sort option. Use newest, oldest, priority_desc, or priority_asc',
      }),
    })
    .optional(),
});

function formatZodErrors(error) {
  return error.issues.map((issue) => ({
    field: issue.path.length > 0 ? issue.path.join('.') : 'body',
    message: issue.message,
  }));
}

function sendValidationError(res, error) {
  return res.status(400).json({
    success: false,
    message: 'Validation failed',
    errors: formatZodErrors(error),
  });
}

export function validateCreateIssue(req, res, next) {
  const result = createIssueSchema.safeParse(req.body);
  if (!result.success) {
    return sendValidationError(res, result.error);
  }
  req.validatedBody = result.data;
  next();
}

export function validateUpdateIssue(req, res, next) {
  const result = updateIssueSchema.safeParse(req.body);
  if (!result.success) {
    return sendValidationError(res, result.error);
  }
  req.validatedBody = result.data;
  next();
}

export function validateListQuery(req, res, next) {
  // Treat empty query params (?status=&search=) as omitted
  const cleaned = Object.fromEntries(
    Object.entries(req.query).filter(([, value]) => typeof value === 'string' && value.trim() !== '')
  );

  const result = queryParamsSchema.safeParse(cleaned);
  if (!result.success) {
    return sendValidationError(res, result.error);
  }
  req.validatedQuery = result.data;
  next();
}

export function validateObjectId(req, res, next) {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({
      success: false,
      message: `Invalid issue ID format: "${id}"`,
    });
  }
  next();
}
