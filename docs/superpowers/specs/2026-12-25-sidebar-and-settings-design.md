# Sidebar view, readout position and settings

**Intent.** Let people decide where the hardware stats show and how they look, and stop spending a conversation tab on them.

**Goals**
- The full view opens in dsh's right sidebar, beside the chat. The Hardware tab goes away, and stays only as a fallback on a dsh without that sidebar.
- The readout shows in the header (default), in dsh's Session panel, in both, or nowhere. Pressing it opens the popover or goes straight to the sidebar.
- Nothing is cut off: narrow places get one full-width row per item, and the header drops items that do not fit.
- A Hardware page in dsh's Settings with a live preview: colours, readout style, what to show, cards, reset.

**Non-goals.** Drag-and-drop layouts, per-GPU colours, custom CSS.

## Approaches considered

| Full view | Trade-off |
|---|---|
| Right sidebar (chosen) | Chat stays visible, public API (`ctx.sidebarRight`), and dsh-claude-style opens its own tabs through the same API |
| Conversation tab, as in 0.1.0 | Hides the chat, and dsh has no call for switching to it |
| Own overlay | Would fight dsh's panels for space |

The foot of the left sidebar was tried as a readout position and left out: dsh-claude-style hides it.

## Decisions

- Settings are kept per browser, like nicknames. Unknown or broken values fall back to the default, one field at a time.
- Load and memory each have one colour everywhere. Amber and red stay reserved for warnings, so no preset uses them. A custom colour with less than 3:1 contrast in a theme gets a warning, not a refusal.
- dsh-claude-style fades the right side of the header when the pointer is not over the chat. That is its design and is left alone; the Session panel position is the way around it.
- In the Session panel the section registers at order 5, above dsh-claude-style's sections (10 to 40). People can still drag it elsewhere.
- dsh 0.2 has no Session panel. There, a readout set to the panel shows in the header instead of nowhere.
