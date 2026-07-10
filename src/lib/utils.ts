/**
 * Helper to combine conditional CSS class names.
 */
export function cn(...classes: (string | boolean | undefined | null | {[key: string]: boolean})[]): string {
  const result: string[] = [];

  for (const item of classes) {
    if (!item) continue;
    if (typeof item === 'string') {
      result.push(item);
    } else if (typeof item === 'object') {
      for (const [key, value] of Object.entries(item)) {
        if (value) {
          result.push(key);
        }
      }
    }
  }

  return result.join(' ');
}

// Full app reload (jsdom can't navigate; tests stub this)
export const reloadApp = () => window.location.reload();
