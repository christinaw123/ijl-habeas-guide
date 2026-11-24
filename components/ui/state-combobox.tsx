"use client";

import { useLanguage } from "@/lib/i18n/LanguageContext";
import US_STATES from "@/lib/constants/usStates.json";
import { SearchCombobox } from "@/components/ui/search-combobox";

const STATE_OPTIONS = US_STATES.map((s) => ({ value: s, label: s }));

interface StateComboboxProps {
  id?: string;
  value: string | null;
  placeholder: string;
  onValueChange: (state: string) => void;
  onClear: () => void;
}

export function StateCombobox({ id, value, placeholder, onValueChange, onClear }: StateComboboxProps) {
  const { t } = useLanguage();
  return (
    <SearchCombobox
      id={id}
      options={STATE_OPTIONS}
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
