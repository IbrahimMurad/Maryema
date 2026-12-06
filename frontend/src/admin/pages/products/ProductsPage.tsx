import { useCallback, useState } from "react";
import { useNavigate, useSearchParams } from "react-router";

import { Button } from "../../../components/Button";
import { Icon } from "../../../components/Icon";
import { Message } from "../../../components/Message";
import { useCategories } from "../../api/categories";
import { type ListFilters, useProductList } from "../../api/products";
import panel from "../../components/panel.module.css";
import { products } from "../../lib/arabic";
import { BulkBar } from "./BulkBar";
import { readFilters, writeFilters } from "./filters";
import { ProductFilters } from "./ProductFilters";
import { ProductTable } from "./ProductTable";
import styles from "./Products.module.css";
import { StatusTabs } from "./StatusTabs";
import { useStatusChange } from "./useStatusChange";

/** Every product: search, a category, a status tab; change many at once. */
export function ProductsPage() {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const filters = readFilters(params);
  const list = useProductList(filters);
  const categories = useCategories();
  const { change, toggleArchive } = useStatusChange();

  // The selection belongs to one set of filters: changing them starts afresh.
  const key = JSON.stringify(filters);
  const [picked, setPicked] = useState<{ key: string; ids: number[] }>({ key, ids: [] });
  const selected = picked.key === key ? picked.ids : [];
  const select = (ids: number[]) => setPicked({ key, ids });

  const update = useCallback(
    (change: Partial<ListFilters>) =>
      setParams((current) => writeFilters({ ...readFilters(current), ...change }), { replace: true }),
    [setParams],
  );
  const search = useCallback((q: string) => update({ q }), [update]);

  const data = list.data;
  const rows = data?.items ?? [];
  const tops = (categories.data ?? []).filter((category) => category.parent_id === null);

  return (
    <section aria-labelledby="adm-h-prod" className={`${panel.page} ${styles.page}`}>
      <div className={panel.head}>
        <div>
          <h1 id="adm-h-prod">المنتجات</h1>
          <p>{data ? `${products(data.shop_total)} · ${data.shop_published} منشور` : " "}</p>
        </div>
        <Button height={44} onClick={() => navigate("/admin/products/new")}>
          <Icon name="plus" size={20} />
          إضافة منتج
        </Button>
      </div>

      <ProductFilters
        q={filters.q}
        onSearch={search}
        category={filters.category}
        categories={tops}
        onCategory={(category) => update({ category })}
      />

      <StatusTabs status={filters.status} counts={data?.counts} onChange={(status) => update({ status })} />

      {selected.length > 0 && (
        <BulkBar
          count={selected.length}
          onChange={(status) =>
            change(
              rows.filter((row) => selected.includes(row.id)),
              status,
              undefined,
              () => select([]),
            )
          }
          onClear={() => select([])}
        />
      )}

      {list.isError && !data ? (
        <Message
          title="مقدرناش نجيب المنتجات"
          sub="اتأكدي من الإنترنت وجربي تاني."
          action={{ label: "جربي تاني", onClick: () => void list.refetch() }}
        />
      ) : (
        <ProductTable
          rows={rows}
          loading={!data}
          selected={selected}
          onSelect={select}
          onArchive={toggleArchive}
          query={filters.q}
          onClearFilters={() => update({ q: "", category: null, status: null })}
        />
      )}

      {data && <p className={styles.foot}>{`ظاهر ${rows.length} من ${products(data.shop_total)}`}</p>}
    </section>
  );
}
