import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertItemSchema, type InsertItem } from "@shared/schema";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Loader2 } from "lucide-react";
import { useCreateItem, useUpdateItem } from "@/hooks/use-items";
import { z } from "zod";

// Frontend validation schema can be slightly different (e.g. date strings vs Date objects)
// but we'll coerce before sending to API
const formSchema = insertItemSchema.extend({
  validityStartDate: z.string().refine((val) => !isNaN(Date.parse(val)), {
    message: "Invalid start date format",
  }),
  validityEndDate: z.string().refine((val) => !isNaN(Date.parse(val)), {
    message: "Invalid end date format",
  }),
});

type FormValues = z.infer<typeof formSchema>;

interface ItemFormProps {
  initialData?: InsertItem & { id: number };
  onSuccess?: () => void;
}

export function ItemForm({ initialData, onSuccess }: ItemFormProps) {
  const { toast } = useToast();
  const createItem = useCreateItem();
  const updateItem = useUpdateItem();

  const isEditing = !!initialData;

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: initialData?.name || "",
      quantity: initialData?.quantity || "",
      // Format date for input type="date"
      validityStartDate: initialData?.validityStartDate
        ? new Date(initialData.validityStartDate).toISOString().split('T')[0]
        : new Date().toISOString().split('T')[0],
      validityEndDate: initialData?.validityEndDate 
        ? new Date(initialData.validityEndDate).toISOString().split('T')[0] 
        : new Date().toISOString().split('T')[0],
    },
  });

  const onSubmit = async (data: FormValues) => {
    try {
      // Coerce string date back to Date object for the API type
      const payload = {
        ...data,
        validityStartDate: new Date(data.validityStartDate),
        validityEndDate: new Date(data.validityEndDate),
      };

      if (isEditing && initialData) {
        await updateItem.mutateAsync({ id: initialData.id, ...payload });
        toast({ title: "Updated", description: "Item updated successfully." });
      } else {
        await createItem.mutateAsync(payload);
        toast({ title: "Created", description: "Item created successfully." });
      }
      onSuccess?.();
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Something went wrong",
        variant: "destructive",
      });
    }
  };

  const isPending = createItem.isPending || updateItem.isPending;

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Item Name</FormLabel>
              <FormControl>
                <Input placeholder="e.g. Milk, Avocados" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="validityStartDate"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Validity Start</FormLabel>
                <FormControl>
                  <Input type="date" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="validityEndDate"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Validity End</FormLabel>
                <FormControl>
                  <Input type="date" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="quantity"
          render={({ field }) => (
              <FormItem>
                <FormLabel>Quantity / Notes</FormLabel>
                <FormControl>
                  <Input placeholder="e.g. 2 cartons" {...field} value={field.value || ""} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <Button type="submit" className="w-full" disabled={isPending}>
          {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {isEditing ? "Update Item" : "Add Item"}
        </Button>
      </form>
    </Form>
  );
}
