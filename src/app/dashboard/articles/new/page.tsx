"use client";

import ArticleEditor from "@/components/dashboard/ArticleEditor";

export default function NewArticlePage() {
  return (
    <div className="-m-8">
      <ArticleEditor mode="create" />
    </div>
  );
}
