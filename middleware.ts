import { NextRequest, NextResponse } from 'next/server';

export async function middleware(request: NextRequest) {
  // Para rotas do dashboard, a verificação de autenticação
  // será feita no lado do cliente para evitar problemas com middleware
  // O Next.js middleware tem limitações com chamadas assíncronas pesadas
  
  // Simplesmente permite todas as requisições passarem
  // A proteção real acontece nos componentes usando useEffect
  return NextResponse.next();
}

export const config = {
  matcher: ['/dashboard/:path*'],
};
