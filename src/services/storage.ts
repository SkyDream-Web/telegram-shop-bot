import { getSupabase } from './supabase.js';

const BUCKET = 'products';

export const storageService = {
  async uploadImage(
    categorySlug: string,
    filename: string,
    buffer: Buffer,
    contentType = 'image/jpeg',
  ): Promise<string> {
    const path = `${categorySlug}/${filename}`;
    const { error } = await getSupabase()
      .storage
      .from(BUCKET)
      .upload(path, buffer, { contentType, upsert: true });
    if (error) throw error;

    const { data } = getSupabase().storage.from(BUCKET).getPublicUrl(path);
    return data.publicUrl;
  },

  async deleteImage(categorySlug: string, filename: string): Promise<void> {
    const path = `${categorySlug}/${filename}`;
    await getSupabase().storage.from(BUCKET).remove([path]);
  },

  getPublicUrl(categorySlug: string, filename: string): string {
    const path = `${categorySlug}/${filename}`;
    const { data } = getSupabase().storage.from(BUCKET).getPublicUrl(path);
    return data.publicUrl;
  },

  async listImages(categorySlug: string): Promise<string[]> {
    const { data, error } = await getSupabase()
      .storage
      .from(BUCKET)
      .list(categorySlug);
    if (error) throw error;
    return (data ?? []).map((f) => f.name);
  },
};
