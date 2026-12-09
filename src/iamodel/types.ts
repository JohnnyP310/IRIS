export type Detection = {
  label: string;
  description?: string;
  confidence?: number;
};

export type DetectionViewState = {
  busy: boolean;
  message: string;
  detection: Detection | null;
};
