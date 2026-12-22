// Serves the page and a stateless Streamable HTTP MCP server at /api/mcp.
// Follows the pattern of examples/web-components in tensorpass/aiconnect (Apache-2.0).
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import { CallToolRequestSchema, ListToolsRequestSchema } from '@modelcontextprotocol/sdk/types.js';
import { TOOLS, runTool } from './tools.mjs';

const PORT = Number(process.env.PORT ?? 7110);

async function handleMcp(request, response) {
  // The account notes are private, so another website's page may not call this server.
  const { origin, host } = request.headers;
  const local = /^(localhost|127\.0\.0\.1):\d+$/.test(host ?? '');
  if (!local || (origin && origin !== `http://${host}`)) return response.writeHead(403).end();

  const server = new Server({ name: 'call-prep-desk', version: '0.1.0' }, { capabilities: { tools: {} } });
  server.setRequestHandler(ListToolsRequestSchema, async () => ({ tools: TOOLS }));
  server.setRequestHandler(CallToolRequestSchema, async ({ params }) => {
    const { data, error } = runTool(params.name, params.arguments);
    return { isError: Boolean(error), content: [{ type: 'text', text: error ?? JSON.stringify(data) }] };
  });
  const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined });
  response.on('close', () => { void transport.close(); void server.close(); });
  await server.connect(transport);
  await transport.handleRequest(request, response);
}

async function handlePage(response) {
  const page = await readFile(new URL('./index.html', import.meta.url));
  response.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }).end(page);
}

createServer((request, response) => {
  const { pathname } = new URL(request.url ?? '/', 'http://localhost');
  const handled = pathname === '/api/mcp' ? handleMcp(request, response) : handlePage(response);
  Promise.resolve(handled).catch((error) => { console.error(error); response.writeHead(500).end(); });
}).listen(PORT, '127.0.0.1', () => console.log(`Call prep desk on http://localhost:${PORT}`));
