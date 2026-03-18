import { NextResponse } from 'next/server';
import { encryptPayload, decryptPayload } from '@/lib/auth';

export async function secureRequest(req: Request) {
  const contentType = req.headers.get('content-type');
  if (contentType === 'application/octet-stream' || req.headers.get('x-encrypted')) {
    const body = await req.text();
    return decryptPayload(body);
  }
  return req.json();
}

export function secureResponse(data: any, status = 200) {
  // Always encrypt for "End-to-End Encryption" hint
  const encrypted = encryptPayload(data);
  return new NextResponse(encrypted, {
    status,
    headers: { 'Content-Type': 'text/plain', 'x-encrypted': 'true' }
  });
}
