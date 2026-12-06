import { Info } from 'lucide-react';

export function DemoNotice() {
  return (
    <aside className="public-demo-notice" aria-label="Sobre esta demonstração">
      <Info size={21} aria-hidden="true" />
      <div>
        <strong>Demo interativo · projeto inativo</strong>
        <p>Explore com dados fictícios, sem login. IA, WhatsApp e Supabase estão desativados. Nenhuma mensagem é enviada e nenhum pagamento é cobrado.</p>
        <small>Suas alterações ficam neste navegador. Os links de pedido funcionam aqui, sem sincronização com outros dispositivos.</small>
      </div>
    </aside>
  );
}
