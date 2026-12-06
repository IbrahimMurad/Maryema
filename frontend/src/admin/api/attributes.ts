import { useMutation, useQueryClient } from "@tanstack/react-query";

import { adminApi } from "./client";
import { type Attribute, ATTRIBUTES_KEY, type AttributeValue } from "./options";
import { PRODUCTS_KEY } from "./products";

export type AttributeInput = { name_ar: string; name_en: string };
export type ValueInput = { value_ar: string; value_en: string };

/** The list changes here at once, so a new card or chip shows (and can take focus) before the refetch. */
function useList() {
  const client = useQueryClient();
  return {
    edit: (change: (list: Attribute[]) => Attribute[]) =>
      client.setQueryData<Attribute[]>(ATTRIBUTES_KEY, (list) => list && change(list)),
    refresh: () => {
      // Products' editor data holds value ids too.
      for (const key of [ATTRIBUTES_KEY, PRODUCTS_KEY]) void client.invalidateQueries({ queryKey: key });
    },
  };
}

export function useSaveAttribute() {
  const list = useList();
  return useMutation({
    mutationFn: ({ id, input }: { id: number | null; input: AttributeInput }) =>
      id === null ? adminApi.post<Attribute>("attributes", input) : adminApi.put<Attribute>(`attributes/${id}`, input),
    onSuccess: (saved) =>
      list.edit((all) => (all.some((one) => one.id === saved.id) ? all.map((one) => (one.id === saved.id ? saved : one)) : [...all, saved])),
    onSettled: list.refresh,
  });
}

/** Moves show at once; a failure puts the old order back. */
export function useReorderAttributes() {
  const client = useQueryClient();
  const list = useList();
  return useMutation({
    mutationFn: (ids: number[]) => adminApi.put<Attribute[]>("attributes/order", { ids }),
    onMutate: async (ids) => {
      await client.cancelQueries({ queryKey: ATTRIBUTES_KEY });
      const before = client.getQueryData<Attribute[]>(ATTRIBUTES_KEY);
      list.edit((all) => ids.flatMap((id) => all.filter((one) => one.id === id)));
      return { before };
    },
    onError: (_error, _ids, context) => {
      if (context?.before) client.setQueryData(ATTRIBUTES_KEY, context.before);
    },
    onSettled: list.refresh,
  });
}

export function useDeleteAttribute() {
  const list = useList();
  return useMutation({
    mutationFn: (id: number) => adminApi.delete<null>(`attributes/${id}`),
    onSuccess: (_none, id) => list.edit((all) => all.filter((one) => one.id !== id)),
    onSettled: list.refresh,
  });
}

export function useAddValue() {
  const list = useList();
  return useMutation({
    mutationFn: ({ attributeId, input }: { attributeId: number; input: ValueInput }) =>
      adminApi.post<AttributeValue>(`attributes/${attributeId}/values`, input),
    onSuccess: (value, { attributeId }) =>
      list.edit((all) => all.map((one) => (one.id === attributeId ? { ...one, values: [...one.values, value] } : one))),
    onSettled: list.refresh,
  });
}

export function useDeleteValue() {
  const list = useList();
  return useMutation({
    mutationFn: ({ attributeId, valueId }: { attributeId: number; valueId: number }) =>
      adminApi.delete<null>(`attributes/${attributeId}/values/${valueId}`),
    onSuccess: (_none, { attributeId, valueId }) =>
      list.edit((all) =>
        all.map((one) => (one.id === attributeId ? { ...one, values: one.values.filter((value) => value.id !== valueId) } : one)),
      ),
    onSettled: list.refresh,
  });
}
