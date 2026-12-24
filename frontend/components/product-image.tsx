import { ProductArt } from "./product-art";

type Props = { product: { name: string; category: string; imageUrl?: string | null } };

export function ProductImage({ product }: Props) {
  return product.imageUrl ? (
    // Admins can paste any image URL, so next/image's host allow-list does not fit here.
    // eslint-disable-next-line @next/next/no-img-element
    <img src={product.imageUrl} alt={product.name} className="aspect-square w-full object-cover" />
  ) : (
    <ProductArt name={product.name} category={product.category} />
  );
}
