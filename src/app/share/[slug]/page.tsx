import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { PublicShareClient } from "@/components/share/PublicShareClient";
import type { PublicRecapSanitizedPayload } from "@/domain/recap/templates";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const share = await prisma.publicShare.findUnique({
    where: { publicSlug: slug },
    select: { title: true, subtitle: true, isPublished: true, moderationStatus: true },
  });
  if (!share || !share.isPublished || share.moderationStatus !== "VISIBLE") {
    return { title: "Story Not Found" };
  }
  return {
    title: share.title,
    description: share.subtitle || "Explore this fictional alternate life recap on ParallelLife.",
    openGraph: {
      title: `${share.title} — ParallelLife`,
      description: share.subtitle || "One life. Infinite possibilities.",
      type: "article",
    },
  };
}

export default async function PublicSharePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const share = await prisma.publicShare.findUnique({
    where: { publicSlug: slug },
    select: {
      publicSlug: true,
      title: true,
      sanitizedPayload: true,
      isPublished: true,
      moderationStatus: true,
    },
  });

  if (!share || !share.isPublished || share.moderationStatus !== "VISIBLE") {
    notFound();
  }

  return (
    <PublicShareClient
      slug={share.publicSlug}
      title={share.title}
      payload={share.sanitizedPayload as unknown as PublicRecapSanitizedPayload}
    />
  );
}
