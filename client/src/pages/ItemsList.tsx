import { useState } from "react";
import { useItems, useDeleteItem } from "@/hooks/use-items";
import { format } from "date-fns";
import { StatusBadge } from "@/components/StatusBadge";
import { CreateItemDialog } from "@/components/CreateItemDialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Search, MoreVertical, Trash2, Edit2, Loader2, PackageX } from "lucide-react";
import { useLocation } from "wouter";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ItemForm } from "@/components/ItemForm";

export default function ItemsList() {
  const [location] = useLocation();
  const searchParams = new URLSearchParams(window.location.search);
  const initialStatus = (searchParams.get("status") as 'all' | 'expiring' | 'expired') || 'all';

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<'all' | 'expiring' | 'expired'>(initialStatus);
  const [editingItem, setEditingItem] = useState<any>(null);
  
  const { data: items, isLoading } = useItems({ search, status: statusFilter });
  const deleteItem = useDeleteItem();

  const handleDelete = async (id: number) => {
    if (confirm("Are you sure you want to delete this item?")) {
      await deleteItem.mutateAsync(id);
    }
  };

  return (
    <div className="space-y-6 animate-enter">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground">Inventory</h1>
          <p className="text-muted-foreground mt-1">Manage your items and track expiration dates.</p>
        </div>
        <CreateItemDialog />
      </div>

      <div className="glass-panel p-4 flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input 
            placeholder="Search items..." 
            className="pl-9 bg-muted/50 border-none focus-visible:ring-1"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="w-full sm:w-48">
          <Select value={statusFilter} onValueChange={(v: any) => setStatusFilter(v)}>
            <SelectTrigger className="bg-muted/50 border-none">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Items</SelectItem>
              <SelectItem value="expiring">Expiring Soon</SelectItem>
              <SelectItem value="expired">Expired</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="glass-panel overflow-hidden border-none shadow-lg">
        {isLoading ? (
          <div className="p-8 flex justify-center">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : items?.length === 0 ? (
          <div className="p-12 text-center flex flex-col items-center">
            <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mb-4">
              <PackageX className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold text-foreground">No items found</h3>
            <p className="text-muted-foreground mt-2 max-w-sm">
              Try adjusting your search or filters, or add a new item to get started.
            </p>
          </div>
        ) : (
          <Table>
            <TableHeader className="bg-muted/30">
              <TableRow className="hover:bg-transparent">
                <TableHead className="w-[30%]">Name</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Validity Start</TableHead>
                <TableHead>Validity End</TableHead>
                <TableHead>Quantity</TableHead>
                <TableHead className="w-[50px]"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items?.map((item) => (
                <TableRow key={item.id} className="group hover:bg-muted/20 transition-colors">
                  <TableCell className="font-medium text-foreground">{item.name}</TableCell>
                  <TableCell>
                    <StatusBadge validityEndDate={item.validityEndDate} />
                  </TableCell>
                  <TableCell className="text-muted-foreground font-mono text-sm">
                    {format(item.validityStartDate, "MMM d, yyyy")}
                  </TableCell>
                  <TableCell className="text-muted-foreground font-mono text-sm">
                    {format(item.validityEndDate, "MMM d, yyyy")}
                  </TableCell>
                  <TableCell className="text-muted-foreground">{item.quantity || "—"}</TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="opacity-0 group-hover:opacity-100 transition-opacity h-8 w-8">
                          <MoreVertical className="w-4 h-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => setEditingItem(item)}>
                          <Edit2 className="w-4 h-4 mr-2" />
                          Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem 
                          className="text-destructive focus:text-destructive" 
                          onClick={() => handleDelete(item.id)}
                        >
                          <Trash2 className="w-4 h-4 mr-2" />
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </div>

      <Dialog open={!!editingItem} onOpenChange={(open) => !open && setEditingItem(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Item</DialogTitle>
          </DialogHeader>
          {editingItem && (
            <ItemForm 
              initialData={editingItem} 
              onSuccess={() => setEditingItem(null)} 
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
