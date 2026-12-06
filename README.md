# Tray Balcão · Demo interativo (2.3)

Versão independente para portfólio. O projeto está inativo e as integrações externas foram desativadas.

## Rodar localmente

Instale Node.js 24 e execute na pasta do projeto:

```powershell
npm ci
npm run dev
```

Abra http://localhost:3000. O painel abre diretamente com produtos, conversas e pedidos fictícios. Não há login, necessidade de arquivo .env nem configuração de Supabase.

## O que funciona na demonstração

- Catálogo, cadastro e edição manual de produtos.
- Revisão e cadastro de dois rascunhos fictícios prontos; não há análise de IA.
- Atendimentos e respostas simulados, sem envio para números reais.
- Sugestões simples de itens por palavras-chave, explicitamente sem IA.
- Pedidos com reserva de estoque por 30 minutos, cancelamento e preparação.
- Checkout no mesmo navegador, com retirada/entrega e pagamento simulado.
- Indicadores, eventos e exportação CSV dos pedidos fictícios.
- Configurações da loja e botão no topo para reiniciar a demonstração.

As alterações são salvas no localStorage deste navegador/origem. Não existe sincronização entre pessoas, navegadores ou dispositivos. Abra o checkout na prévia do painel ou em outra aba do mesmo navegador. Se o armazenamento estiver bloqueado, os dados duram apenas enquanto a página estiver aberta. Reiniciar a demonstração restaura somente os exemplos desta edição; não acessa nem apaga bancos remotos. Use apenas dados fictícios.

## Integrações inativas

Supabase Auth e banco, Evolution/WhatsApp, n8n, Workers AI e cobranças reais não são utilizados. As variáveis antigas não reativam os serviços nesta edição. Entradas antigas de API, login e webhook respondem HTTP 410, sem tocar no banco ou em provedores. A interface não faz chamadas a essas rotas; executa o fluxo localmente.

As telas exibem avisos de demonstração e a aba Integrações descreve o estado de cada serviço. Captura de áudio e upload para IA estão desativados.

## Publicar na Vercel

Use o preset Next.js, Node.js 24.x e build `npm run build`. Não são necessárias variáveis de ambiente, migração SQL ou banco. Remova as variáveis de integrações antigas das configurações do projeto para evitar confusão. Depois faça novo deploy.

Esta edição é um demo aberto, com estado local, sem dados de produção nem autenticação. Para retomar uma operação comercial, restaure a arquitetura autenticada e valide as integrações; adicionar chaves ao ambiente não basta.

## Verificação

- `npm run typecheck`
- `npm test`: inclui regras do demo e testes históricos do domínio.
- `npm run build`
- `npm run test:http`: página e bloqueio das APIs antigas, após o build.
- `npm run doctor`: requisitos desta edição.

A stack Next.js, React, TypeScript e Tailwind foi preservada. O Next.js foi atualizado de 16.4.3 para 16.4.5 para incorporar a correção de segurança da série 16.4. Os adaptadores antigos em lib/server, migrações e workflows foram mantidos como referência, sem entrada nas rotas ativas. Os guias em docs/historico descrevem a versão anterior e não são instruções para ativar o demo.
