export type FilterState = {
  genre: string;
  country: string;
  year: string;
  status: string;
  sort: string;
};

export type FilterOption = {
  label: string;
  value: string;
  slug?: string;
};
