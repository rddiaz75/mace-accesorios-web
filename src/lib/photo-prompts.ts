export interface SavedPhotoPrompt {
  id: string;
  label: string;
  template: string;
}

export const SAVED_PHOTO_PROMPTS: SavedPhotoPrompt[] = [
  {
    id: "emerald-velvet",
    label: "1. Terciopelo verde esmeralda",
    template:
      "[PRODUCT] resting on deep emerald green velvet, soft spotlight, luxury jewelry photography, crisp metallic reflections, 3:4 vertical composition, no watermarks.",
  },
  {
    id: "champagne-silk",
    label: "2. Seda champagne en movimiento",
    template:
      "[PRODUCT] in front of champagne silk fabric frozen in motion, elegant studio light, warm editorial jewelry photography, 3:4 vertical composition, no watermarks.",
  },
  {
    id: "sand-pebbles",
    label: "3. Arena fina y piedras suaves",
    template:
      "[PRODUCT] on fine sand with smooth pebbles, natural warm light, organic coastal boutique aesthetic, 3:4 vertical composition, no watermarks.",
  },
  {
    id: "elegant-hand",
    label: "4. En mano elegante (fondo neutro)",
    template:
      "A woman's elegant hand wearing [PRODUCT], neutral warm beige background, soft diffused light, editorial fashion jewelry lookbook, 3:4 vertical composition, no watermarks.",
  },
  {
    id: "macro-golden-bokeh",
    label: "5. Macro con destellos y bokeh dorado",
    template:
      "Extreme close-up of [PRODUCT] with sharp sparkles and warm golden bokeh, luxury macro jewelry photography, 3:4 vertical composition, no watermarks.",
  },
  {
    id: "macro-crystal-bokeh",
    label: "6. Macro con brillos y bokeh cremoso",
    template:
      "Extreme close-up of [PRODUCT] with sharp crystal highlights and dreamy creamy bokeh, high-detail jewelry photography, 3:4 vertical composition, no watermarks.",
  },
  {
    id: "vintage-dish",
    label: "7. Plato cerámico vintage y lino",
    template:
      "[PRODUCT] resting in a small vintage ceramic trinket dish on a linen bedside table, soft morning light, dried flowers, film grain, candid Pinterest aesthetic, 3:4 vertical composition, no watermarks.",
  },
  {
    id: "hard-sunlight",
    label: "8. Superficie blanca con sombra solar",
    template:
      "[PRODUCT] on a white surface under hard sunlight with a long graphic shadow, modern minimalist jewelry photography, 3:4 vertical composition, no watermarks.",
  },
  {
    id: "rose-petals",
    label: "9. Pétalos de rosa pastel",
    template:
      "[PRODUCT] among soft pink rose petals, romantic pastel light, feminine luxury boutique photography, 3:4 vertical composition, no watermarks.",
  },
];
