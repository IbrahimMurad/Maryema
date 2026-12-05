import { createContext, useContext } from "react";

/** What any shop page can ask of the layout around it. */
export type Shell = { openDrawer: () => void };

export const ShellContext = createContext<Shell>({ openDrawer: () => {} });

export const useShell = (): Shell => useContext(ShellContext);

/** Route `handle`: which tab is lit and what sits at the bottom of the screen. */
export type ShopHandle = {
  tab?: "home" | "cats" | "saved" | "bag";
  /** "nav": the tab bar; "cta": a page-owned action bar (product, checkout). */
  bottom?: "nav" | "cta";
};
