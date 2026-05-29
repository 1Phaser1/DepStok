import { useCallback, useEffect, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AlertTriangle, FileText } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Alert } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ChartFrame } from '@/components/ui/chart-frame';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Table, TBody, TD, TH, THead, TR } from '@/components/ui/table';
import { apiGet } from '@/lib/api';
import { subscribeDataChanged } from '@/lib/data-events';
import { formatCurrency, formatDate } from '@/lib/utils';
import type { MovementsReport, StockReport } from '@/types';

export function ReportsPage() {
  const [stockReport, setStockReport] = useState<StockReport | null>(null);
  const [movementsReport, setMovementsReport] = useState<MovementsReport | null>(
    null,
  );
  const [type, setType] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [error, setError] = useState('');

  const loadStockReport = useCallback(async () => {
    try {
      const data = await apiGet<StockReport>('/reports/stock');
      setStockReport(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Stok raporu yüklenemedi.');
    }
  }, []);

  const loadMovementsReport = useCallback(async () => {
    try {
      const data = await apiGet<MovementsReport>('/reports/movements', {
        params: {
          type: type || undefined,
          startDate: startDate || undefined,
          endDate: endDate || undefined,
        },
      });
      setMovementsReport(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Hareket raporu yüklenemedi.',
      );
    }
  }, [endDate, startDate, type]);

  useEffect(() => {
    setError('');
    void loadStockReport();
  }, [loadStockReport]);

  useEffect(() => {
    setError('');
    void loadMovementsReport();
  }, [loadMovementsReport]);

  useEffect(
    () =>
      subscribeDataChanged(() => {
        void loadStockReport();
        void loadMovementsReport();
      }),
    [loadMovementsReport, loadStockReport],
  );

  const stockChart =
    stockReport?.products.slice(0, 8).map((product) => ({
      name: `${product.brand} ${product.model}`,
      value: product.currentStock,
    })) ?? [];

  const criticalCount = stockReport?.criticalProducts.length ?? 0;

  return (
    <div>
      <PageHeader title="Raporlar" description="Stok ve hareket özetleri" />

      {error ? (
        <Alert variant="danger" className="mb-4">
          {error}
        </Alert>
      ) : null}

      {criticalCount > 0 ? (
        <Alert variant="warning" className="mb-4">
          {criticalCount} ürün kritik stok seviyesinde. Rapor tablosunda kırmızı
          vurgu ile işaretlendi.
        </Alert>
      ) : null}

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardContent className="p-5">
            <p className="text-sm text-muted-foreground">Toplam Stok</p>
            <p className="mt-2 text-2xl font-bold">
              {stockReport?.totalStockQuantity ?? 0}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <p className="text-sm text-muted-foreground">Toplam Değer</p>
            <p className="mt-2 text-2xl font-bold">
              {formatCurrency(stockReport?.totalStockValue ?? 0)}
            </p>
          </CardContent>
        </Card>
        <Card className={criticalCount > 0 ? 'border-red-200 bg-red-50/70' : ''}>
          <CardContent className="p-5">
            <p className="text-sm text-muted-foreground">Kritik Ürün</p>
            <p
              className={
                criticalCount > 0
                  ? 'mt-2 text-2xl font-bold text-red-700'
                  : 'mt-2 text-2xl font-bold'
              }
            >
              {criticalCount}
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Ürün Stok Grafiği</CardTitle>
          </CardHeader>
          <CardContent className="h-80">
            {stockChart.length > 0 ? (
              <ChartFrame>
                {({ width, height }) => (
                  <BarChart width={width} height={height} data={stockChart}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="name" hide />
                    <YAxis tickLine={false} axisLine={false} />
                    <Tooltip />
                    <Bar dataKey="value" fill="#0f766e" radius={[6, 6, 0, 0]} />
                  </BarChart>
                )}
              </ChartFrame>
            ) : (
              <div className="flex h-full flex-col items-center justify-center gap-2 text-muted-foreground">
                <FileText className="h-8 w-8" />
                <span>Grafik için ürün verisi bulunamadı.</span>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Hareket Filtresi</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3 sm:grid-cols-3">
            <Select value={type} onChange={(event) => setType(event.target.value)}>
              <option value="">Tüm tipler</option>
              <option value="IN">Giriş</option>
              <option value="OUT">Çıkış</option>
            </Select>
            <Input
              type="date"
              value={startDate}
              onChange={(event) => setStartDate(event.target.value)}
            />
            <Input
              type="date"
              value={endDate}
              onChange={(event) => setEndDate(event.target.value)}
            />
            <div className="rounded-md border bg-muted p-3 sm:col-span-3">
              <div className="grid gap-3 sm:grid-cols-3">
                <Metric label="Giriş" value={movementsReport?.totalIn ?? 0} />
                <Metric label="Çıkış" value={movementsReport?.totalOut ?? 0} />
                <Metric
                  label="Hareket"
                  value={movementsReport?.movementCount ?? 0}
                />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="mt-4">
        <CardHeader>
          <CardTitle>Stok Raporu</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <THead>
              <TR>
                <TH>Ürün</TH>
                <TH>Stok</TH>
                <TH>Min</TH>
                <TH>Değer</TH>
              </TR>
            </THead>
            <TBody>
              {(stockReport?.products ?? []).map((product) => {
                const isCritical = product.currentStock <= product.minStock;

                return (
                  <TR
                    key={product.id}
                    className={isCritical ? 'border-l-4 border-l-red-500 bg-red-50/60' : ''}
                  >
                    <TD>
                      <div className="flex items-center gap-2">
                        {isCritical ? (
                          <AlertTriangle className="h-4 w-4 text-red-600" />
                        ) : null}
                        <span>
                          {product.brand} {product.model}
                        </span>
                      </div>
                    </TD>
                    <TD className={isCritical ? 'font-semibold text-red-700' : ''}>
                      {product.currentStock}
                    </TD>
                    <TD>{product.minStock}</TD>
                    <TD>{formatCurrency(product.stockValue)}</TD>
                  </TR>
                );
              })}
              {(stockReport?.products.length ?? 0) === 0 ? (
                <TR>
                  <TD colSpan={4}>
                    <div className="flex flex-col items-center gap-2 py-10 text-center text-muted-foreground">
                      <FileText className="h-8 w-8" />
                      <span>Stok raporu için ürün bulunamadı.</span>
                    </div>
                  </TD>
                </TR>
              ) : null}
            </TBody>
          </Table>
        </CardContent>
      </Card>

      <Card className="mt-4">
        <CardHeader>
          <CardTitle>Hareket Raporu</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <THead>
              <TR>
                <TH>Tarih</TH>
                <TH>Ürün</TH>
                <TH>Tip</TH>
                <TH>Miktar</TH>
              </TR>
            </THead>
            <TBody>
              {(movementsReport?.movements ?? []).map((movement) => (
                <TR key={movement.id}>
                  <TD>{formatDate(movement.createdAt)}</TD>
                  <TD>
                    {movement.product.brand} {movement.product.model}
                  </TD>
                  <TD>
                    <Badge
                      variant={movement.type === 'IN' ? 'default' : 'destructive'}
                    >
                      {movement.type === 'IN' ? 'Giriş' : 'Çıkış'}
                    </Badge>
                  </TD>
                  <TD className="font-medium">{movement.quantity}</TD>
                </TR>
              ))}
              {(movementsReport?.movements.length ?? 0) === 0 ? (
                <TR>
                  <TD colSpan={4}>
                    <div className="flex flex-col items-center gap-2 py-10 text-center text-muted-foreground">
                      <FileText className="h-8 w-8" />
                      <span>Seçilen filtrelere uygun hareket bulunamadı.</span>
                    </div>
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

function Metric({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="text-xl font-bold">{value}</p>
    </div>
  );
}
