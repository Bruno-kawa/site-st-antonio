// Baixa as abas da planilha Google e grava em dados/*.csv.
// Uso: PLANILHA_ID=xxxx node scripts/baixar-planilha.mjs
// A planilha precisa estar compartilhada como "Qualquer pessoa com o link: leitor".
// Se algo vier errado (aba vazia, cabeçalho faltando), NÃO sobrescreve os dados atuais.
import { writeFile, readFile } from 'node:fs/promises';

const ID = process.env.PLANILHA_ID || '18IDHtgAUwM5OHHDo0rH-0nDGxQk2ayb0cP8KJDTz8uY';
const ABAS = {
  produtos: ['id', 'nome', 'descricao', 'categoria', 'unidade', 'preco', 'preco_antigo', 'disponivel', 'destaque', 'foto'],
  config: ['chave', 'valor'],
  bairros: ['bairro', 'taxa'],
};

const url = aba => `https://docs.google.com/spreadsheets/d/${ID}/gviz/tq?tqx=out:csv&sheet=${encodeURIComponent(aba)}`;
let mudou = false;
for (const [aba, obrig] of Object.entries(ABAS)) {
  const r = await fetch(url(aba));
  if (!r.ok) throw new Error(`Aba "${aba}": HTTP ${r.status}. A planilha está compartilhada por link?`);
  const txt = (await r.text()).replace(/\r\n/g, '\n').trim() + '\n';
  const cab = txt.split('\n')[0].toLowerCase().replace(/"/g, '').split(',').map(s => s.trim());
  const falta = obrig.filter(c => !cab.includes(c));
  if (falta.length) throw new Error(`Aba "${aba}": faltam as colunas ${falta.join(', ')}. Nada foi alterado.`);
  if (txt.split('\n').filter(l => l.replace(/[",\s]/g, '')).length < 2) throw new Error(`Aba "${aba}" está vazia. Nada foi alterado.`);
  const arq = `dados/${aba}.csv`;
  const antigo = await readFile(arq, 'utf8').catch(() => '');
  if (antigo !== txt) { await writeFile(arq, txt); mudou = true; console.log(`atualizado: ${arq}`); }
}
console.log(mudou ? 'Dados atualizados.' : 'Nada mudou na planilha.');
