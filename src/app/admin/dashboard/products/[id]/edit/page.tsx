import { ProductForm } from "@/components/admin/ProductForm";

export default function EditProductPage({ params }: { params: { id: string } }) {
  return (
    <div className="space-y-6">
      <div>
        <p className="font-mono text-xs uppercase text-amberaccent">CATALOGUE CMS</p>
        <h1 className="font-heading text-2xl font-bold text-white">Edit Product</h1>
      </div>
      <ProductForm productId={params.id} />
    </div>
  );
}
