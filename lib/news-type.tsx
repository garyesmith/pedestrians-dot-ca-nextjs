
export type NewsArticle = {
  id: string;
  title: string;
  url: string;
  collision_date: string;
  image_url: string;
};

export type NewsListProps = {
  news: NewsArticle[];
};