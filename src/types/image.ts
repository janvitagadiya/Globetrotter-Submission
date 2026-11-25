export interface ImageAttribution {
  photographerName: string;
  photographerUrl?: string;
  source: 'unsplash' | 'wikimedia' | 'curated';
  sourceUrl?: string;
  downloadLocation?: string;
}

export interface PhotoResult {
  url: string;
  thumbUrl: string;
  alt: string;
  attribution: ImageAttribution;
}
