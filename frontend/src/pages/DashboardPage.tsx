import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  AlertTriangle,
  Boxes,
  PackageCheck,
  RefreshCw,
  TrendingDown,
  Wallet,
} from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Alert } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ChartFrame } from '@/components/ui/chart-frame';
import { Table, TBody, TD, TH, THead, TR } from '@/components/ui/table';
import { subscribeDataChanged } from '@/lib/data-events';
import { apiGet } from '@/lib/api';
import { formatCurrency, formatDate } from '@/lib/utils';
import type { DashboardSummary } from '@/types';

const chartColor = '#0f766e';

export function DashboardPage() {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const loadSummary = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiGet<DashboardSummary>('/dashboard/summary');
      setSummary(data);
      setLastUpdated(new Date());
      setError('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Kontrol paneli yüklenemedi.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSummary();
    const interval = window.setInterval(loadSummary, 10000);
    const unsubscribe = subscribeDataChanged(loadSummary);
    const onFocus = () => loadSummary();
    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        loadSummary();
      }
    };

    window.addEventListener('focus', onFocus);
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      window.clearInterval(interval);
      unsubscribe();
      window.removeEventListener('focus', onFocus);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [loadSummary]);

  const topOutgoing = useMemo(
    () =>
      summary?.topOutgoingProducts.map((item) => ({
        name: item.product
          ? `${item.product.brand} ${item.product.model}`
          : 'Silinmiş ürün',
        quantity: item.quantity,
      })) ?? [],
    [summary],
  );

  const categoryStockTotal =
    summary?.stockByCategory.reduce((total, item) => total + item.value, 0) ?? 0;
  const totalProducts =
    firstPositive(summary?.totalProducts, summary?.productCount) ?? 0;
  const totalStockQuantity =
    firstPositive(
      summary?.totalStockQuantity,
      summary?.totalStock,
      summary?.stockQuantity,
      categoryStockTotal,
    ) ??
    0;
  const criticalCount =
    Math.max(
      summary?.criticalStockCount ?? 0,
      summary?.criticalStock ?? 0,
      summary?.criticalProducts.length ?? 0,
    );
  const totalStockValue =
    firstPositive(summary?.totalStockValue, summary?.stockValue) ?? 0;

  return (
    <div>
      <PageHeader
        title="Kontrol Paneli"
        description={
          lastUpdated
            ? `Son güncelleme: ${lastUpdated.toLocaleTimeString('tr-TR')}`
            : 'Güncel depo özeti'
        }
        action={
          <Button variant="outline" size="sm" onClick={loadSummary} disabled={loading}>
            <RefreshCw className={loading ? 'h-4 w-4 animate-spin' : 'h-4 w-4'} />
            Yenile
          </Button>
        }
      />

      {error ? (
        <Alert className="mb-4" variant="danger">
          {error}
        </Alert>
      ) : null}

      {criticalCount > 0 ? (
        <Alert className="mb-4" variant="danger">
          <div className="font-semibold">{criticalCount} ürün kritik stokta.</div>
          <div className="mt-1 text-xs text-red-700">
            En düşük stoktaki ürünler: {summary?.criticalProducts
              .slice(0, 3)
              .map((product) => `${product.brand} ${product.model}`)
              .join(', ')}
          </div>
        </Alert>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Toplam Ürün"
          value={totalProducts}
          icon={<Boxes className="h-5 w-5" />}
        />
        <StatCard
          title="Toplam Stok"
          value={totalStockQuantity}
          icon={<PackageCheck className="h-5 w-5" />}
        />
        <StatCard
          title="Kritik Stok"
          value={criticalCount}
          icon={<AlertTriangle className="h-5 w-5" />}
          tone={criticalCount > 0 ? 'danger' : 'default'}
        />
        <StatCard
          title="Stok Değeri"
          value={formatCurrency(totalStockValue)}
          icon={<Wallet className="h-5 w-5" />}
        />
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Kategoriye Göre Stok</CardTitle>
          </CardHeader>
          <CardContent className="h-80">
            <ChartFrame>
              {({ width, height }) => (
                <BarChart width={width} height={height} data={summary?.stockByCategory ?? []}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="name" tickLine={false} axisLine={false} />
                  <YAxis tickLine={false} axisLine={false} />
                  <Tooltip />
                  <Bar dataKey="value" fill={chartColor} radius={[6, 6, 0, 0]} />
                </BarChart>
              )}
            </ChartFrame>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>En Çok Çıkan Ürünler</CardTitle>
          </CardHeader>
          <CardContent className="h-80">
            <ChartFrame>
              {({ width, height }) => (
                <BarChart width={width} height={height} data={topOutgoing}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="name" hide />
                  <YAxis tickLine={false} axisLine={false} />
                  <Tooltip />
                  <Bar dataKey="quantity" fill="#f59e0b" radius={[6, 6, 0, 0]} />
                </BarChart>
              )}
            </ChartFrame>
          </CardContent>
        </Card>
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[1.1fr_0.9fr]">
        <Card>
          <CardHeader>
            <CardTitle>Son Stok Hareketleri</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <THead>
                <TR>
                  <TH>Ürün</TH>
                  <TH>Tip</TH>
                  <TH>Miktar</TH>
                  <TH>Tarih</TH>
                </TR>
              </THead>
              <TBody>
                {(summary?.recentMovements ?? []).map((movement) => (
                  <TR key={movement.id}>
                    <TD className="font-medium">
                      {movement.product.brand} {movement.product.model}
                    </TD>
                    <TD>
                      <Badge
                        variant={
                          movement.type === 'IN' ? 'default' : 'destructive'
                        }
                      >
                        {movement.type === 'IN' ? 'Giriş' : 'Çıkış'}
                      </Badge>
                    </TD>
                    <TD>{movement.quantity}</TD>
                    <TD>{formatDate(movement.createdAt)}</TD>
                  </TR>
                ))}
                {(summary?.recentMovements.length ?? 0) === 0 ? (
                  <TR>
                    <TD colSpan={4}>
                      <div className="py-8 text-center text-sm text-muted-foreground">
                        Henüz stok hareketi bulunmuyor.
                      </div>
                    </TD>
                  </TR>
                ) : null}
              </TBody>
            </Table>
          </CardContent>
        </Card>

        <Card className={criticalCount > 0 ? 'border-red-200 shadow-red-100' : ''}>
          <CardHeader>
            <CardTitle>Kritik Stoktaki Ürünler</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {(summary?.criticalProducts ?? []).map((product) => (
                <div
                  key={product.id}
                  className="flex items-center justify-between rounded-lg border border-red-200 bg-red-50 px-3 py-3 shadow-sm"
                >
                  <div>
                    <p className="font-semibold text-red-950">
                      {product.brand} {product.model}
                    </p>
                    <p className="mt-1 text-xs text-red-700">
                      Min: {product.minStock} / Mevcut: {product.currentStock}
                    </p>
                  </div>
                  <div className="grid h-10 w-10 place-items-center rounded-md bg-red-100 text-red-700">
                    <TrendingDown className="h-5 w-5" />
                  </div>
                </div>
              ))}
              {summary?.criticalProducts.length === 0 ? (
                <p className="text-sm text-muted-foreground">Kritik stok yok.</p>
              ) : null}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function StatCard({
  title,
  value,
  icon,
  tone = 'default',
}: {
  title: string;
  value: string | number;
  icon: ReactNode;
  tone?: 'default' | 'danger';
}) {
  const toneClasses =
    tone === 'danger'
      ? {
          card: 'border-red-200 bg-red-50/90 shadow-red-100',
          icon: 'bg-red-100 text-red-700',
          value: 'text-red-800',
        }
      : {
          card: 'border-slate-200 bg-white',
          icon: 'bg-teal-50 text-teal-700',
          value: 'text-slate-950',
        };

  return (
    <Card className={toneClasses.card}>
      <CardContent className="flex min-h-28 items-center justify-between gap-4 p-5">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            {title}
          </p>
          <p className={`mt-3 text-3xl font-bold leading-none ${toneClasses.value}`}>
            {value}
          </p>
        </div>
        <div
          className={`grid h-12 w-12 shrink-0 place-items-center rounded-lg ${toneClasses.icon}`}
        >
          {icon}
        </div>
      </CardContent>
    </Card>
  );
}

function firstPositive(...values: Array<number | undefined>) {
  return values.find((value) => typeof value === 'number' && value > 0);
}
