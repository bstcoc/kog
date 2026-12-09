import { Search } from "lucide-react";
import type { InputHTMLAttributes } from "react";
import { cn } from "../lib/utils";
import { Input } from "./input";

type SearchInputProps = Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & {
  wrapperClassName?: string;
};

export function SearchInput({
  className,
  wrapperClassName,
  ...props
}: SearchInputProps) {
  return (
    <div className={cn("relative", wrapperClassName)}>
      <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
      <Input type="search" className={cn("pl-8.5", className)} {...props} />
    </div>
  );
}
