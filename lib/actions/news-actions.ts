"use server";

import getNews from "@/lib/models/news";

export async function fetchNewsPageAction(page: number) {
  const { news, totalCount } = await getNews(page);
  return { news, totalCount };
}
