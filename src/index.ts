import { createMcpHandler } from "agents/mcp";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";

function createServer() {
  const server = new McpServer({
    name: "RFC Reader",
    version: "1.0.0",
  });

  server.tool(
    "get_rfc",
    "Fetch an IETF RFC document by its number",
    { number: z.number().int().positive().describe("The RFC number (e.g. 9051)") },
    async ({ number }) => {
      const response = await fetch(`https://www.ietf.org/rfc/rfc${number}.txt`);
      if (!response.ok) {
        return {
          content: [{ type: "text", text: `RFC ${number} not found (HTTP ${response.status})` }],
          isError: true,
        };
      }
      const text = await response.text();
      return {
        content: [{ type: "text", text }],
      };
    },
  );

  return server;
}

export default {
  fetch: async (request: Request, env: Env, ctx: ExecutionContext) => {
    const server = createServer();
    return createMcpHandler(server)(request, env, ctx);
  },
} satisfies ExportedHandler<Env>;
