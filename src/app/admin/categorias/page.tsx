import { getCategories } from "@/lib/catalog-data";
import { createCategoryAction } from "@/actions/admin";
import { AdminCategoryActions } from "@/components/AdminCategoryActions";

export const dynamic = "force-dynamic";

export default async function AdminCategoriasPage() {
  const categories = await getCategories({ includeHidden: true });

  async function handleCreate(formData: FormData) {
    "use server";
    const name = String(formData.get("name") || "");
    const description = String(formData.get("description") || "");
    const coverImage = String(formData.get("coverImage") || "");
    const isHighlight = formData.get("isHighlight") === "on";
    await createCategoryAction({ name, description, coverImage, isHighlight });
  }

  return (
    <div className="space-y-6">
      <div className="flex items-baseline justify-between">
        <h1 className="font-headline text-headline-lg text-primary">
          Categorías
        </h1>
        <span className="text-body-sm text-on-surface-variant">
          {categories.length} categorías
        </span>
      </div>

      <form
        action={handleCreate}
        className="p-5 rounded-lg bg-surface-container-lowest border border-outline-variant space-y-3"
      >
        <p className="font-title text-title-md text-primary">
          + Nueva categoría
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input
            type="text"
            name="name"
            required
            placeholder="Nombre (ej. Anillos)"
            className="px-3 py-2 rounded-md border border-outline-variant bg-surface-container-low text-body-sm"
          />
          <input
            type="url"
            name="coverImage"
            placeholder="URL imagen de portada (opcional)"
            className="px-3 py-2 rounded-md border border-outline-variant bg-surface-container-low text-body-sm"
          />
          <input
            type="text"
            name="description"
            placeholder="Descripción de portada (opcional)"
            className="sm:col-span-2 px-3 py-2 rounded-md border border-outline-variant bg-surface-container-low text-body-sm"
          />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <label className="flex items-center gap-1.5 text-body-sm">
            <input type="checkbox" name="isHighlight" defaultChecked />
            Destacar en inicio
          </label>
          <button
            type="submit"
            className="px-4 py-2 rounded-md bg-primary text-on-primary text-label-md hover:bg-secondary"
          >
            Guardar categoría
          </button>
        </div>
      </form>

      <div className="space-y-3">
        {categories.map((cat, idx) => (
          <div
            key={cat.id}
            className="p-4 rounded-lg bg-surface-container-lowest border border-outline-variant flex flex-wrap items-center justify-between gap-4"
          >
            <div className="flex items-center gap-3 min-w-0">
              <img
                src={
                  cat.coverImage ||
                  "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=600&q=80"
                }
                alt={cat.name}
                className={`w-12 h-12 rounded-full object-cover border border-outline-variant shrink-0 ${
                  cat.isPublished === false ? "opacity-50 grayscale" : ""
                }`}
              />
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="font-semibold text-on-surface">{cat.name}</p>
                  <span className="text-body-sm text-outline">#{cat.sortOrder ?? idx}</span>
                  {cat.isHighlight && (
                    <span className="px-2 py-0.5 rounded-full bg-secondary-container text-on-secondary-container text-[11px] font-semibold">
                      Destacada
                    </span>
                  )}
                </div>
                <p className="text-body-sm text-on-surface-variant truncate">
                  {cat.description || `/${cat.slug}`}
                </p>
              </div>
            </div>

            <AdminCategoryActions
              category={{
                id: cat.id,
                name: cat.name,
                slug: cat.slug,
                description: cat.description ?? null,
                coverImage: cat.coverImage,
                isHighlight: cat.isHighlight,
                isPublished: cat.isPublished ?? true,
                sortOrder: cat.sortOrder ?? idx,
              }}
              isFirst={idx === 0}
              isLast={idx === categories.length - 1}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
