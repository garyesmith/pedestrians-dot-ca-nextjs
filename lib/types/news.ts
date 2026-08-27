
export type NewsRecord = {
  id: string;
  title: string;
  url: string;
  collision_date: string;
  image_url: string;
};

export type NewsListProps = {
  news: NewsRecord[];
  hasMore: boolean;
  now: string;
};