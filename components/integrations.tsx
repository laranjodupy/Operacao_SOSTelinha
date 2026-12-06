"use client";
import { Activity, CreditCard, Database, MessageCircle, Plug, ShieldCheck, Sparkles } from 'lucide-react';
import type { Snapshot } from '@/lib/types';
import { Badge } from './shared';
import { time, date, type Notice } from './ui-types';

export function Integrations({data:d}:{data:Snapshot;notify:Notice}) {
  const items=[
    {name:'WhatsApp · Evolution API',icon:MessageCircle,tone:'green',description:'Recebia mensagens e enviava respostas e links de pedidos. A instância não está mais ativa.',demo:'Atendimentos e mensagens são simulados neste navegador. Nada chega a um número real.'},
    {name:'n8n',icon:Plug,tone:'violet',description:'Coordenava os fluxos de extração e as chamadas de IA. Os workflows não estão mais ativos.',demo:'Nenhum webhook é chamado nesta versão.'},
    {name:'Cloudflare Workers AI',icon:Sparkles,tone:'blue',description:'Processava textos, imagens e transcrições de áudio. A inferência está desativada.',demo:'A revisão de catálogo usa exemplos prontos. Sugestões no atendimento usam palavras-chave, sem IA.'},
    {name:'Supabase · dados e autenticação',icon:Database,tone:'blue',description:'Armazenava a operação e autenticava o administrador. Esta edição não se conecta ao Supabase.',demo:'O painel abre sem login. Os dados fictícios ficam neste navegador, sem sincronização entre aparelhos.'},
    {name:'Pagamentos',icon:CreditCard,tone:'green',description:'O checkout é uma demonstração; não há gateway financeiro ativo.',demo:'Simular Pix apenas atualiza o pedido fictício. Não existe cobrança nem movimentação de dinheiro.'},
  ];
  return <>
    <div className="page-heading"><div><span className="eyebrow">HISTÓRICO DO PROJETO</span><h1>Integrações desativadas</h1><p>O projeto está inativo. Esta versão preserva a experiência para demonstração e portfólio.</p></div><Badge tone="amber">Demo independente</Badge></div>
    <div className="integration-recommendation"><span><ShieldCheck size={23}/></span><div><h2>Explore sem contas, chaves ou serviços externos.</h2><p>Produtos, conversas, pedidos e checkout funcionam com dados fictícios. Não há envio de mensagens, inferência de IA ou acesso ao banco remoto.</p></div></div>
    <div className="integrations-grid">{items.map(x=><section className="integration-card" key={x.name}><span className={`integration-icon ${x.tone}`}><x.icon size={28}/></span><h2>{x.name}</h2><Badge tone="neutral">Desativada neste demo</Badge><p>{x.description}</p><div className="demo-notice">{x.demo}</div></section>)}</div>
    <section className="integration-limits"><ShieldCheck size={20}/><div><strong>O que você pode demonstrar</strong><p>Cadastre produtos manualmente, simule conversas, monte pedidos, reserve estoque e teste o checkout no mesmo navegador. Use o botão “Reiniciar demonstração” no topo para restaurar os exemplos.</p><p>A Tray não está conectada. Este é um projeto independente para o desafio de hackathon, sem operação comercial ativa.</p></div></section>
    <section className="panel audit-panel"><div className="panel-heading"><div><span className="eyebrow">APENAS NESTE NAVEGADOR</span><h2>Atividade da demonstração</h2></div><Badge>{d.audit.length} eventos</Badge></div>{d.audit.length?<div className="audit-list">{d.audit.map(a=><div key={a.id}><span><Activity size={14}/></span><div><strong>{a.detail}</strong><small>{a.action}</small></div><time>{date(a.createdAt)} · {time(a.createdAt)}</time></div>)}</div>:<p className="muted padded">As ações fictícias feitas neste navegador aparecerão aqui.</p>}</section>
  </>;
}
