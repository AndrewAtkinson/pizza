// Counts a key action (like "recipe_saved") in PostHog, so it shows under
// "What people did" in Client Pulse. Does nothing until PostHog has loaded.
export function track(event: string, properties: Record<string, unknown> = {}) {
  try {
    (window as { __ph?: { capture: (e: string, p: Record<string, unknown>) => void } }).__ph?.capture(event, properties);
  } catch {
    // Analytics must never cause an error of its own.
  }
}
