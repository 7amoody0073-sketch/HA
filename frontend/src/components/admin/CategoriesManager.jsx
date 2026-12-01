import { useEffect, useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import api, { formatApiError } from "@/lib/api";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function CategoriesManager() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [name, setName] = useState("");
  const [deleting, setDeleting] = useState(null);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    try {
      const { data } = await api.get("/admin/categories");
      setCategories(data);
    } catch (error) {
      toast.error(formatApiError(error));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const openNew = () => {
    setName("");
    setEditing("new");
  };

  const openEdit = (category) => {
    setName(category.name);
    setEditing(category);
  };

  const save = async (event) => {
    event.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    try {
      if (editing === "new") {
        await api.post("/admin/categories", { name: name.trim() });
        toast.success("تمت إضافة التصنيف");
      } else {
        await api.put(`/admin/categories/${editing.id}`, { name: name.trim() });
        toast.success("تم تعديل التصنيف");
      }
      setEditing(null);
      await load();
    } catch (error) {
      toast.error(formatApiError(error));
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    try {
      await api.delete(`/admin/categories/${deleting.id}`);
      toast.success("تم حذف التصنيف");
      setDeleting(null);
      await load();
    } catch (error) {
      toast.error(formatApiError(error));
    }
  };

  return (
    <div data-testid="categories-manager">
      <div className="flex items-center justify-between mb-5">
        <p className="text-sm text-muted-foreground">{categories.length} تصنيف</p>
        <button
          onClick={openNew}
          data-testid="category-add-button"
          className="flex items-center gap-2 rounded-full bg-foreground text-background px-5 py-2.5 text-sm font-bold transition-colors duration-300 hover:bg-primary hover:text-primary-foreground"
        >
          <Plus className="w-4 h-4" />
          إضافة تصنيف
        </button>
      </div>

      {loading ? (
        <p className="text-muted-foreground py-10 text-center">جارٍ التحميل...</p>
      ) : (
        <div className="bg-card border border-border/40 rounded-xl overflow-hidden" data-testid="categories-list">
          {categories.map((category) => (
            <div key={category.id} className="flex items-center justify-between border-b border-border/30 last:border-0 p-4" data-testid={`category-row-${category.id}`}>
              <p className="font-bold">{category.name}</p>
              <div className="flex items-center gap-2">
                <button onClick={() => openEdit(category)} className="p-2 rounded-lg hover:bg-accent transition-colors" aria-label="تعديل التصنيف" data-testid={`category-edit-${category.id}`}>
                  <Pencil className="w-4 h-4" />
                </button>
                <button onClick={() => setDeleting(category)} className="p-2 rounded-lg hover:bg-red-50 hover:text-destructive transition-colors" aria-label="حذف التصنيف" data-testid={`category-delete-${category.id}`}>
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Dialog open={!!editing} onOpenChange={(value) => !value && setEditing(null)}>
        <DialogContent className="sm:max-w-sm" data-testid="category-form-dialog">
          <DialogHeader>
            <DialogTitle className="font-serif text-2xl font-bold">{editing === "new" ? "تصنيف جديد" : "تعديل التصنيف"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={save} className="space-y-4" data-testid="category-form">
            <div className="space-y-1.5">
              <Label>اسم التصنيف</Label>
              <Input required maxLength={50} value={name} onChange={(event) => setName(event.target.value)} data-testid="category-name-input" />
            </div>
            <button type="submit" disabled={saving} className="w-full rounded-full bg-foreground text-background py-3.5 font-bold transition-colors duration-300 hover:bg-primary hover:text-primary-foreground disabled:opacity-50" data-testid="category-save-button">
              {saving ? "جارٍ الحفظ..." : "حفظ التصنيف"}
            </button>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleting} onOpenChange={(value) => !value && setDeleting(null)}>
        <AlertDialogContent data-testid="category-delete-dialog">
          <AlertDialogHeader>
            <AlertDialogTitle>حذف "{deleting?.name}"؟</AlertDialogTitle>
            <AlertDialogDescription>سيُحذف التصنيف، وتنقل المنتجات التابعة له إلى تصنيف "أخرى".</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="category-delete-cancel">إلغاء</AlertDialogCancel>
            <AlertDialogAction onClick={remove} className="bg-destructive text-destructive-foreground hover:bg-destructive/90" data-testid="category-delete-confirm">
              حذف
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
