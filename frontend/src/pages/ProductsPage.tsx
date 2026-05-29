import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Alert } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Table, TBody, TD, TH, THead, TR } from '@/components/ui/table';
import { useAuth } from '@/context/AuthContext';
import { notifyDataChanged, subscribeDataChanged } from '@/lib/data-events';
import { apiDelete, apiGet } from '@/lib/api';
import { formatCurrency } from '@/lib/utils';
import type { Category, Product, WarehouseLocation } from '@/types';

export function ProductsPage() {
  const { hasRole } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [locations, setLocations] = useState<WarehouseLocation[]>([]);
  const [search, setSearch] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [warehouseLocationId, setWarehouseLocationId] = useState('');
  const [lowStock, setLowStock] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const canWrite = hasRole(['ADMIN', 'WAREHOUSE_STAFF']);
  const canDelete = hasRole(['ADMIN']);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiGet<Product[]>('/products', {
        params: {
          search: search || undefined,
          categoryId: categoryId || undefined,
          warehouseLocationId: warehouseLocationId || undefined,
          lowStock: lowStock ? 'true' : undefined,
        },
      });
      setProducts(data);
      setError('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ürünler yüklenemedi.');
    } finally {
      setLoading(false);
    }
  }, [categoryId, lowStock, search, warehouseLocationId]);

  useEffect(() => {
    Promise.all([
      apiGet<Category[]>('/categories'),
      apiGet<WarehouseLocation[]>('/warehouse-locations'),
    ])
      .then(([categoryData, locationData]) => {
        setCategories(categoryData);
        setLocations(locationData);
      })
      .catch((err) =>
        setError(err instanceof Error ? err.message : 'Filtreler yüklenemedi.'),
      );
  }, []);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  useEffect(() => subscribeDataChanged(loadProducts), [loadProducts]);

  const criticalProducts = useMemo(
    () => products.filter((product) => product.currentStock <= product.minStock),
    [products],
  );

  async function removeProduct(product: Product) {
    const approved = window.confirm(
      `${product.brand} ${product.model} pasife alınsın mı?`,
    );
    if (!approved) {
      return;
    }

    try {
      await apiDelete<Product>(`/products/${product.id}`);
      notifyDataChanged('products');
      setProducts((current) => current.filter((item) => item.id !== product.id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ürün silinemedi.');
    }
  }

  return (
    <div>
      <PageHeader
        title="Ürünler"
        description={`${products.length} aktif stok kartı`}
        action={
          canWrite ? (
            <Button asChild>
              <Link to="/products/new">
                <Plus className="h-4 w-4" />
                Yeni Ürün
              </Link>
            </Button>
          ) : null
        }
      />

      {error ? (
        <Alert className="mb-4" variant="danger">
          {error}
        </Alert>
      ) : null}

      {criticalProducts.length > 0 ? (
        <Alert className="mb-4" variant="danger">
          <div className="font-semibold">{criticalProducts.length} ürün kritik stokta.</div>
          <div className="mt-1 text-xs text-red-700">
            En düşük stok: {Math.min(...criticalProducts.map((product) => product.currentStock))} adet
          </div>
        </Alert>
      ) : null}

      <Card className="mb-4">
        <CardContent className="grid gap-3 p-4 md:grid-cols-[1.2fr_1fr_1fr_auto]">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              className="pl-9"
              placeholder="Marka, model, seri no veya barkod"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>
          <Select
            value={categoryId}
            onChange={(event) => setCategoryId(event.target.value)}
          >
            <option value="">Tüm kategoriler</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </Select>
          <Select
            value={warehouseLocationId}
            onChange={(event) => setWarehouseLocationId(event.target.value)}
          >
            <option value="">Tüm lokasyonlar</option>
            {locations.map((location) => (
              <option key={location.id} value={location.id}>
                {location.name}
              </option>
            ))}
          </Select>
          <label className="flex h-10 items-center gap-2 rounded-md border bg-white px-3 text-sm font-medium shadow-sm">
            <input
              type="checkbox"
              checked={lowStock}
              onChange={(event) => setLowStock(event.target.checked)}
            />
            Kritik stok
          </label>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0">
          <Table>
            <THead>
              <TR>
                <TH>Ürün</TH>
                <TH>Kategori</TH>
                <TH>Lokasyon</TH>
                <TH>Stok</TH>
                <TH>Fiyat</TH>
                <TH className="text-right">İşlem</TH>
              </TR>
            </THead>
            <TBody>
              {products.map((product) => {
                const critical = product.currentStock <= product.minStock;
                return (
                  <TR
                    key={product.id}
                    className={
                      critical
                        ? 'border-l-4 border-l-red-500 bg-red-50/80 hover:bg-red-50'
                        : ''
                    }
                  >
                    <TD>
                      <div className="flex items-center gap-2 font-semibold">
                        {critical ? (
                          <AlertTriangle className="h-4 w-4 text-red-600" />
                        ) : null}
                        {product.brand} {product.model}
                      </div>
                      <div className="mt-1 text-xs text-muted-foreground">
                        {product.btu} BTU
                        {product.serialNumber
                          ? ` / Seri: ${product.serialNumber}`
                          : ''}
                      </div>
                    </TD>
                    <TD>{product.category?.name}</TD>
                    <TD>{product.warehouseLocation?.name}</TD>
                    <TD>
                      <div className="flex items-center gap-2">
                        <span className="text-base font-bold">{product.currentStock}</span>
                        {critical ? (
                          <Badge variant="destructive">Kritik</Badge>
                        ) : (
                          <Badge variant="outline">Min {product.minStock}</Badge>
                        )}
                      </div>
                    </TD>
                    <TD>{formatCurrency(product.price)}</TD>
                    <TD>
                      <div className="flex justify-end gap-2">
                        {canWrite ? (
                          <Button variant="outline" size="icon" asChild>
                            <Link
                              to={`/products/${product.id}/edit`}
                              aria-label="Ürünü düzenle"
                            >
                              <Pencil className="h-4 w-4" />
                            </Link>
                          </Button>
                        ) : null}
                        {canDelete ? (
                          <Button
                            variant="destructive"
                            size="icon"
                            onClick={() => removeProduct(product)}
                            aria-label="Ürünü pasife al"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        ) : null}
                      </div>
                    </TD>
                  </TR>
                );
              })}
              {!loading && products.length === 0 ? (
                <TR>
                  <TD colSpan={6} className="py-8 text-center text-muted-foreground">
                    Ürün bulunamadı.
                  </TD>
                </TR>
              ) : null}
            </TBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
