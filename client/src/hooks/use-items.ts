import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl, type CreateItemRequest, type UpdateItemRequest, type ImportStats } from "@shared/routes";
import { z } from "zod";

// Helper to coerce date fields from JSON strings back to Date objects
// This is critical because fetch/JSON.parse() returns ISO strings for dates
const itemSchema = api.items.list.responses[200].element.extend({
  validityStartDate: z.coerce.date(),
  validityEndDate: z.coerce.date(),
  createdAt: z.coerce.date().nullable(),
});

const itemListSchema = z.array(itemSchema);

export function useItems(filters?: { search?: string; status?: 'all' | 'expiring' | 'expired' }) {
  const queryKey = filters ? [api.items.list.path, filters] : [api.items.list.path];
  
  return useQuery({
    queryKey,
    queryFn: async () => {
      let url = api.items.list.path;
      if (filters) {
        const params = new URLSearchParams();
        if (filters.search) params.append("search", filters.search);
        if (filters.status && filters.status !== 'all') params.append("status", filters.status);
        if (params.toString()) url += `?${params.toString()}`;
      }

      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch items");
      const data = await res.json();
      return itemListSchema.parse(data);
    },
  });
}

export function useItem(id: number) {
  return useQuery({
    queryKey: [api.items.get.path, id],
    queryFn: async () => {
      const url = buildUrl(api.items.get.path, { id });
      const res = await fetch(url, { credentials: "include" });
      if (res.status === 404) return null;
      if (!res.ok) throw new Error("Failed to fetch item");
      const data = await res.json();
      return itemSchema.parse(data);
    },
    enabled: !!id,
  });
}

export function useCreateItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: CreateItemRequest) => {
      // Validate input before sending - Zod will coerce if needed but best to send correct types
      const validated = api.items.create.input.parse(data);
      
      const res = await fetch(api.items.create.path, {
        method: api.items.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
        credentials: "include",
      });

      if (!res.ok) {
        if (res.status === 400) {
          const error = api.items.create.responses[400].parse(await res.json());
          throw new Error(error.message);
        }
        throw new Error("Failed to create item");
      }
      return itemSchema.parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.items.list.path] });
    },
  });
}

export function useUpdateItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...updates }: { id: number } & UpdateItemRequest) => {
      const validated = api.items.update.input.parse(updates);
      const url = buildUrl(api.items.update.path, { id });
      
      const res = await fetch(url, {
        method: api.items.update.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
        credentials: "include",
      });

      if (!res.ok) {
        if (res.status === 400) throw new Error("Validation failed");
        if (res.status === 404) throw new Error("Item not found");
        throw new Error("Failed to update item");
      }
      return itemSchema.parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.items.list.path] });
    },
  });
}

export function useDeleteItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.items.delete.path, { id });
      const res = await fetch(url, { method: api.items.delete.method, credentials: "include" });
      if (!res.ok && res.status !== 404) throw new Error("Failed to delete item");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.items.list.path] });
    },
  });
}

export function useUploadCsv() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append('file', file);
      
      const res = await fetch(api.items.uploadCsv.path, {
        method: api.items.uploadCsv.method,
        body: formData,
        credentials: "include",
      });

      if (!res.ok) {
        if (res.status === 400) {
           const error = await res.json();
           throw new Error(error.message || "Invalid CSV format");
        }
        throw new Error("Failed to upload CSV");
      }
      
      return api.items.uploadCsv.responses[200].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.items.list.path] });
    },
  });
}
