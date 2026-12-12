import { NextResponse } from 'next/server'
import { appAuth } from '@/lib/app-auth'

export async function POST() {
  await appAuth.logout()
  return NextResponse.json({ ok: true })
}
