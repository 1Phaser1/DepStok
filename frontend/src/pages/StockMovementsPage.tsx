import { useCallback, useEffect, useState } from 'react';
import { ExternalLink, FileText } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Alert } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Table, TBody, TD, TH, THead, TR } from '@/components/ui/table';
import { API_BASE_URL, apiGet } from '@/lib/api';
import { subscribeDataChanged } from '@/lib/data-events';
import { formatDate } from '@/lib/utils';
import type { Product, StockMovement } from '@/types';

export function StockMovementsPage() {
  const [movements, setMovements] = useState<StockMovement[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [type, setType] = useState('');
  const [productId, setProductId] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [error, setError] = useState('');

  const loadMovements = useCallback(async () => {
    try {
      setError('');
      const data = await apiGet<StockMovement[]>('/stock-movements', {
        params: {
          type: type || undefined,
          productId: productId || undefined,
          startDate: startDate || undefined,
          endDate: endDate || undefined,
        },
      });
      setMovements(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Hareketler yüklenemedi.');
    }
  }, [endDate, productId, startDate, type]);

  useEffect(() => {
    apiGet<Product[]>('/products')
      .then(setProducts)
      .catch(() => setProducts([]));
  }, []);

  useEffect(() => {
    void loadMovements();
  }, [loadMovements]);

  useEffect(() => subscribeDataChanged(() => void loadMovements()), [loadMovements]);

  return (
    <div>
      <PageHeader
        title="Stok Hareketleri"
        description={`${movements.length} hareket listeleniyor`}
      />

      {error ? (
        <Alert variant="danger" className="mb-4">
          {error}
        </Alert>
      ) : null}

      <Card className="mb-4">
        <CardContent className="grid gap-3 p-4 md:grid-cols-4">
          <Select value={type} onChange={(event) => setType(event.target.value)}>
            <option value="">Tüm tipler</option>
            <option value="IN">Giriş</option>
            <option value="OUT">Çıkış</option>
          </Select>
          <Select
            value={productId}
            onChange={(event) => setProductId(event.target.value)}
          >
            <option value="">Tüm ürünler</option>
            {products.map((product) => (
              <option key={product.id} value={product.id}>
                {product.brand} {product.model}
              </option>
            ))}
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
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0">
          <Table>
            <THead>
              <TR>
                <TH>Tarih</TH>
                <TH>Ürün</TH>
                <TH>Tip</TH>
                <TH>Miktar</TH>
                <TH>Bağlantı</TH>
                <TH>İrsaliye</TH>
              </TR>
            </THead>
            <TBody>
              {movements.map((movement) => (
                <TR key={movement.id}>
                  <TD>{formatDate(movement.createdAt)}</TD>
                  <TD>
                    <div className="font-medium">
                      {movement.product.brand} {movement.product.model}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {movement.product.btu} BTU
                    </div>
                  </TD>
                  <TD>
                    <Badge
                      variant={movement.type === 'IN' ? 'default' : 'destructive'}
                    >
                      {movement.type === 'IN' ? 'Giriş' : 'Çıkış'}
                    </Badge>
                  </TD>
                  <TD className="font-medium">{movement.quantity}</TD>
                  <TD>
                    {movement.type === 'IN'
                      ? movement.supplier?.name ?? '-'
                      : movement.customer?.name ?? '-'}
                  </TD>
                  <TD>
                    {movement.deliveryNote ? (
                      <Button variant="outline" size="sm" asChild>
                        <a
                          href={`${API_BASE_URL}${movement.deliveryNote.fileUrl}`}
                          target="_blank"
                          rel="noreferrer"
                        >
                          <ExternalLink className="h-4 w-4" />
                          Aç
                        </a>
                      </Button>
                    ) : (
                      <span className="text-muted-foreground">-</span>
                    )}
                  </TD>
                </TR>
              ))}
              {movements.length === 0 ? (
                <TR>
                  <TD colSpan={6}>
                    <div className="flex flex-col items-center gap-2 py-10 text-center text-muted-foreground">
                      <FileText className="h-8 w-8" />
                      <span>Seçilen filtrelere uygun stok hareketi bulunamadı.</span>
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
