import type { Conversation, Order, OrderStatus, Product, Settings, Snapshot } from '../types.ts';
import { fail, flag, integer, phone, record, text } from '../server/validation.ts';

export type DemoState = {
  version: 1;
  products: Product[];
  conversations: Conversation[];
  orders: Order[];
  settings: Settings;
  audit: Snapshot['audit'];
  replays: Record<string, { fingerprint: string; result: unknown }>;
};
const uid = () => crypto.randomUUID();
const now = () => new Date().toISOString();
function log(state: DemoState, action: string, detail: string) {
  state.audit.unshift({ id: uid(), action, detail, createdAt: now() });
  state.audit = state.audit.slice(0, 80);
}
export function initialDemo(): DemoState {
  const date = now();
  const samples = [
    ['Mochila Escolar Preta', 'MOC-001', 'Alças acolchoadas · compartimento para notebook', 8990, 4, 'Mochilas'],
    ['Caderno 10 Matérias', 'CAD-010', 'Capa dura · 160 folhas', 2490, 8, 'Cadernos'],
    ['Kit Canetas Gel', 'CAN-006', '6 cores · escrita macia', 1990, 12, 'Escrita'],
    ['Calculadora Científica', 'CAL-001', '240 funções · capa protetora', 4500, 10, 'Acessórios'],
    ['Estojo Duplo', 'EST-002', 'Dois compartimentos · azul marinho', 1690, 3, 'Acessórios'],
    ['Lápis de Cor 24 Cores', 'LAP-024', 'Caixa com 24 unidades', 3290, 6, 'Escrita'],
  ] as const;
  const products: Product[] = samples.map(([name, sku, description, price, stock, category]) => ({
    id: uid(), name, sku, description, price, stock, category, reserved: 0, available: stock, active: true, createdAt: date,
  }));
  const conversations: Conversation[] = [
    ['Mariana Costa', '5579999990001', 'Oi! Vocês têm mochila escolar preta e kit de canetas gel? Quero retirar hoje.'],
    ['João Pedro', '5579999990002', 'Boa tarde! Preciso de 2 cadernos de 10 matérias. Fazem entrega no Centro?'],
  ].map(([name, phone, message]) => ({
    id: uid(), name, phone, source: 'demo', status: 'open', unread: 1, updatedAt: date,
    messages: [{ id: uid(), direction: 'in', text: message, status: 'simulated', createdAt: date }],
  }));
  const orders: Order[] = ['paid', 'ready'].map((status, index) => ({
    id: uid(), token: uid(), number: `DEMO-${String(index + 1).padStart(4, '0')}`,
    customerName: ['Ana Souza', 'Lucas Almeida'][index], conversationId: null,
    status: status as OrderStatus, items: [{ productId: products[index].id, name: products[index].name, quantity: 1, unitPrice: products[index].price }],
    subtotal: products[index].price, total: products[index].price, deliveryFee: 0,
    delivery: 'pickup', address: '', createdAt: date, expiresAt: date, paidAt: date,
  }));
  return {
    version: 1, products, conversations, orders, replays: {}, audit: [],
    settings: { name: 'Papelaria Horizonte · Demo', segment: 'Papelaria e presentes', address: 'Rua Exemplo, 100 · Centro', phone: '5579999990000', pickupMinutes: 30, deliveryFee: 500, deliveryEnabled: true, welcome: 'Olá! Este é um atendimento fictício do Tray Balcão.' },
  };
}
function reconcile(state: DemoState) {
  for (const order of state.orders) if (order.status === 'pending' && Date.parse(order.expiresAt) <= Date.now()) {
    order.status = 'expired'; log(state, 'order.expired', `${order.number}: reserva de demonstração liberada`);
  }
  for (const product of state.products) {
    product.reserved = state.orders.filter(o => o.status === 'pending').reduce((sum, o) => sum + o.items.filter(i => i.productId === product.id).reduce((n, i) => n + i.quantity, 0), 0);
    product.available = product.stock - product.reserved;
  }
}
function snapshot(state: DemoState): Snapshot {
  reconcile(state);
  const day = (date: string) => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(new Date(date));
  const paid = state.orders.filter(o => o.paidAt && day(o.paidAt) === day(now()));
  return {
    products: state.products, conversations: state.conversations, orders: state.orders, settings: state.settings, audit: state.audit,
    integrations: { ai: 'local', whatsapp: 'demo', n8n: false, cloudflare: false, whatsappConfigured: false, demo: true, webhookPath: '' },
    metrics: { revenue: paid.reduce((sum, o) => sum + o.total, 0), paid: paid.length, pending: state.orders.filter(o => o.status === 'pending').length, lowStock: state.products.filter(p => p.active && p.available <= 3).length, conversion: state.orders.length ? Math.round(state.orders.filter(o => o.paidAt).length / state.orders.length * 100) : 0 },
  };
}
function find<T extends { id: string }>(rows: T[], id: string, label: string): T {
  return rows.find(r => r.id === id) || fail(404, `${label} não encontrado.`);
}
function productInput(input: unknown, id = uid()): Product {
  const b = record(input);
  return { id, name: text(b.name, 'Produto', 160), sku: text(b.sku, 'SKU', 50), description: text(b.description, 'Descrição', 1000, true), price: integer(b.price, 'Preço em centavos', 1, 100000000), stock: integer(b.stock, 'Estoque', 0, 1000000), category: text(b.category, 'Categoria', 70), active: b.active === undefined ? true : flag(b.active, 'Ativo'), reserved: 0, available: 0, createdAt: now() };
}
function replay(state: DemoState, operation: string, key: string | null, input: unknown, fn: () => unknown) {
  const k = operation + ':' + text(key, 'Chave da operação', 120), fingerprint = JSON.stringify(input);
  const previous = state.replays[k];
  if (previous) {
    if (previous.fingerprint !== fingerprint) fail(409, 'Esta chave já foi usada em uma operação diferente.');
    return structuredClone(previous.result);
  }
  const result = fn();
  state.replays[k] = { fingerprint, result: structuredClone(result) };
  const keys = Object.keys(state.replays);
  if (keys.length > 500) delete state.replays[keys[0]];
  return result;
}
const normalized = (value: string) => value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

/** Pure local demo contract. No SDK, network request or credentials are used. */
export function demoRequest(state: DemoState, path: string, options: RequestInit = {}): unknown {
  reconcile(state);
  const method = (options.method || 'GET').toUpperCase(), parts = path.split('/').map(decodeURIComponent);
  const b = options.body ? record(JSON.parse(String(options.body))) : {};
  const key = new Headers(options.headers).get('idempotency-key');
  if (path === 'dashboard' && method === 'GET') return snapshot(state);
  if (path === 'session') return { authenticated: true, demo: true };
  if (path === 'demo/reset' && method === 'POST') { Object.assign(state, initialDemo()); return { ok: true }; }
  if (path === 'demo/seed' && method === 'POST') return { seeded: false };
  if (path === 'products' && method === 'GET') return state.products;
  if (path === 'products/batch' && method === 'POST') return replay(state, 'batch', key, b, () => {
    if (!Array.isArray(b.products) || !b.products.length || b.products.length > 20) return fail(400, 'Selecione entre 1 e 20 produtos.');
    const rows = b.products.map(p => productInput(p));
    const skus = rows.map(p => p.sku);
    if (new Set(skus).size !== skus.length || state.products.some(p => skus.includes(p.sku))) fail(409, 'SKU já utilizado. Revise os produtos.');
    state.products.unshift(...rows); log(state, 'catalog.batch', `${rows.length} produtos fictícios cadastrados`);
    return { ids: rows.map(p => p.id), count: rows.length };
  });
  if (parts[0] === 'products' && (method === 'POST' || method === 'PATCH')) {
    const previous = method === 'PATCH' ? find(state.products, parts[1], 'Produto') : undefined;
    const p = productInput(b, previous?.id);
    if (state.products.some(row => row.sku === p.sku && row.id !== p.id)) fail(409, 'Esse SKU já está em uso.');
    if (p.stock < (previous?.reserved || 0)) fail(409, 'O estoque físico não pode ser menor que a quantidade reservada.');
    if (previous) Object.assign(previous, p, { createdAt: previous.createdAt }); else state.products.unshift(p);
    log(state, previous ? 'product.updated' : 'product.created', p.name); reconcile(state);
    return find(state.products, p.id, 'Produto');
  }
  if (path === 'settings' && method === 'PUT') {
    state.settings = { name: text(b.name, 'Loja', 100), segment: text(b.segment, 'Segmento', 80), address: text(b.address, 'Endereço', 300), phone: b.phone ? phone(b.phone) : '', pickupMinutes: integer(b.pickupMinutes, 'Retirada', 1, 1440), deliveryFee: integer(b.deliveryFee, 'Taxa', 0, 100000), deliveryEnabled: flag(b.deliveryEnabled, 'Entrega'), welcome: text(b.welcome, 'Saudação', 600) };
    log(state, 'store.updated', 'Loja de demonstração atualizada'); return state.settings;
  }
  if (path === 'demo/message' && method === 'POST') {
    const number = phone(b.phone), message = text(b.text, 'Mensagem', 4000), name = text(b.name, 'Cliente', 100);
    let c = state.conversations.find(c => c.phone === number);
    if (!c) { c = { id: uid(), name, phone: number, source: 'demo', status: 'open', unread: 0, updatedAt: now(), messages: [] }; state.conversations.unshift(c); }
    c.messages.push({ id: uid(), direction: 'in', text: message, status: 'simulated', createdAt: now() }); c.unread++; c.updatedAt = now(); c.status = 'open';
    log(state, 'message.simulated', `Mensagem fictícia de ${name}`); return { ok: true, conversationId: c.id };
  }
  if (parts[0] === 'conversations' && parts[2] === 'messages' && method === 'POST') return replay(state, 'message', key, { id: parts[1], ...b }, () => {
    const c = find(state.conversations, parts[1], 'Conversa');
    const message = { id: uid(), direction: 'out' as const, text: text(b.text, 'Mensagem', 4000), status: 'simulated', createdAt: now() };
    c.messages.push(message); c.updatedAt = now(); c.unread = 0; log(state, 'message.simulated', `Resposta simulada para ${c.name}`); return message;
  });
  if (parts[0] === 'conversations' && method === 'PATCH') {
    const c = find(state.conversations, parts[1], 'Conversa');
    if (!['open', 'closed'].includes(String(b.status))) fail(400, 'Status inválido.');
    c.status = String(b.status); c.unread = 0; return { ok: true };
  }
  if (path === 'orders' && method === 'POST') return replay(state, 'order', key, b, () => {
    if (!Array.isArray(b.items) || !b.items.length || b.items.length > 50) return fail(400, 'Adicione entre 1 e 50 itens.');
    const seen = new Set<string>();
    const items = b.items.map(value => {
      const i = record(value), p = find(state.products, text(i.productId, 'Produto', 100), 'Produto'), quantity = integer(i.quantity, 'Quantidade', 1, 1000000);
      if (seen.has(p.id)) fail(400, 'Produto repetido no pedido.'); seen.add(p.id);
      if (!p.active || quantity > p.available) fail(409, `Estoque insuficiente para ${p.name}.`);
      return { productId: p.id, name: p.name, unitPrice: p.price, quantity };
    });
    const conversationId = b.conversationId ? find(state.conversations, text(b.conversationId, 'Conversa', 100), 'Conversa').id : null;
    const subtotal = items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);
    const order: Order = { id: uid(), token: uid(), number: `DEMO-${String(state.orders.length + 1).padStart(4, '0')}`, customerName: text(b.customerName, 'Cliente', 100), conversationId, items, subtotal, total: subtotal, deliveryFee: 0, delivery: 'pickup', address: '', status: 'pending', createdAt: now(), expiresAt: new Date(Date.now() + 30 * 60000).toISOString(), paidAt: null };
    state.orders.unshift(order); log(state, 'order.created', `${order.number}: reserva fictícia de 30 minutos`); return order;
  });
  if (parts[0] === 'checkout') {
    const o = state.orders.find(o => o.token === parts[1]) || fail(404, 'Este pedido de demonstração não está neste navegador. Abra o link no mesmo navegador em que criou o pedido.');
    if (method === 'GET') return { order: o, store: state.settings, demo: true };
    if (parts[2] === 'pay' && method === 'POST') {
      if (o.paidAt) return { status: o.status, number: o.number, total: o.total };
      if (o.status !== 'pending') fail(409, 'Este pedido não está disponível para simulação de pagamento.');
      if (b.delivery !== 'pickup' && b.delivery !== 'local') fail(400, 'Escolha retirada ou entrega.');
      if (b.delivery === 'local' && !state.settings.deliveryEnabled) fail(409, 'Entrega local desativada.');
      const address = b.delivery === 'local' ? text(b.address, 'Endereço', 400) : '';
      for (const i of o.items) if (find(state.products, i.productId, 'Produto').stock < i.quantity) fail(409, 'Estoque insuficiente.');
      for (const i of o.items) find(state.products, i.productId, 'Produto').stock -= i.quantity;
      Object.assign(o, { delivery: b.delivery, address, deliveryFee: b.delivery === 'local' ? state.settings.deliveryFee : 0, paidAt: now(), status: 'paid' });
      o.total = o.subtotal + o.deliveryFee; log(state, 'payment.simulated', `${o.number}: pagamento fictício, sem cobrança`); return { status: o.status, number: o.number, total: o.total };
    }
  }
  if (parts[0] === 'orders' && method === 'PATCH') {
    const o = find(state.orders, parts[1], 'Pedido');
    const next: Partial<Record<OrderStatus, OrderStatus[]>> = { pending: ['cancelled'], paid: ['preparing'], preparing: [o.delivery === 'pickup' ? 'ready' : 'delivered'], ready: ['delivered'] };
    if (!next[o.status]?.includes(b.status as OrderStatus)) fail(409, 'Esta mudança de status não é permitida.');
    o.status = b.status as OrderStatus; log(state, 'order.updated', `${o.number}: ${o.status}`); return o;
  }
  if (path === 'ai' && b.task === 'suggest') {
    const input = normalized(text(b.text, 'Mensagem', 6000));
    const items = state.products.filter(p => p.active && p.available > 0 && normalized(p.name).split(/\W+/).some(word => word.length >= 4 && input.includes(word.replace(/s$/, '')))).slice(0, 5).map(p => {
      const word = normalized(p.name).split(/\W+/).find(word => word.length >= 4)!;
      const match = input.match(new RegExp('(\\d+)\\s+' + word.replace(/s$/, '')));
      return { productId: p.id, quantity: Math.min(p.available, match ? Number(match[1]) : 1) };
    });
    return { items, reply: '', provider: 'local', notice: 'Exemplo por palavras-chave, sem IA. Revise os itens; n8n e Workers AI estão desativados.' };
  }
  if (path === 'ai' || path === 'ai/test') fail(410, 'A IA foi desativada nesta demonstração. Use o cadastro manual ou carregue um exemplo fictício.');
  return fail(410, 'Esta integração não está ativa na versão de demonstração.');
}
