import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: Date | string): string {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  });
}

export function generateRandomKey(game: string): string {
  const knownPrefixes: Record<string, string> = {
    "PUBG MOBILE": "PBGM",
    "LAST ISLAND OF SURVIVAL": "LIOS",
    "FREE FIRE": "FIRE",
  };
  
  let prefix = knownPrefixes[game];
  if (!prefix) {
    const words = game.trim().split(/\s+/);
    if (words.length >= 2) {
      prefix = words.map(w => w.charAt(0).toUpperCase()).join('').slice(0, 4);
    } else {
      prefix = game.replace(/[^A-Za-z]/g, '').toUpperCase().slice(0, 4);
    }
    if (!prefix) prefix = "KEY";
  }
  
  const segment1 = Math.random().toString(36).substring(2, 7).toUpperCase();
  const segment2 = Math.random().toString(36).substring(2, 7).toUpperCase();
  const segment3 = Math.random().toString(36).substring(2, 7).toUpperCase();
  
  return `${prefix}-${segment1}-${segment2}-${segment3}`;
}

export function getKeyStatus(key: any): string {
  if (key.isRevoked) return "REVOKED";
  if (key.isPaused) return "PAUSED";
  if (!key.activatedAt) return "NOT ACTIVATED";
  
  const now = new Date();
  if (key.expiryDate && new Date(key.expiryDate) <= now) return "EXPIRED";
  return "ACTIVE";
}

export function getStatusColor(status: string): { bg: string, text: string, border: string } {
  switch (status) {
    case "ACTIVE":
      return { bg: "bg-green-500/10", text: "text-green-500", border: "border-green-500" };
    case "NOT ACTIVATED":
      return { bg: "bg-yellow-500/10", text: "text-yellow-500", border: "border-yellow-500" };
    case "PAUSED":
      return { bg: "bg-blue-500/10", text: "text-blue-500", border: "border-blue-500" };
    case "EXPIRED":
      return { bg: "bg-red-500/10", text: "text-red-500", border: "border-red-500" };
    case "REVOKED":
      return { bg: "bg-gray-500/10", text: "text-gray-500", border: "border-gray-500" };
    default:
      return { bg: "bg-blue-500/10", text: "text-blue-500", border: "border-blue-500" };
  }
}
