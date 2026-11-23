'use server';

import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import ratelimit from '../../../lib/ratelimit';
import {
  generateExpiringKey,
  verifyAccessKey,
} from '../../../lib/catalog-auth';

export async function unlockCatalogAction(
  _prevState: { error?: string } | null,
  formData: FormData,
) {
  // 1. Chống Brute-Force dò mã bằng Upstash Ratelimit
  const headerStore = await headers();
  const forwardedFor = headerStore.get('x-forwarded-for');
  const ip = forwardedFor ? forwardedFor.split(',')[0].trim() : '127.0.0.1';

  const { success } = await ratelimit.limit(`unlock_catalog:${ip}`);
  if (!success) {
    return { error: 'Bạn đã thử quá nhiều lần. Vui lòng đợi ít phút!' };
  }

  // 2. Kiểm tra mã truy cập
  const code = String(formData.get('code') || '');
  const remainingSeconds = await verifyAccessKey(code);

  if (!remainingSeconds) {
    return { error: 'Mã truy cập không hợp lệ hoặc đã hết hạn!' };
  }

  // 3. Cấp cookie phiên truy cập
  const sessionToken = await generateExpiringKey(remainingSeconds / 3600);
  const cookieStore = await cookies();

  cookieStore.set('catalog_access', sessionToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: remainingSeconds,
  });

  redirect('/san-pham');
}
