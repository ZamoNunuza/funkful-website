
"use client";

import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";

type SearchableOption = {
  value: string;
  label: string;
};

type SearchableSelectProps = {
  name: string;
  options: SearchableOption[];
  placeholder?: string;
  searchPlaceholder?: string;
  defaultValue?: string;
  className?: string;
  required?: boolean;
  onValueChange?: (value: string) => void;
};

export function SearchableSelect({
  name,
  options,
  placeholder = "Choose an option...",
  searchPlaceholder = "Type to search...",
  defaultValue = "",
  className = "",
  required = false,
  onValueChange,
}: SearchableSelectProps) {
  const id = useId();
  const inputRef = useRef<HTMLInputElement>(null);

  const initialOption = options.find(
    (option) => option.value === defaultValue
  );

  const [selectedValue, setSelectedValue] = useState(defaultValue);
  const [query, setQuery] = useState(initialOption?.label ?? "");
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  const filteredOptions = useMemo(() => {
    const search = query.toLowerCase().trim();

    return options.filter((option) =>
      option.label.toLowerCase().includes(search)
    );
  }, [options, query]);

  useEffect(() => {
    inputRef.current?.setCustomValidity(
      required && !selectedValue
        ? "Please select an option from the list."
        : ""
    );
  }, [required, selectedValue]);

  function selectOption(option: SearchableOption) {
    setSelectedValue(option.value);
    setQuery(option.label);
    setOpen(false);
    setActiveIndex(0);
    onValueChange?.(option.value);
  }

  function handleChange(value: string) {
    setQuery(value);
    setSelectedValue("");
    setOpen(true);
    setActiveIndex(0);
  }

  function handleKeyDown(
    event: React.KeyboardEvent<HTMLInputElement>
  ) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setOpen(true);
      setActiveIndex((index) =>
        Math.min(index + 1, filteredOptions.length - 1)
      );
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((index) => Math.max(index - 1, 0));
    }

    if (event.key === "Enter" && open) {
      event.preventDefault();

      const option = filteredOptions[activeIndex];

      if (option) selectOption(option);
    }

    if (event.key === "Escape") {
      setOpen(false);
    }
  }

  return (
    <div className="relative">
      <input
        ref={inputRef}
        id={id}
        type="text"
        role="combobox"
        aria-expanded={open}
        aria-controls={`${id}-listbox`}
        aria-autocomplete="list"
        aria-activedescendant={
          open && filteredOptions[activeIndex]
            ? `${id}-option-${activeIndex}`
            : undefined
        }
        autoComplete="off"
        required={required}
        value={query}
        placeholder={placeholder}
        onChange={(event) => handleChange(event.target.value)}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onKeyDown={handleKeyDown}
        className={`${className} w-full`}
      />

      <input
        type="hidden"
        name={name}
        value={selectedValue}
      />

      {open && (
        <div
          id={`${id}-listbox`}
          role="listbox"
          className="absolute left-0 right-0 top-full z-50 mt-1 max-h-60 overflow-y-auto rounded-xl border border-black/10 bg-white p-1 shadow-xl"
        >
          {filteredOptions.length > 0 ? (
            filteredOptions.map((option, index) => (
              <button
                key={option.value}
                id={`${id}-option-${index}`}
                type="button"
                role="option"
                aria-selected={selectedValue === option.value}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => selectOption(option)}
                className={`w-full rounded-lg px-3 py-2.5 text-left text-sm transition-colors ${
                  selectedValue === option.value
                    ? "bg-black/10 font-semibold"
                    : index === activeIndex
                      ? "bg-black/5"
                      : "hover:bg-black/5"
                }`}
              >
                {option.label}
              </button>
            ))
          ) : (
            <p className="px-3 py-4 text-center text-sm text-gray-500">
              No matching results found.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
