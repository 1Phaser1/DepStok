import {
  useEffect,
  useMemo,
  useState,
  type FormEvent,
  type ReactNode,
} from 'react';
import { useNavigate } from 'react-router-dom';
import { Upload } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Alert, FieldError } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { notifyDataChanged } from '@/lib/data-events';
import { apiGet, apiPost } from '@/lib/api';
import { isPositiveInteger, type FormErrors } from '@/lib/validation';
import type { Customer, Product, StockMovement, Supplier } from '@/types';

type FormState = {
  productId: string;
  quantity: string;
  relatedId: string;
  vehiclePlate: string;
  note: string;
};

type MovementField = keyof FormState | 'deliveryNote';

const allowedFileTypes = ['application/pdf', 'image/jpeg', 'image/png'];
const maxFileSize = 5 * 1024 * 1024;

function StockMovementForm({ type }: { type: 'IN' | 'OUT' }) {
  const navigate = useNavigate();
  const [products, setProducts] = useState<Product[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [file, setFile] = useState<File | null>(null);
  const [form, setForm] = useState<FormState>({
    productId: '',
    quantity: '1',
    relatedId: '',
    vehiclePlate: '',
    note: '',
  });
  const [formErrors, setFormErrors] = useState<FormErrors<MovementField>>({});
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const isIn = type === 'IN';
  const selectedProduct = useMemo(
    () => products.find((product) => product.id === form.productId),
    [form.productId, products],
  );
  const quantity = Number(form.quantity);
  const remainingStock =
    !isIn && selectedProduct ? selectedProduct.currentStock - quantity : null;
  const stockExceeded =
    !isIn && selectedProduct && isPositiveInteger(form.quantity)
      ? quantity > selectedProduct.currentStock
      : false;
  const willBeCritical =
    !isIn &&
    selectedProduct &&
    isPositiveInteger(form.quantity) &&
    !stockExceeded &&
    remainingStock !== null &&
    remainingStock <= selectedProduct.minStock;

  useEffect(() => {
    Promise.all([
      apiGet<Product[]>('/products'),
      isIn ? apiGet<Supplier[]>('/suppliers') : Promise.resolve([]),
      isIn ? Promise.resolve([]) : apiGet<Customer[]>('/customers'),
    ])
      .then(([productData, supplierData, customerData]) => {
        setProducts(productData);
        setSuppliers(supplierData);
        setCustomers(customerData);
      })
      .catch((err) =>
        setError(err instanceof Error ? err.message : 'Form verileri yüklenemedi.'),
      );
  }, [isIn]);

  function updateField(field: keyof FormState, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
    setFormErrors((current) => ({ ...current, [field]: undefined }));
  }

  function handleFileChange(selectedFile: File | null) {
    setFile(selectedFile);
    setFormErrors((current) => ({ ...current, deliveryNote: undefined }));

    if (!selectedFile) {
      return;
    }

    if (!allowedFileTypes.includes(selectedFile.type)) {
      setFile(null);
      setFormErrors((current) => ({
        ...current,
        deliveryNote: 'Sadece JPG, PNG veya PDF yüklenebilir.',
      }));
      return;
    }

    if (selectedFile.size > maxFileSize) {
      setFile(null);
      setFormErrors((current) => ({
        ...current,
        deliveryNote: 'Dosya boyutu en fazla 5 MB olabilir.',
      }));
    }
  }

  function validate() {
    const nextErrors: FormErrors<MovementField> = {};

    if (!form.productId) {
      nextErrors.productId = 'Ürün seçiniz.';
    }
    if (!isPositiveInteger(form.quantity)) {
      nextErrors.quantity = 'Miktar pozitif tam sayı olmalıdır.';
    }
    if (stockExceeded) {
      nextErrors.quantity = `Mevcut stok ${selectedProduct?.currentStock ?? 0} adet.`;
    }

    setFormErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!validate()) {
      return;
    }

    setError('');
    setSubmitting(true);
    const data = new FormData();
    data.append('productId', form.productId);
    data.append('quantity', String(Number(form.quantity)));
    if (form.relatedId) {
      data.append(isIn ? 'supplierId' : 'customerId', form.relatedId);
    }
    if (form.vehiclePlate.trim()) {
      data.append('vehiclePlate', form.vehiclePlate.trim());
    }
    if (form.note.trim()) {
      data.append('note', form.note.trim());
    }
    if (file) {
      data.append('deliveryNote', file);
    }

    try {
      await apiPost<StockMovement>(
        isIn ? '/stock-movements/in' : '/stock-movements/out',
        data,
      );
      notifyDataChanged('stock');
      navigate('/stock-movements');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Stok hareketi kaydedilemedi.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <PageHeader
        title={isIn ? 'Stok Girişi' : 'Stok Çıkışı'}
        description={isIn ? 'Depoya giren ürün kaydı' : 'Depodan çıkan ürün kaydı'}
      />

      {error ? (
        <Alert className="mb-4" variant="danger">
          {error}
        </Alert>
      ) : null}

      {willBeCritical ? (
        <Alert className="mb-4" variant="warning">
          <div className="font-semibold">Bu işlem ürünü kritik stok seviyesine indirir.</div>
          <div className="mt-1 text-xs text-amber-800">
            Kalan stok: {remainingStock} / Minimum stok: {selectedProduct?.minStock}
          </div>
        </Alert>
      ) : null}

      <Card>
        <CardContent className="p-5">
          <form className="grid gap-4 md:grid-cols-2" onSubmit={handleSubmit}>
            <Field label="Ürün" error={formErrors.productId}>
              <Select
                value={form.productId}
                onChange={(event) => updateField('productId', event.target.value)}
                aria-invalid={Boolean(formErrors.productId)}
              >
                <option value="">Seçiniz</option>
                {products.map((product) => (
                  <option key={product.id} value={product.id}>
                    {product.brand} {product.model} / {product.currentStock} adet
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Miktar" error={formErrors.quantity}>
              <Input
                type="number"
                min="1"
                value={form.quantity}
                onChange={(event) => updateField('quantity', event.target.value)}
                aria-invalid={Boolean(formErrors.quantity)}
              />
              {selectedProduct ? (
                <div className="flex flex-wrap gap-2 text-xs">
                  <Badge variant={stockExceeded ? 'destructive' : 'outline'}>
                    Mevcut {selectedProduct.currentStock}
                  </Badge>
                  <Badge variant={willBeCritical ? 'warning' : 'outline'}>
                    Min {selectedProduct.minStock}
                  </Badge>
                </div>
              ) : null}
            </Field>
            <Field label={isIn ? 'Tedarikçi' : 'Müşteri'} error={formErrors.relatedId}>
              <Select
                value={form.relatedId}
                onChange={(event) => updateField('relatedId', event.target.value)}
              >
                <option value="">Seçiniz</option>
                {(isIn ? suppliers : customers).map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Araç Plakası" error={formErrors.vehiclePlate}>
              <Input
                value={form.vehiclePlate}
                onChange={(event) => updateField('vehiclePlate', event.target.value)}
                placeholder="34 ABC 123"
              />
            </Field>
            <Field label="İrsaliye" error={formErrors.deliveryNote}>
              <Input
                type="file"
                accept=".jpg,.jpeg,.png,.pdf"
                onChange={(event) => handleFileChange(event.target.files?.[0] ?? null)}
                aria-invalid={Boolean(formErrors.deliveryNote)}
              />
              {file ? (
                <p className="text-xs text-muted-foreground">{file.name}</p>
              ) : null}
            </Field>
            <div className="md:col-span-2">
              <Field label="Not" error={formErrors.note}>
                <Textarea
                  value={form.note}
                  onChange={(event) => updateField('note', event.target.value)}
                />
              </Field>
            </div>
            <div className="flex justify-end gap-2 md:col-span-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate('/stock-movements')}
              >
                Vazgeç
              </Button>
              <Button disabled={submitting || stockExceeded}>
                <Upload className="h-4 w-4" />
                {submitting ? 'Kaydediliyor...' : 'Kaydet'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

function Field({
  label,
  children,
  error,
}: {
  label: string;
  children: ReactNode;
  error?: string;
}) {
  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      {children}
      <FieldError>{error}</FieldError>
    </div>
  );
}

export function StockInPage() {
  return <StockMovementForm type="IN" />;
}

export function StockOutPage() {
  return <StockMovementForm type="OUT" />;
}
