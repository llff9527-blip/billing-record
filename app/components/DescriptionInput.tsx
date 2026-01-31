"use client";

import { useState, useEffect, useRef } from "react";

export default function DescriptionInput({
  ledgerId,
  token,
  value,
  onChange,
}: {
  ledgerId: string;
  token: string | null;
  value: string;
  onChange: (val: string) => void;
}) {
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (loaded) return;
    const headers: Record<string, string> = {};
    if (token) headers["X-Ledger-Token"] = token;

    fetch(`/api/ledgers/${ledgerId}/descriptions`, { headers })
      .then((r) => r.json())
      .then((data: { description: string }[]) => {
        setSuggestions(data.map((d) => d.description));
        setLoaded(true);
      })
      .catch(() => {});
  }, [ledgerId, token, loaded]);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const filtered = value
    ? suggestions.filter((s) => s.toLowerCase().includes(value.toLowerCase()))
    : suggestions;

  return (
    <div ref={wrapperRef} className="relative">
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onFocus={() => setShowDropdown(true)}
        className="w-full border border-gray-300 rounded-lg px-3 py-2 min-h-[44px] text-base"
        placeholder="输入描述"
        required
      />
      {showDropdown && filtered.length > 0 && (
        <ul className="absolute z-10 w-full bg-white border border-gray-200 rounded-lg mt-1 max-h-48 overflow-y-auto shadow-lg">
          {filtered.map((s) => (
            <li
              key={s}
              className="px-3 py-2 cursor-pointer hover:bg-gray-100 active:bg-gray-200 text-sm"
              onMouseDown={() => {
                onChange(s);
                setShowDropdown(false);
              }}
            >
              {s}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
