// The MCP server on Vercel, at https://svelcharts.modern-ui.org/mcp/
import { handle } from '../packages/mcp/dist/http.js';

export const GET = handle;
export const POST = handle;
export const DELETE = handle;
export const OPTIONS = handle;
