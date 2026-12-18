import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { slugify } from "@/lib/utils";

export async function GET() {
  const auth = await requireAdmin();
  if (!auth.authorized) return auth.response;

  const categories = await prisma.productCategory.findMany({
    orderBy: { sortOrder: "asc" },
    include: { _count: { select: { products: true } } }
  });
  return NextResponse.json({ categories });
}

export async function POST(request: NextRequest) {
  const auth = await requireAdmin(["SUPER_ADMIN", "ADMIN"]);
  if (!auth.authorized) return auth.response;

  const body = (await request.json().catch(() => ({}))) as {
    name?: string;
    description?: string;
  };
  if (!body.name || body.name.trim().length < 2) {
    return NextResponse.json({ error: "Category name is required." }, { status: 400 });
  }

  const count = await prisma.productCategory.count();
  const category = await prisma.productCategory.create({
    data: {
      name: body.name.trim(),
      slug: slugify(body.name.trim()),
      description: body.description?.trim() || null,
      sortOrder: count + 1
    }
  });

  revalidatePath("/products");
  return NextResponse.json({ category }, { status: 201 });
}
