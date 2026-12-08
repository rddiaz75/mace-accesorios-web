import { getCategories } from "@/lib/catalog-data";
import { createCategoryAction } from "@/actions/admin";

export const dynamic = "force-dynamic";

export default async function AdminCategoriasPage() {
  const categories = await getCategories();

  async function handleCreate(formData: FormData) {
    "use server";
    const name = String(formData.get("name") || "");
    const isHighlight = formData.get("isHighlight") === "on";
    await createCategoryAction({ name, isHighlight });
  }

  return (
    <div className="space-y-6">
      <h1 className="font-headline text-headline-lg text-primary">
        Categorías
      </h1>

      <form
        action={handleCreate}
        className="p-5 rounded-lg bg-surface-container-lowest border border-outline-variant flex flex-wrap items-center gap-3"
      >
        <input
          type="text"
          name="name"
          required
          placeholder="Nueva categoría (ej. Anillos)"
          className="flex-1 min-w-[200px] px-3 py-2 rounded-md border border-outline-variant bg-surface-container-low text-body-sm"
        />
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
      </form>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {categories.map((cat) => (
          <div
            key={cat.id}
            className="p-4 rounded-lg bg-surface-container-lowest border border-outline-variant flex items-center justify-between"
          >
            <div>
              <p className="font-semibold text-on-surface">{cat.name}</p>
              <p className="text-body-sm text-on-surface-variant">/{cat.slug}</p>
            </div>
            {cat.isHighlight && (
              <span className="px-2.5 py-0.5 rounded-full bg-secondary-container text-on-secondary-container text-label-sm">
                Destacada
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
