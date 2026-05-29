import { useEffect, useState, type FormEvent } from 'react';
import { Pencil, Save, Trash2, X } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Alert, FieldError } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { Table, TBody, TD, TH, THead, TR } from '@/components/ui/table';
import { apiDelete, apiGet, apiPatch, apiPost } from '@/lib/api';
import { isEmail, type FormErrors } from '@/lib/validation';
import { roleLabel } from '@/lib/utils';
import type { User, UserRole } from '@/types';

type UserForm = {
  name: string;
  email: string;
  password: string;
  role: UserRole;
};

type UserField = keyof UserForm;

const emptyUserForm: UserForm = {
  name: '',
  email: '',
  password: '',
  role: 'WAREHOUSE_STAFF',
};

export function UsersAdminPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [form, setForm] = useState<UserForm>(emptyUserForm);
  const [formErrors, setFormErrors] = useState<FormErrors<UserField>>({});
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function loadUsers() {
    const data = await apiGet<User[]>('/users');
    setUsers(data);
  }

  useEffect(() => {
    loadUsers().catch((err) =>
      setError(err instanceof Error ? err.message : 'Kullanıcılar yüklenemedi.'),
    );
  }, []);

  function updateField<K extends UserField>(field: K, value: UserForm[K]) {
    setForm((current) => ({ ...current, [field]: value }));
    setFormErrors((current) => ({ ...current, [field]: undefined }));
  }

  function editUser(user: User) {
    setEditingId(user.id);
    setForm({
      name: user.name,
      email: user.email,
      password: '',
      role: user.role,
    });
    setFormErrors({});
  }

  function resetForm() {
    setEditingId(null);
    setForm(emptyUserForm);
    setFormErrors({});
  }

  function validate() {
    const nextErrors: FormErrors<UserField> = {};

    if (form.name.trim().length < 2) {
      nextErrors.name = 'Ad soyad en az 2 karakter olmalıdır.';
    }
    if (!isEmail(form.email)) {
      nextErrors.email = 'Geçerli bir e-posta giriniz.';
    }
    if (!editingId && form.password.length < 6) {
      nextErrors.password = 'Şifre en az 6 karakter olmalıdır.';
    }
    if (editingId && form.password && form.password.length < 6) {
      nextErrors.password = 'Şifre en az 6 karakter olmalıdır.';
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

    const payload: Partial<UserForm> = {
      name: form.name.trim(),
      email: form.email.trim(),
      role: form.role,
      password: form.password,
    };
    if (!payload.password) {
      delete payload.password;
    }

    try {
      if (editingId) {
        await apiPatch<User>(`/users/${editingId}`, payload);
      } else {
        await apiPost<User>('/users', payload);
      }
      resetForm();
      await loadUsers();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Kullanıcı kaydedilemedi.');
    } finally {
      setSubmitting(false);
    }
  }

  async function removeUser(user: User) {
    const approved = window.confirm(`${user.name} kullanıcısı silinsin mi?`);
    if (!approved) {
      return;
    }

    try {
      await apiDelete<User>(`/users/${user.id}`);
      await loadUsers();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Kullanıcı silinemedi.');
    }
  }

  return (
    <div>
      <PageHeader title="Kullanıcılar" description="Rol ve erişim yönetimi" />

      {error ? (
        <Alert className="mb-4" variant="danger">
          {error}
        </Alert>
      ) : null}

      <Card className="mb-4">
        <CardContent className="p-5">
          <form className="grid gap-4 md:grid-cols-5" onSubmit={handleSubmit}>
            <div className="space-y-2">
              <Label>Ad Soyad</Label>
              <Input
                value={form.name}
                onChange={(event) => updateField('name', event.target.value)}
                aria-invalid={Boolean(formErrors.name)}
              />
              <FieldError>{formErrors.name}</FieldError>
            </div>
            <div className="space-y-2">
              <Label>E-posta</Label>
              <Input
                type="email"
                value={form.email}
                onChange={(event) => updateField('email', event.target.value)}
                aria-invalid={Boolean(formErrors.email)}
              />
              <FieldError>{formErrors.email}</FieldError>
            </div>
            <div className="space-y-2">
              <Label>Şifre</Label>
              <Input
                type="password"
                value={form.password}
                onChange={(event) => updateField('password', event.target.value)}
                aria-invalid={Boolean(formErrors.password)}
              />
              <FieldError>{formErrors.password}</FieldError>
            </div>
            <div className="space-y-2">
              <Label>Rol</Label>
              <Select
                value={form.role}
                onChange={(event) =>
                  updateField('role', event.target.value as UserRole)
                }
              >
                <option value="ADMIN">Yönetici</option>
                <option value="WAREHOUSE_STAFF">Depo Personeli</option>
                <option value="MANAGER">Müdür</option>
              </Select>
            </div>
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
                <TH>Ad Soyad</TH>
                <TH>E-posta</TH>
                <TH>Rol</TH>
                <TH className="text-right">İşlem</TH>
              </TR>
            </THead>
            <TBody>
              {users.map((user) => (
                <TR key={user.id}>
                  <TD className="font-medium">{user.name}</TD>
                  <TD>{user.email}</TD>
                  <TD>
                    <Badge variant="outline">{roleLabel(user.role)}</Badge>
                  </TD>
                  <TD>
                    <div className="flex justify-end gap-2">
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => editUser(user)}
                        aria-label="Kullanıcı düzenle"
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="destructive"
                        size="icon"
                        onClick={() => removeUser(user)}
                        aria-label="Kullanıcı sil"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TD>
                </TR>
              ))}
              {users.length === 0 ? (
                <TR>
                  <TD colSpan={4}>
                    <div className="py-8 text-center text-sm text-muted-foreground">
                      Henüz kullanıcı kaydı bulunmuyor.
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
