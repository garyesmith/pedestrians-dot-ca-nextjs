
export type NewsArticle = {
  id: string;
  title: string;
  url: string;
  created_at: string;
  image_url: string;
};

export type NewsListProps = {
  news: NewsArticle[];
};