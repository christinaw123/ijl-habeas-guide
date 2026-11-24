// View-model types for the unknown-location results page.

export type Tab = "call-facilities" | "search-online" | "get-help";

export type Facility = {
  id: string;
  name: string;
  address: string[];
  phone?: string;
  phoneDisplay?: string;
  url?: string;
  urlDisplay?: string;
};
