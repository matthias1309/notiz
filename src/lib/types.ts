export type Page = {
  id: string;
  title: string;
  icon: string | null;
  parentId: string | null;
  order: number;
  createdAt: string;
  updatedAt: string;
};

export type Block = {
  id: string;
  pageId: string;
  type: string;
  content: string;
  order: number;
  createdAt: string;
  updatedAt: string;
};
