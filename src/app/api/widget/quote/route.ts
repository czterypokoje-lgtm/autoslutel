import { NextResponse } from 'next/server';
import { widgetQuote } from '@/lib/widgetQuote';

/** GET /api/widget/quote?service=&keyType=&make=&year=  Public prices and limits only; nothing is stored. */
export async function GET(request: Request) {
  const p = new URL(request.url).searchParams;
  const get = (k: string) => p.get(k)?.slice(0, 80) ?? null;
  return NextResponse.json(widgetQuote({ service: get('service'), keyType: get('keyType'), make: get('make'), year: get('year') }));
}
