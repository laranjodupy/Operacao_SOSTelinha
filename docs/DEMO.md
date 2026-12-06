# Roteiro rápido do demo

1. Abra o painel: não haverá login. Confira o aviso de projeto inativo.
2. Em Produtos, crie um item manualmente ou abra o assistente e carregue os exemplos fictícios para revisão.
3. Em Atendimentos, selecione Mariana. Use a sugestão por palavras-chave ou adicione os itens manualmente.
4. Gere um pedido. A mensagem é registrada apenas como simulação e o estoque disponível fica reservado.
5. Abra “Ver compra do cliente” no próprio painel. Simule o pagamento, sem cobrança real.
6. Confira a baixa de estoque e avance o pedido em Pedidos.
7. Em Integrações, confira os avisos de serviços desativados.
8. Para repetir, use o botão de reiniciar no topo. Ele restaura os dados fictícios deste navegador.

Os links não representam compras reais nem podem ser compartilhados com outro dispositivo, pois não há banco remoto. O demo não importa nenhum histórico real da loja.

## Mudanças desta edição

- Login e logout retirados do fluxo, com rotas antigas desativadas.
- Operação local com dados fictícios, sem acesso ao Supabase ou às credenciais antigas.
- Avisos globais e por integração; nenhuma captura ou envio de arquivos para IA.
- Inferência substituída por exemplos explícitos e sugestões por palavras-chave.
- Next.js 16.4.5: correção oficial em https://nextjs.org/blog/november-2026-security-release.

## Verificação desta entrega

Build Next.js, checagem TypeScript, 39 testes (incluindo 6 do novo demo) e testes HTTP passaram. npm audit --omit=dev não apontou vulnerabilidades. Os testes do adaptador local confirmam persistência e operações sem fetch. A revisão visual em navegador não foi concluída neste ambiente: o navegador de prévia não alcançou o servidor local.
