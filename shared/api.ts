/**
 * Shared code between client and server
 * Useful to share types between client and server
 * and/or small pure JS functions that can be used on both client and server
 */

/**
 * Example response type for /api/demo
 */
export interface DemoResponse {
  message: string;
}

export interface SentinelAssetRef {
  href: string;
  type?: string;
  title?: string;
}

export interface SentinelItemSummary {
  id: string;
  collection: string;
  datetime: string;
  cloud_cover?: number;
  thumbnail?: string;
  bbox?: number[];
  assets: {
    b04?: SentinelAssetRef; // Red
    b08?: SentinelAssetRef; // NIR
    visual?: SentinelAssetRef;
    qa?: SentinelAssetRef; // Scene classification
  };
}

export interface SentinelSearchResponse {
  count: number;
  items: SentinelItemSummary[];
}
