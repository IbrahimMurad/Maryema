import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { adminApi } from "./client";

export type SettingsInput = {
  name_ar: string;
  name_en: string;
  whatsapp: string;
  greeting_ar: string;
  greeting_en: string;
  delivery_ar: string;
  delivery_en: string;
  exchange_ar: string;
  exchange_en: string;
  hours_ar: string;
  hours_en: string;
  instagram: string;
  facebook: string;
  tiktok: string;
};

export type StoreSettings = SettingsInput & { updated_at: string };

/** A 400's errors: field → required or invalid. */
export type SettingsErrors = Partial<Record<keyof SettingsInput, string>>;

export const SETTINGS_KEY = ["admin", "settings"] as const;

export function useSettings() {
  return useQuery({
    queryKey: SETTINGS_KEY,
    queryFn: ({ signal }) => adminApi.get<StoreSettings>("settings", {}, signal),
  });
}

export function useSaveSettings() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: SettingsInput) => adminApi.put<StoreSettings>("settings", input),
    onSuccess: (saved) => client.setQueryData(SETTINGS_KEY, saved),
    // The shop's footer, contact page and WhatsApp links (and the dashboard's number) read ["store", lang].
    onSettled: () => void client.invalidateQueries({ queryKey: ["store"] }),
  });
}
