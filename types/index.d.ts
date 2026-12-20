export type Percent = number | null
export type Theme = 'm1' | 'm2' | 'm3' | 'm4' | 'm5' | 'm6' | 'm7' | 'm8' | 'm9' | 'm10' | 'm11' | 'm12'
export type Choice = Theme | 'auto' | 'off'
export type Shown = { choice: Choice; theme: Theme | null } | null

declare module 'claude-code' {
  interface PluginState {
    'shiki-themes': { used: Percent; preview: Percent; shown: Shown; isOpen: boolean; isBuddy: boolean; frame: 0 | 1 }
  }
}
