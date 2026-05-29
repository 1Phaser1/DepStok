import { join } from 'path';

export function getUploadRoot() {
  return process.env.UPLOAD_ROOT || join(process.cwd(), 'uploads');
}
