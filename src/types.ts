export type ViewingFormat =
  | "Theater"
  | "IMAX"
  | "Dolby"
  | "Premium Large Format"
  | "Streaming"
  | "Home Theater"
  | "Airplane"
  | "Other";

export const VIEWING_FORMATS: ViewingFormat[] = [
  "Theater",
  "IMAX",
  "Dolby",
  "Premium Large Format",
  "Streaming",
  "Home Theater",
  "Airplane",
  "Other",
];

export type Bucket = "liked" | "fine" | "disliked";

export const BUCKET_LABELS: Record<Bucket, string> = {
  liked: "Liked it",
  fine: "It was fine",
  disliked: "Didn't like it",
};

export const BUCKET_RANGES: Record<Bucket, [number, number]> = {
  liked: [6.8, 10.0],
  fine: [4.0, 6.7],
  disliked: [0.0, 3.9],
};

export interface Movie {
  id: string;
  title: string;
  releaseYear: number;
  dateWatched: string;
  format: ViewingFormat;
  notes?: string;
  bucket: Bucket;
  rankWithinBucket: number;
  derivedScore: number;
  createdAt: string;
  updatedAt: string;
}

export interface StubMovie {
  title: string;
  releaseYear: number;
}
