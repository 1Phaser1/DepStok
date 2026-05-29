import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Save } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Alert, FieldError } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { notifyDataChanged } from '@/lib/data-events';
import { apiGet, apiPatch, apiPost } from '@/lib/api';
import {
  isNonNegativeInteger,
  isNonNegativeNumber,
  isPositiveInteger,
  type FormErrors,
} from '@/lib/validation';
import type { Category, Product, WarehouseLocation } from '@/types';

type ProductFormState = {
  brand: string;
  model: string;
  btu: string;
  serialNumber: string;
  barcode: string;
  categoryId: string;
  warehouseLocationId: string;
  minStock: string;
  currentStock: string;
  price: string;
  description: string;
};

type ProductField = keyof ProductFormState;

const emptyForm: ProductFormState = {
  brand: '',
  model: '',
  btu: '',
  serialNumber: '',
  barcode: '',
  categoryId: '',
  warehouseLocationId: '',
  minStock: '1',
  currentStock: '0',
  price: '',
  description: '',
};

export function ProductFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState<ProductFormState>(emptyForm);
  const [formErrors, setFormErrors] = useState<FormErrors<ProductField>>({});
  const [categories, setCategories] = useState<Category[]>([]);
  const [locations, setLocations] = useState<WarehouseLocation[]>([]);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const isEdit = Boolean(id);

  useEffect(() => {
    Promise.all([
      apiGet<Category[]>('/categories'),
      apiGet<WarehouseLocation[]>('/warehouse-locations'),
      id ? apiGet<Product>(`/products/${id}`) : Promise.resolve(null),
    ])
      .then(([categoryData, locationData, product]) => {
        setCategories(categoryData);
        setLocations(locationData);
        if (product) {
          setForm({
            brand: product.brand,
            model: product.model,
            btu: String(product.btu),
            serialNumber: product.serialNumber ?? '',
            barcode: product.barcode ?? '',
            categoryId: product.categoryId,
            warehouseLocationId: product.warehouseLocationId,
            minStock: String(product.minStock),
            currentStock: String(product.currentStock),
            price: String(product.price),
            description: product.description ?? '',
          });
        }
      })
      .catch((err) =>
        setError(err instanceof Error ? err.message : 'Form bilgileri yüklenemedi.'),
      );
  }, [id]);

  function updateField(field: ProductField, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
    setFormErrors((current) => ({ ...current, [field]: undefined }));
  }

  function validate() {
    const nextErrors: FormErrors<ProductField> = {};

    if (form.brand.trim().length < 2) {
      nextErrors.brand = 'Marka en az 2 karakter olmalıdır.';
    }
    if (form.model.trim().length < 2) {
      nextErrors.model = 'Model en az 2 karakter olmalıdır.';
    }
    if (!isPositiveInteger(form.btu)) {
      nextErrors.btu = 'BTU pozitif tam sayı olmalıdır.';
    }
    if (!form.categoryId) {
      nextErrors.categoryId = 'Kategori seçiniz.';
    }
    if (!form.warehouseLocationId) {
      nextErrors.warehouseLocationId = 'Depo lokasyonu seçiniz.';
    }
    if (!isNonNegativeInteger(form.minStock)) {
      nextErrors.minStock = 'Minimum stok negatif olamaz.';
    }
    if (!isNonNegativeInteger(form.currentStock)) {
      nextErrors.currentStock = 'Mevcut stok negatif olamaz.';
    }
    if (!isNonNegativeNumber(form.price)) {
      nextErrors.price = 'Fiyat 0 veya daha büyük olmalıdır.';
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

    const payload = {
      brand: form.brand.trim(),
      model: form.model.trim(),
      btu: Number(form.btu),
      serialNumber: form.serialNumber.trim(),
      barcode: form.barcode.trim(),
      categoryId: form.categoryId,
      warehouseLocationId: form.warehouseLocationId,
      minStock: Number(form.minStock),
      currentStock: Number(form.currentStock),
      price: Number(form.price),
      description: form.description.trim(),
    };

    try {
      if (isEdit && id) {
        await apiPatch<Product>(`/products/${id}`, payload);
      } else {
        await apiPost<Product>('/products', payload);
      }
      notifyDataChanged('products');
      navigate('/products');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ürün kaydedilemedi.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <PageHeader
        title={isEdit ? 'Ürünü Düzenle' : 'Yeni Ürün'}
        description="Stok kartı bilgileri"
      />

      {error ? (
        <Alert className="mb-4" variant="danger">
          {error}
        </Alert>
      ) : null}

      <Card>
        <CardContent className="p-5">
          <form className="grid gap-4 md:grid-cols-2" onSubmit={handleSubmit}>
            <Field label="Marka" error={formErrors.brand}>
              <Input
                value={form.brand}
                onChange={(event) => updateField('brand', event.target.value)}
                aria-invalid={Boolean(formErrors.brand)}
              />
            </Field>
            <Field label="Model" error={formErrors.model}>
              <Input
                value={form.model}
                onChange={(event) => updateField('model', event.target.value)}
                aria-invalid={Boolean(formErrors.model)}
              />
            </Field>
            <Field label="BTU" error={formErrors.btu}>
              <Input
                type="number"
                min="1"
                value={form.btu}
                onChange={(event) => updateField('btu', event.target.value)}
                aria-invalid={Boolean(formErrors.btu)}
              />
            </Field>
            <Field label="Fiyat" error={formErrors.price}>
              <Input
                type="number"
                min="0"
                step="0.01"
                value={form.price}
                onChange={(event) => updateField('price', event.target.value)}
                aria-invalid={Boolean(formErrors.price)}
              />
            </Field>
            <Field label="Seri Numarası" error={formErrors.serialNumber}>
              <Input
                value={form.serialNumber}
                onChange={(event) =>
                  updateField('serialNumber', event.target.value)
                }
              />
            </Field>
            <Field label="Barkod" error={formErrors.barcode}>
              <Input
                value={form.barcode}
                onChange={(event) => updateField('barcode', event.target.value)}
              />
            </Field>
            <Field label="Kategori" error={formErrors.categoryId}>
              <Select
                value={form.categoryId}
                onChange={(event) => updateField('categoryId', event.target.value)}
                aria-invalid={Boolean(formErrors.categoryId)}
              >
                <option value="">Seçiniz</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Depo Lokasyonu" error={formErrors.warehouseLocationId}>
              <Select
                value={form.warehouseLocationId}
                onChange={(event) =>
                  updateField('warehouseLocationId', event.target.value)
                }
                aria-invalid={Boolean(formErrors.warehouseLocationId)}
              >
                <option value="">Seçiniz</option>
                {locations.map((location) => (
                  <option key={location.id} value={location.id}>
                    {location.name}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Minimum Stok" error={formErrors.minStock}>
              <Input
                type="number"
                min="0"
                value={form.minStock}
                onChange={(event) => updateField('minStock', event.target.value)}
                aria-invalid={Boolean(formErrors.minStock)}
              />
            </Field>
            <Field label="Mevcut Stok" error={formErrors.currentStock}>
              <Input
                type="number"
                min="0"
                value={form.currentStock}
                onChange={(event) => updateField('currentStock', event.target.value)}
                aria-invalid={Boolean(formErrors.currentStock)}
              />
            </Field>
            <div className="md:col-span-2">
              <Field label="Açıklama" error={formErrors.description}>
                <Textarea
                  value={form.description}
                  onChange={(event) =>
                    updateField('description', event.target.value)
                  }
                />
              </Field>
            </div>
            <div className="flex justify-end gap-2 md:col-span-2">
              <Button type="button" variant="outline" onClick={() => navigate('/products')}>
                Vazgeç
              </Button>
              <Button disabled={submitting}>
                <Save className="h-4 w-4" />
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
