export interface Zone {
  zoneId: string;
  name: string;
  securityLevel: Severity;
}
export interface Site {
  siteId: string;
  name: string;
  city: string;
  country: string;
  timezone: string;
  zones: Zone[];
}
export type Severity = 'high' | 'medium' | 'low';

export interface Range {
  siteId: string;
  fromUtc: number;
  toUtc: number;
}
export interface Footfall {
  footfall: number;
}
export interface Dwell {
  avgDwellMinutes: number;
  dwellRecords: number;
}
export interface OccupancyBucket {
  utc: number;
  avg: number;
}
export interface DemographicsBucket {
  utc: number;
  male: number;
  female: number;
}
export interface EntryRecord {
  personId: string;
  personName: string;
  gender: string;
  zoneName: string;
  entryUtc: number | null;
  exitUtc: number | null;
  dwellMinutes: number | null;
}
export interface EntryPage {
  totalRecords: number;
  totalPages: number;
  pageNumber: number;
  records: EntryRecord[];
}
export interface AlertEvent {
  eventId: string;
  ts: number;
  direction: 'entry' | 'exit' | 'zone-entry' | string;
  personName: string;
  severity: Severity;
  zoneName: string;
  siteId: string;
  siteName: string;
}
export interface LiveOccupancy {
  ts: number;
  siteId: string;
  siteOccupancy: number;
  genderCount: { male: number; female: number };
}
