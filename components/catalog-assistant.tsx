"use client";
import { ArrowRight, ImagePlus, Mic, Music2, Sparkles } from 'lucide-react';
import type { CatalogDraft, Snapshot } from '@/lib/types';
import { Modal } from './shared';
import type { Notice } from './ui-types';

export function ProductAssistant({onClose,onDrafts,notify}:{data:Snapshot;onClose:()=>void;onDrafts:(products:CatalogDraft[],transcription?:string)=>void;notify:Notice}) {
  return (
    <Modal title="Assistente de catálogo · demonstração" onClose={onClose}>
      <div className="form-stack">
        <div className="assistant-intro"><Sparkles size={25}/><p>No projeto original, a IA organizava descrições, listas, imagens e áudios em produtos para revisão.</p></div>
        <div className="demo-notice" role="note"><strong>Integração de IA desativada.</strong> O projeto não mantém mais os serviços n8n e Workers AI ativos. Nenhum texto, arquivo ou áudio será enviado.</div>
        <div className="assistant-inputs with-audio">
          <button type="button" className="upload-area" disabled><ImagePlus size={24}/><strong>Imagem indisponível</strong><small>IA desativada</small></button>
          <button type="button" className="upload-area" disabled><Music2 size={24}/><strong>Áudio indisponível</strong><small>Transcrição desativada</small></button>
          <button type="button" className="voice-input" disabled><Mic size={24}/><strong>Microfone desativado</strong><small>Demo sem captura de voz</small></button>
        </div>
        <p>Você pode experimentar a revisão e o cadastro usando dois rascunhos fictícios prontos. Eles não são resultado de uma análise de IA.</p>
        <button className="btn primary full" onClick={()=>{
          onDrafts([
            {name:'Bloco de Notas A5',description:'Exemplo de produto para explorar o cadastro.',price:1290,stock:8,category:'Papelaria',warnings:['Rascunho fictício pronto. Não foi extraído por IA.']},
            {name:'Marca-texto Pastel',description:'Exemplo de produto para explorar o cadastro.',price:590,stock:12,category:'Escrita',warnings:['Rascunho fictício pronto. Revise o SKU antes de cadastrar.']},
          ]);
          notify('Exemplos fictícios carregados, sem uso de IA.');
        }}><Sparkles size={17}/>Carregar exemplos para revisão<ArrowRight size={17}/></button>
        <p className="microcopy">O cadastro manual continua disponível em “Novo produto”. Nada é cadastrado antes da sua confirmação.</p>
      </div>
    </Modal>
  );
}
