// Theme registry. To add a theme: copy a theme file, give it a new id,
// import it here, and add the id to the "theme" enum in both schema files.

import thermal from './thermal.mjs';
import cafe from './cafe.mjs';
import luxe from './luxe.mjs';
import brutal from './brutal.mjs';
import diner from './diner.mjs';

export const THEMES = Object.fromEntries([thermal, cafe, luxe, brutal, diner].map((t) => [t.id, t]));
export const THEME_IDS = Object.keys(THEMES);
export const DEFAULT_THEME = 'thermal';
