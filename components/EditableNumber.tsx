"use client";

import { useState, useEffect, useCallback } from "react";

interface EditableNumberProps {
  value: number;
  onChange: (v: number) => void;
  min?: number;
  step?: number;
  className?: string;
}

export function EditableNumber({
  value,
  onChange,
  min = 0.1,
  step,
  className,
}: EditableNumberProps) {
  const [local, setLocal] = useState(String(value));
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    if (!focused) {
      setLocal(String(value));
    }
  }, [value, focused]);

  const commit = useCallback(() => {
    const parsed = parseFloat(local);
    if (!isNaN(parsed) && parsed >= min) {
      onChange(parsed);
    } else {
      setLocal(String(value));
    }
  }, [local, min, onChange, value]);

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const raw = e.target.value;
      setLocal(raw);
      const parsed = parseFloat(raw);
      if (!isNaN(parsed) && parsed >= min) {
        onChange(parsed);
      }
    },
    [min, onChange]
  );

  return (
    <input
      type="number"
      value={local}
      onChange={handleChange}
      onFocus={(e) => {
        setFocused(true);
        e.target.select();
      }}
      onBlur={() => {
        setFocused(false);
        commit();
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter") e.currentTarget.blur();
      }}
      min={min}
      step={step}
      className={className}
    />
  );
}
