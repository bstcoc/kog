import { Select, type SelectOption } from "../components/select";
import { FlagIcon } from "./flag-icon";
import { useLocale } from "./locale-store";
import { isLocale, SUPPORTED_LOCALES } from "./locales";

type LanguageSwitcherProps = {
  ariaLabel: string;
  className?: string;
};

const LANGUAGE_OPTIONS: SelectOption[] = SUPPORTED_LOCALES.map(({ code, nativeName }) => ({
  value: code,
  label: nativeName,
  lang: code,
  icon: <FlagIcon locale={code} />,
}));

export function LanguageSwitcher({ ariaLabel, className }: LanguageSwitcherProps) {
  const [locale, setLocale] = useLocale();
  return (
    <Select
      value={locale}
      onValueChange={(value) => {
        if (isLocale(value)) setLocale(value);
      }}
      options={LANGUAGE_OPTIONS}
      ariaLabel={ariaLabel}
      className={className}
    />
  );
}
