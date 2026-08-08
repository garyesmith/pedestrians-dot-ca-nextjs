
export type Source = {
  id: string;
  domain: string;
  full_name: string;
};

export type SourceListProps = {
  sources: Source[];
};