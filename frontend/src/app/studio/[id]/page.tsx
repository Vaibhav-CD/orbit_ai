import React from "react";
import { LearningStudioView } from "@/components/LearningStudioView";

export default async function StudioDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const numericId = Number(id) || 1;
  return <LearningStudioView articleId={numericId} />;
}
