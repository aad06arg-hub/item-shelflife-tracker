
import { z } from 'zod';
import { insertItemSchema, items, selectItemSchema, selectNotificationEmailSchema, insertNotificationEmailSchema } from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
};

export const api = {
  items: {
    // ... items routes
    list: {
      method: 'GET' as const,
      path: '/api/items',
      input: z.object({
        search: z.string().optional(),
        status: z.enum(['all', 'expiring', 'expired']).optional(),
      }).optional(),
      responses: {
        200: z.array(selectItemSchema),
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/items/:id',
      responses: {
        200: selectItemSchema,
        404: errorSchemas.notFound,
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/items',
      input: insertItemSchema,
      responses: {
        201: selectItemSchema,
        400: errorSchemas.validation,
      },
    },
    update: {
      method: 'PUT' as const,
      path: '/api/items/:id',
      input: insertItemSchema.partial(),
      responses: {
        200: selectItemSchema,
        404: errorSchemas.notFound,
        400: errorSchemas.validation,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/items/:id',
      responses: {
        204: z.void(),
        404: errorSchemas.notFound,
      },
    },
    uploadCsv: {
      method: 'POST' as const,
      path: '/api/items/upload',
      responses: {
        200: z.object({
          total: z.number(),
          success: z.number(),
          failed: z.number(),
          errors: z.array(z.string()).optional(),
        }),
        400: errorSchemas.validation,
      },
    }
  },
  emails: {
    list: {
      method: 'GET' as const,
      path: '/api/emails',
      responses: {
        200: z.array(selectNotificationEmailSchema),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/emails',
      input: insertNotificationEmailSchema,
      responses: {
        201: selectNotificationEmailSchema,
        400: errorSchemas.validation,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/emails/:id',
      responses: {
        204: z.void(),
        404: errorSchemas.notFound,
      },
    },
  }
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
