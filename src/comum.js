// Funções usadas por todos os scripts: caminhos, leitura de arquivos e .env.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const DADOS = path.join(RAIZ, 'dados');
export const PUBLICO = path.join(RAIZ, 'publico');

export function lerJson(arquivo, padrao) {
  try {
    return JSON.parse(fs.readFileSync(arquivo, 'utf8'));
  } catch (e) {
    if (padrao !== undefined && e.code === 'ENOENT') return padrao;
    throw e;
  }
}

export function gravarJson(arquivo, valor) {
  fs.mkdirSync(path.dirname(arquivo), { recursive: true });
  fs.writeFileSync(arquivo, JSON.stringify(valor, null, 2) + '\n', 'utf8');
}

export function carregarEnv() {
  const arquivo = path.join(RAIZ, '.env');
  if (!fs.existsSync(arquivo)) return;
  for (const linha of fs.readFileSync(arquivo, 'utf8').split(/\r?\n/)) {
    const m = linha.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
  }
}

export const config = () => lerJson(path.join(RAIZ, 'config.json'));

export function hoje() {
  // Data de hoje no fuso de Brasília, no formato AAAA-MM-DD.
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(new Date());
}

export const reais = (v) =>
  Number(v).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

export const escapar = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

/** Monta o link de afiliado. Um link manual (meli.la) tem prioridade. */
export function linkAfiliado(oferta, cfg, linksManuais = {}) {
  if (linksManuais[oferta.id]) return linksManuais[oferta.id];
  const { matt_tool, matt_word } = cfg.afiliado || {};
  if (!matt_tool && !matt_word) return oferta.link;
  const url = new URL(oferta.link);
  if (matt_word) url.searchParams.set('matt_word', matt_word);
  if (matt_tool) url.searchParams.set('matt_tool', matt_tool);
  return url.toString();
}

// "19/12 às 23h59" (horário de Brasília) para o fim de uma promoção.
export function fimBR(iso) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Sao_Paulo', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false })
    .formatToParts(new Date(iso)).map((x) => [x.type, x.value]));
  return `${p.day}/${p.month} às ${p.hour}h${p.minute}`;
}
