"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import type { AddressSuggestion } from "@/lib/address-suggest";

type AddressAutocompleteProps = {
  showApt?: boolean;
  showState?: boolean;
  defaults?: {
    addressLine1?: string;
    city?: string;
    state?: string;
    zip?: string;
  };
};

export function AddressAutocomplete({
  showApt = true,
  showState = true,
  defaults,
}: AddressAutocompleteProps) {
  const listId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const [street, setStreet] = useState(defaults?.addressLine1 || "");
  const [city, setCity] = useState(defaults?.city || "Chicago");
  const [state, setStateValue] = useState(defaults?.state || "IL");
  const [zip, setZip] = useState(defaults?.zip || "");
  const [suggestions, setSuggestions] = useState<AddressSuggestion[]>([]);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [loading, setLoading] = useState(false);
  const skipSuggest = useRef(false);

  useEffect(() => {
    function onPointerDown(event: MouseEvent) {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
        setActive(-1);
      }
    }
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, []);

  useEffect(() => {
    if (skipSuggest.current) {
      skipSuggest.current = false;
      return;
    }

    const query = street.trim();
    if (query.length < 3) {
      setSuggestions([]);
      setOpen(false);
      setLoading(false);
      return;
    }

    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(
          `/api/address-suggest?q=${encodeURIComponent(query)}`,
          { signal: controller.signal },
        );
        const data = (await res.json()) as {
          suggestions?: AddressSuggestion[];
        };
        const next = data.suggestions || [];
        setSuggestions(next);
        setOpen(next.length > 0);
        setActive(next.length > 0 ? 0 : -1);
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          setSuggestions([]);
          setOpen(false);
        }
      } finally {
        setLoading(false);
      }
    }, 280);

    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [street]);

  function applySuggestion(suggestion: AddressSuggestion) {
    skipSuggest.current = true;
    setStreet(suggestion.addressLine1);
    setCity(suggestion.city);
    setStateValue(suggestion.state);
    setZip(suggestion.zip);
    setSuggestions([]);
    setOpen(false);
    setActive(-1);
  }

  function onStreetKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (!open || suggestions.length === 0) return;

    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive((i) => (i + 1) % suggestions.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((i) => (i <= 0 ? suggestions.length - 1 : i - 1));
    } else if (event.key === "Enter" && active >= 0) {
      event.preventDefault();
      applySuggestion(suggestions[active]);
    } else if (event.key === "Escape") {
      setOpen(false);
      setActive(-1);
    }
  }

  return (
    <div ref={rootRef} className="space-y-4">
      <label className="block">
        <span className="mb-1.5 block text-sm font-semibold text-steel">
          Street address
        </span>
        <div className="relative">
          <input
            className="input-field"
            name="addressLine1"
            value={street}
            onChange={(e) => setStreet(e.target.value)}
            onFocus={() => {
              if (suggestions.length > 0) setOpen(true);
            }}
            onKeyDown={onStreetKeyDown}
            autoComplete="street-address"
            aria-autocomplete="list"
            aria-controls={listId}
            aria-expanded={open}
            role="combobox"
            placeholder="Start typing a Chicago address"
            required
          />
          {loading ? (
            <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-fog">
              Searching…
            </span>
          ) : null}
          {open && suggestions.length > 0 ? (
            <ul
              id={listId}
              role="listbox"
              className="absolute z-20 mt-1 max-h-56 w-full overflow-auto border border-steel/15 bg-loksy-white shadow-[0_16px_40px_-24px_rgba(16,20,26,0.55)]"
            >
              {suggestions.map((suggestion, index) => (
                <li key={suggestion.id} role="option" aria-selected={index === active}>
                  <button
                    type="button"
                    className={`block w-full px-3 py-2.5 text-left text-sm ${
                      index === active
                        ? "bg-lake/10 text-lake-deep"
                        : "text-ink hover:bg-mist/60"
                    }`}
                    onMouseEnter={() => setActive(index)}
                    onClick={() => applySuggestion(suggestion)}
                  >
                    {suggestion.label}
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
        <span className="mt-1.5 block text-xs text-fog">
          Pick a suggestion to fill city, state, and ZIP.
        </span>
      </label>

      {showApt ? (
        <label className="block">
          <span className="mb-1.5 block text-sm font-semibold text-steel">
            Apt / suite
          </span>
          <input className="input-field" name="addressLine2" autoComplete="address-line2" />
        </label>
      ) : null}

      <div
        className={`grid gap-3 ${showState ? "sm:grid-cols-3" : "sm:grid-cols-2"}`}
      >
        <label className="block">
          <span className="mb-1.5 block text-sm font-semibold text-steel">City</span>
          <input
            className="input-field"
            name="city"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            autoComplete="address-level2"
            required
          />
        </label>
        {showState ? (
          <label className="block">
            <span className="mb-1.5 block text-sm font-semibold text-steel">
              State
            </span>
            <input
              className="input-field"
              name="state"
              value={state}
              onChange={(e) => setStateValue(e.target.value)}
              autoComplete="address-level1"
              required
            />
          </label>
        ) : (
          <input type="hidden" name="state" value={state} />
        )}
        <label className="block">
          <span className="mb-1.5 block text-sm font-semibold text-steel">ZIP</span>
          <input
            className="input-field"
            name="zip"
            value={zip}
            onChange={(e) => setZip(e.target.value)}
            autoComplete="postal-code"
            placeholder="60614"
            required
          />
        </label>
      </div>
    </div>
  );
}
