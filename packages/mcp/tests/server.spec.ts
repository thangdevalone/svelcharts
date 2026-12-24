import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { beforeAll, describe, expect, it } from 'vitest';
import { examples, guides } from '../src/content.js';
import { handle } from '../src/http.js';
import { createServer } from '../src/server.js';
import { samples } from './samples.js';

const client = new Client({ name: 'test', version: '1.0.0' });
beforeAll(async () => {
  const [ours, theirs] = InMemoryTransport.createLinkedPair();
  await createServer().connect(theirs);
  await client.connect(ours);
});
const call = async (name: string, args: Record<string, unknown> = {}) => {
  const { content, isError } = (await client.callTool({ name, arguments: args })) as {
    content: { text: string }[];
    isError?: boolean;
  };
  return { text: content.map(({ text }) => text).join('\n'), isError: isError ?? false };
};

describe('tools', () => {
  it('are explained to the model', async () => {
    const { tools } = await client.listTools();
    expect(tools.map(({ name }) => name)).toEqual([
      'make_chart',
      'find_examples',
      'get_example',
      'get_props',
      'read_guide',
    ]);
    for (const tool of tools) expect(tool.annotations?.readOnlyHint).toBe(true);
    expect(tools[0]!.inputSchema.required).toEqual(['data']);
    expect(client.getInstructions()).toContain('make_chart');
  });
  it('make a picture or a component', async () => {
    const { data } = samples.bar!;
    expect((await call('make_chart', { data })).text).toMatch(/^<svg/);
    const both = await call('make_chart', { data, output: 'both' });
    expect(both.text).toContain('<svg');
    expect(both.text).toContain('npm install svelcharts');
    expect((await call('make_chart', { data, output: 'svelte4' })).text).toContain('svelcharts/legacy');
  });
  it('explain a mistake instead of failing', async () => {
    expect(await call('make_chart', { data: [{ a: 1 }], x: 'b' })).toMatchObject({ isError: true });
    expect(await call('get_example', { name: 'BarStak' })).toMatchObject({ isError: true });
    expect(await call('get_props', { component: 'Barr' })).toMatchObject({
      isError: true,
      text: expect.stringContaining('Bar') as string,
    });
    expect(await call('read_guide', { name: 'nothing' })).toMatchObject({
      isError: true,
      text: expect.stringContaining('tooltip') as string,
    });
  });
  it('know all examples, props and guides', async () => {
    expect((await call('find_examples')).text.split('\n')).toHaveLength(examples.length);
    expect((await call('find_examples', { query: 'maps' })).text).toContain('MapDotsRoutes');
    expect((await call('get_example', { name: 'barstacked' })).text).toContain('ChartLegend.svelte');
    for (const component of ['Bar', '<Tooltip />', 'LineChart', 'PieChart', 'MapDots', 'XAxisProps'])
      expect((await call('get_props', { component })).text, component).toContain('interface');
    for (const { name } of guides) expect((await call('read_guide', { name })).isError, name).toBe(false);
  });
});

describe('over the network', () => {
  const post = (body: unknown, headers = {}) =>
    handle(
      new Request('https://example.com/mcp', {
        method: 'POST',
        headers: { 'content-type': 'application/json', accept: 'application/json, text/event-stream', ...headers },
        body: JSON.stringify(body),
      }),
    );
  it('answers without keeping a session', async () => {
    const response = await post({
      jsonrpc: '2.0',
      id: 1,
      method: 'tools/call',
      params: { name: 'make_chart', arguments: { data: samples.bar!.data } },
    });
    expect(response.status).toBe(200);
    expect(response.headers.get('access-control-allow-origin')).toBe('*');
    const { result } = (await response.json()) as { result: { content: { text: string }[] } };
    expect(result.content[0]!.text).toMatch(/^<svg/);
  });
  it('introduces itself', async () => {
    const params = { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'test', version: '1' } };
    const { result } = (await (await post({ jsonrpc: '2.0', id: 1, method: 'initialize', params })).json()) as {
      result: { serverInfo: { name: string } };
    };
    expect(result.serverInfo.name).toBe('svelcharts');
  });
  it('refuses what it cannot answer', async () => {
    expect((await handle(new Request('https://example.com/mcp'))).status).toBe(405);
    expect((await handle(new Request('https://example.com/mcp', { method: 'OPTIONS' }))).status).toBe(204);
    expect((await post({}, { 'content-length': '9000000' })).status).toBe(413);
  });
});
