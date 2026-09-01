"use server";

import getNews from "@/lib/data/news";

export async function fetchNewsPageAction(page: number) {
  const { articles, totalCount } = await getNews(page);
  return { articles, totalCount };
}
