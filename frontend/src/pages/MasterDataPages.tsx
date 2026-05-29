import { useEffect, useState, type FormEvent } from 'react';
import { Pencil, Save, Trash2, X } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Alert, FieldError } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TBody, TD, TH, THead, TR } from '@/components/ui/table';
import { useAuth } from '@/context/AuthContext';
import { notifyDataChanged } from '@/lib/data-events';
import { apiDelete, apiGet, apiPatch, apiPost } from '@/lib/api';
import { isEmail, required } from '@/lib/validation';

type FieldConfig = {
  name: string;
  label: string;
  required?: boolean;
  type?: string;
};

type MasterItem = {
  id: string;
  [key: string]: unknown;
};

type Config = {
  title: string;
  description: string;
  endpoint: string;
  fields: FieldConfig[];
};

function emptyForm(fields: FieldConfig[]) {
  return fields.reduce<Record<string, string>>((acc, field) => {
    acc[field.name] = '';
    return acc;
  }, {});
}

function MasterDataPage({ config }: { config: Config }) {
  const { hasRole } = useAuth();
  const [items, setItems] = useState<MasterItem[]>([]);
  const [form, setForm] = useState<Record<string, string>>(() =>
    emptyForm(config.fields),
  );
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const canDelete = hasRole(['ADMIN']);

  async function loadItems() {
    const data = await apiGet<MasterItem[]>(`/${config.endpoint}`);
    setItems(data);
  }

  useEffect(() => {
    loadItems().catch((err) =>
      setError(err instanceof Error ? err.message : 'Kayıtlar yüklenemedi.'),
    );
  }, [config.endpoint]);

  function updateField(name: string, value: string) {
    setForm((current) => ({ ...current, [name]: value }));
    setFormErrors((current) => ({ ...current, [name]: '' }));
  }

  function resetForm() {
    setForm(emptyForm(config.fields));
    setFormErrors({});
    setEditingId(null);
  }

  function editItem(item: MasterItem) {
    const next = emptyForm(config.fields);
    config.fields.forEach((field) => {
      next[field.name] = String(item[field.name] ?? '');
    });
    setForm(next);
    setFormErrors({});
    setEditingId(item.id);
  }

  function validate() {
    const nextErrors: Record<string, string> = {};
    config.fields.forEach((field) => {
      const value = form[field.name] ?? '';
      if (field.required) {
        const message = required(value, field.label);
        if (message) {
          nextErrors[field.name] = message;
        }
      }
      if (field.type === 'email' && value.trim() && !isEmail(value)) {
        nextErrors[field.name] = 'Geçerli bir e-posta giriniz.';
      }
    });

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

    const payload = config.fields.reduce<Record<string, string>>((acc, field) => {
      const value = form[field.name]?.trim() ?? '';
      if (field.required || value) {
        acc[field.name] = value;
      }
      return acc;
    }, {});

    try {
      if (editingId) {
        await apiPatch<MasterItem>(`/${config.endpoint}/${editingId}`, payload);
      } else {
        await apiPost<MasterItem>(`/${config.endpoint}`, payload);
      }
      resetForm();
      notifyDataChanged(config.endpoint);
      await loadItems();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Kayıt kaydedilemedi.');
    } finally {
      setSubmitting(false);
    }
  }

  async function removeItem(item: MasterItem) {
    const approved = window.confirm(`${String(item.name ?? 'Kayıt')} silinsin mi?`);
    if (!approved) {
      return;
    }

    try {
      await apiDelete<MasterItem>(`/${config.endpoint}/${item.id}`);
      notifyDataChanged(config.endpoint);
      await loadItems();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Kayıt silinemedi.');
    }
  }

  return (
    <div>
      <PageHeader title={config.title} description={config.description} />

      {error ? (
        <Alert className="mb-4" variant="danger">
          {error}
        </Alert>
      ) : null}

      <Card className="mb-4">
        <CardContent className="p-5">
          <form className="grid gap-4 md:grid-cols-4" onSubmit={handleSubmit}>
            {config.fields.map((field) => (
              <div className="space-y-2" key={field.name}>
                <Label>{field.label}</Label>
                <Input
                  type={field.type ?? 'text'}
                  value={form[field.name] ?? ''}
                  onChange={(event) => updateField(field.name, event.target.value)}
                  aria-invalid={Boolean(formErrors[field.name])}
                />
                <FieldError>{formErrors[field.name]}</FieldError>
              </div>
            ))}
            <div className="flex items-end gap-2">
              <Button disabled={submitting}>
                <Save className="h-4 w-4" />
                {editingId ? 'Güncelle' : 'Kaydet'}
              </Button>
              {editingId ? (
                <Button type="button" variant="outline" size="icon" onClick={resetForm}>
                  <X className="h-4 w-4" />
                </Button>
              ) : null}
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0">
          <Table>
            <THead>
              <TR>
                {config.fields.map((field) => (
                  <TH key={field.name}>{field.label}</TH>
                ))}
                <TH className="text-right">İşlem</TH>
              </TR>
            </THead>
            <TBody>
              {items.map((item) => (
                <TR key={item.id}>
                  {config.fields.map((field) => (
                    <TD key={field.name}>{String(item[field.name] ?? '-')}</TD>
                  ))}
                  <TD>
                    <div className="flex justify-end gap-2">
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => editItem(item)}
                        aria-label="Düzenle"
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      {canDelete ? (
                        <Button
                          variant="destructive"
                          size="icon"
                          onClick={() => removeItem(item)}
                          aria-label="Sil"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      ) : null}
                    </div>
                  </TD>
                </TR>
              ))}
              {items.length === 0 ? (
                <TR>
                  <TD
                    colSpan={config.fields.length + 1}
                    className="py-8 text-center text-muted-foreground"
                  >
                    Kayıt bulunamadı.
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

export function CategoriesPage() {
  return (
    <MasterDataPage
      config={{
        title: 'Kategoriler',
        description: 'Ürün sınıfları',
        endpoint: 'categories',
        fields: [{ name: 'name', label: 'Kategori Adı', required: true }],
      }}
    />
  );
}

export function SuppliersPage() {
  return (
    <MasterDataPage
      config={{
        title: 'Tedarikçiler',
        description: 'Alım yapılan firmalar',
        endpoint: 'suppliers',
        fields: [
          { name: 'name', label: 'Ad', required: true },
          { name: 'phone', label: 'Telefon' },
          { name: 'email', label: 'E-posta', type: 'email' },
          { name: 'address', label: 'Adres' },
        ],
      }}
    />
  );
}

export function CustomersPage() {
  return (
    <MasterDataPage
      config={{
        title: 'Müşteriler',
        description: 'Sevkiyat yapılan kişi ve firmalar',
        endpoint: 'customers',
        fields: [
          { name: 'name', label: 'Ad', required: true },
          { name: 'phone', label: 'Telefon' },
          { name: 'email', label: 'E-posta', type: 'email' },
          { name: 'address', label: 'Adres' },
        ],
      }}
    />
  );
}

export function WarehouseLocationsPage() {
  return (
    <MasterDataPage
      config={{
        title: 'Depo Lokasyonları',
        description: 'Raf ve alan tanımları',
        endpoint: 'warehouse-locations',
        fields: [
          { name: 'name', label: 'Lokasyon Adı', required: true },
          { name: 'shelfCode', label: 'Raf Kodu' },
          { name: 'description', label: 'Açıklama' },
        ],
      }}
    />
  );
}
