console.log('Tray Balcão · demo independente');
console.log(`${Number(process.versions.node.split('.')[0])>=24?'OK':'PENDENTE'} · Node.js 24 ou superior`);
console.log('OK · Sem login e sem variáveis de ambiente obrigatórias');
console.log('OK · Supabase, IA, n8n, WhatsApp e pagamentos reais desativados');
console.log('Use npm run dev. Os dados fictícios são salvos no navegador.');
if(Number(process.versions.node.split('.')[0])<24) process.exitCode=1;
