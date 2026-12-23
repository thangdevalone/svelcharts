export interface BlockInfo {
  /** The name of the file, without `.svelte`. Unique among all categories. */
  name: string;
  title: string;
  description: string;
  /** The bold line below the chart. Leave it out if the chart has its own ending. */
  trend?: string;
  /** The grey line below. */
  note?: string;
  /** Takes the whole width of the page. */
  isWide?: boolean;
  /** The component draws its own title, for example with buttons in it. */
  hasOwnHeader?: boolean;
}

export interface Category {
  id: string;
  title: string;
  description: string;
  /** Categories are listed by this number. */
  order: number;
  blocks: BlockInfo[];
}
