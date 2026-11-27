import React, { Suspense } from "react";
import { notFound } from "next/navigation";
import { Metadata } from "next";
import { CatalogView } from "@/components/catalog/CatalogView";
import { CATEGORIES_DATA } from "@/lib/categories";
import { filterAndSortProducts, SortOption } from "@/lib/products";

export const dynamic = "force-dynamic";

interface CategoryPageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export async function generateMetadata({ params }: CategoryPageProps): Promise<Metadata> {
  const resolvedParams = await params;
  let category = CATEGORIES_DATA.find((c) => c.slug === resolvedParams.slug);
  let subCategoryMatch = null;
  let parentCategory = null;

  if (!category) {
    for (const cat of CATEGORIES_DATA) {
      if (cat.subcategories) {
        const found = cat.subcategories.find((s) => s.slug === resolvedParams.slug);
        if (found) {
          subCategoryMatch = found;
          parentCategory = cat;
          break;
        }
      }
    }
  }

  if (!category && !subCategoryMatch) {
    return {
      title: "Category Not Found | Belle'Mi",
    };
  }

  const title = category ? category.name : subCategoryMatch!.name;
  const description = category
    ? category.description
    : `Explore ${subCategoryMatch!.name} collection at Belle'Mi curated collection.`;
  const image = category?.image;

  return {
    title: `${title} | Belle'Mi`,
    description,
    openGraph: {
      title: `${title} | Belle'Mi`,
      description,
      images: image ? [{ url: image, alt: title }] : undefined,
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | Belle'Mi`,
      description,
      images: image ? [image] : undefined,
    },
  };
}

export default async function CategoryPage({ params, searchParams }: CategoryPageProps) {
  const resolvedParams = await params;
  const resolvedSearchParams = await searchParams;

  const category = CATEGORIES_DATA.find((c) => c.slug === resolvedParams.slug);

  let subCategoryMatch = null;
  let parentCategory = null;

  if (!category) {
    for (const cat of CATEGORIES_DATA) {
      if (cat.subcategories) {
        const found = cat.subcategories.find((s) => s.slug === resolvedParams.slug);
        if (found) {
          subCategoryMatch = found;
          parentCategory = cat;
          break;
        }
      }
    }
  }

  if (!category && !subCategoryMatch) {
    return notFound();
  }

  const title = category ? category.name : subCategoryMatch!.name;
  const subtitle = category ? category.description : parentCategory?.description;
  const bannerImage = category?.image;

  const filterResult = filterAndSortProducts({
    ...resolvedSearchParams,
    category: category ? category.slug : parentCategory!.slug,
    sub: subCategoryMatch ? subCategoryMatch.slug : (resolvedSearchParams.sub as string),
  });

  const currentSort = (resolvedSearchParams.sort as SortOption) || "featured";

  const breadcrumbs = [
    { label: "Shop", href: "/category/bags" },
    ...(parentCategory
      ? [
          { label: parentCategory.name, href: `/category/${parentCategory.slug}` },
          { label: title },
        ]
      : [{ label: title }]),
  ];

  return (
    <Suspense fallback={<div className="container mx-auto px-6 py-20 text-center text-xs text-brand-mauve">Loading department...</div>}>
      <CatalogView
        title={title}
        subtitle={subtitle}
        bannerImage={bannerImage}
        breadcrumbs={breadcrumbs}
        filterResult={filterResult}
        currentSort={currentSort}
        categorySlug={category?.slug}
        subCategorySlug={subCategoryMatch?.slug}
      />
    </Suspense>
  );
}
