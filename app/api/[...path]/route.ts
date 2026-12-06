import { NextRequest, NextResponse } from 'next/server';
export const dynamic = 'force-dynamic';

async function handle(request: NextRequest, context: {params: Promise<{path:string[]}>}) {
  const route=(await context.params).path.join('/');
  const headers={'Cache-Control':'no-store'};
  if(request.method==='GET' && route==='health') return NextResponse.json({ok:true,service:'tray-balcao-demo',demo:true},{headers});
  return NextResponse.json({error:'O projeto está inativo. Este demo funciona apenas com dados fictícios no navegador; APIs, login e webhooks foram desativados.'},{status:410,headers});
}
export { handle as GET, handle as POST, handle as PUT, handle as PATCH, handle as DELETE };
