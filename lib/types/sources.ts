
export type SourceRecord = {
  id: string;
  domain: string;
  full_name: string;
};

export type SourceListProps = {
  sources: SourceRecord[];
};