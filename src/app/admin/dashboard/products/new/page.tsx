import { ProductForm } from "@/components/admin/ProductForm";

export default function AddProductPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="font-mono text-xs uppercase text-amberaccent">CATALOGUE CMS</p>
        <h1 className="font-heading text-2xl font-bold text-white">Add New Product</h1>
      </div>
      <ProductForm />
    </div>
  );
}
