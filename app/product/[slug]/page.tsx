import React from "react";
import { notFound } from "next/navigation";
import { Metadata } from "next";
import { getProductBySlug, getRelatedProducts } from "@/lib/products";
import { ProductDetailView } from "@/components/product/ProductDetailView";

export const dynamic = "force-dynamic";

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = getProductBySlug(slug);

  if (!product) {
    return {
      title: "Product Not Found | Belle'Mi",
      description: "The requested curated collection product could not be located.",
    };
  }

  const title = `${product.name} | Belle'Mi Collection`;
  const description = `${product.description} Crafted in ${product.material}. Available now at Belle'Mi.`;
  const imageUrl = product.image;

  return {
    title,
    description,
    openGraph: {
      title: `${product.name} | Belle'Mi`,
      description,
      images: [
        {
          url: imageUrl,
          width: 800,
          height: 1000,
          alt: product.name,
        },
      ],
      type: "website",
      siteName: "Belle'Mi",
    },
    twitter: {
      card: "summary_large_image",
      title: `${product.name} | Belle'Mi`,
      description,
      images: [imageUrl],
    },
  };
}

export default async function ProductDetailPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const product = getProductBySlug(slug);

  if (!product) {
    return notFound();
  }

  const relatedProducts = getRelatedProducts(product, 4);

  // Schema.org Product Structured Data (JSON-LD)
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    image: product.images.length > 0 ? product.images : [product.image],
    description: product.description,
    sku: `BLM-${product.id.toUpperCase()}`,
    brand: {
      "@type": "Brand",
      name: "Belle'Mi",
    },
    offers: {
      "@type": "Offer",
      url: `https://bellemi.com/product/${product.slug}`,
      priceCurrency: "BDT",
      price: product.discountPrice || product.price,
      priceValidUntil: "2027-12-31",
      availability: "https://schema.org/InStock",
      itemCondition: "https://schema.org/NewCondition",
      seller: {
        "@type": "Organization",
        name: "Belle'Mi",
      },
    },
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: product.rating.toString(),
      reviewCount: product.reviewCount.toString(),
      bestRating: "5",
      worstRating: "1",
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ProductDetailView product={product} relatedProducts={relatedProducts} />
    </>
  );
}
