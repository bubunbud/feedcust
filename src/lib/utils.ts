import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function codePattern(value: string) {
  return /^[A-Za-z0-9][A-Za-z0-9-]{1,48}$/.test(value);
}

export function customerLabel(name: string, country: string) {
  const place = country.trim();
  return place ? `${name.trim()} - ${place}` : name.trim();
}
