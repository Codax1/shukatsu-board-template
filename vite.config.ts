import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import * as XLSX from 'xlsx';
import fs from 'node:fs';
import path from 'node:path';

function companyWorkbookApi(): Plugin {
  const local = path.resolve(process.cwd(), 'public/企業調査用リスト.xlsx');
  const parent = path.resolve(process.cwd(), '../企業調査用リスト.xlsx');
  const paths = () => [local, ...(fs.existsSync(parent) ? [parent] : [])];
  return {
    name: 'company-workbook-api',
    configureServer(server) {
      server.middlewares.use('/api/companies', (req, res) => {
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        if (req.method === 'GET') {
          const target = paths().find(file => fs.existsSync(file));
          if (!target) { res.statusCode = 404; res.end(JSON.stringify({ error: 'Excelファイルが見つかりません' })); return; }
          try {
            const wb = XLSX.readFile(target);
            const ws = wb.Sheets[wb.SheetNames[0]];
            const rows = XLSX.utils.sheet_to_json<unknown[]>(ws, { header: 1, defval: '', raw: false });
            res.end(JSON.stringify({ rows }));
          } catch (error) { res.statusCode = 500; res.end(JSON.stringify({ error: String(error) })); }
          return;
        }
        if (req.method !== 'POST') { res.statusCode = 405; res.end(JSON.stringify({ error: 'Method not allowed' })); return; }
        const chunks: Buffer[] = [];
        req.on('data', (chunk: Buffer | string) => chunks.push(Buffer.from(chunk)));
        req.on('end', () => {
          try {
            const body = JSON.parse(Buffer.concat(chunks).toString('utf8')) as { rows: unknown[][] };
            if (!Array.isArray(body.rows) || !body.rows.length) throw new Error('保存する企業データがありません');
            const wb = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(body.rows), '企業調査リスト');
            for (const file of paths()) {
              fs.mkdirSync(path.dirname(file), { recursive: true });
              XLSX.writeFile(wb, file);
            }
            res.end(JSON.stringify({ ok: true, files: paths() }));
          } catch (error) { res.statusCode = 400; res.end(JSON.stringify({ error: String(error) })); }
        });
      });
    },
  };
}

function todosApi(): Plugin {
  const file = path.resolve(process.cwd(), 'public/todos.json');
  return {
    name: 'todos-json-api',
    configureServer(server) {
      server.middlewares.use('/api/todos', (req, res) => {
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        if (req.method === 'GET') {
          try {
            const todos = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : [];
            res.end(JSON.stringify(Array.isArray(todos) ? todos : []));
          }
          catch { res.end('[]'); }
          return;
        }
        if (req.method !== 'POST') { res.statusCode = 405; res.end(JSON.stringify({ error: 'Method not allowed' })); return; }
        const chunks: Buffer[] = [];
        req.on('data', (chunk: Buffer | string) => chunks.push(Buffer.from(chunk)));
        req.on('end', () => {
          try {
            const todos = JSON.parse(Buffer.concat(chunks).toString('utf8'));
            if (!Array.isArray(todos)) throw new Error('ToDoデータの形式が正しくありません');
            fs.mkdirSync(path.dirname(file), { recursive: true });
            fs.writeFileSync(file, JSON.stringify(todos, null, 2), 'utf8');
            res.end(JSON.stringify({ ok: true }));
          } catch (error) { res.statusCode = 400; res.end(JSON.stringify({ error: String(error) })); }
        });
      });
    },
  };
}

export default defineConfig({ plugins: [react(), companyWorkbookApi(), todosApi()] });
