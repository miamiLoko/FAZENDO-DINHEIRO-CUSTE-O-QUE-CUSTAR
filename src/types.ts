export interface EbookPage {
  id: number;
  title: string;
  content?: string;
  status: 'pending' | 'generating' | 'completed';
}

export interface EbookOutline {
  title: string;
  pages: EbookPage[];
}
