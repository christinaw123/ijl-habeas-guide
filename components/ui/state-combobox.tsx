"use client";

import { useLanguage } from "@/lib/i18n/LanguageContext";
import US_STATES from "@/lib/constants/usStates.json";
import US_TERRITORIES from "@/lib/constants/usTerritories.json";
import { SearchCombobox } from "@/components/ui/search-combobox";

const toOptions = (names: string[]) => names.map((s) => ({ value: s, label: s }));
const STATE_OPTIONS = toOptions(US_STATES);
// Territories are listed only where we have data for them: facilities do, but
// place_county has no territory places yet, so the arrest dropdown leaves them out.
const STATE_AND_TERRITORY_OPTIONS = toOptions(
  [...US_STATES, ...US_TERRITORIES].sort((a, b) => a.localeCompare(b))
);

interface StateComboboxProps {
  id?: string;
  value: string | null;
  placeholder: string;
  onValueChange: (state: string) => void;
  onClear: () => void;
  /** Also list Guam, the Northern Mariana Islands, Puerto Rico and the U.S. Virgin Islands. */
  includeTerritories?: boolean;
}

export function StateCombobox({
  id,
  value,
  placeholder,
  onValueChange,
  onClear,
  includeTerritories = false,
}: StateComboboxProps) {
  const { t } = useLanguage();
  return (
    <SearchCombobox
      id={id}
      options={includeTerritories ? STATE_AND_TERRITORY_OPTIONS : STATE_OPTIONS}
      value={value}
      placeholder={placeholder}
      searchPlaceholder={t("common.state.search")}
      noResultsText={t("common.state.noResults")}
      clearLabel={t("common.state.clear")}
      onValueChange={onValueChange}
      onClear={onClear}
    />
  );
}
