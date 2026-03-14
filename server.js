import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { ElicitResultSchema } from '@modelcontextprotocol/sdk/types.js';

const server = new McpServer({
  name: 'hello-mcp',
  version: '1.0.0',
});

server.registerTool('greet', {
  description: 'Ask the user for their name and greet them',
  inputSchema: {},
}, async (_args, extra) => {
  const result = await extra.sendRequest(
    {
      method: 'elicitation/create',
      params: {
        mode: 'form',
        message: 'What is your name?',
        requestedSchema: {
          type: 'object',
          properties: {
            name: {
              type: 'string',
              title: 'Name',
              description: 'Your name',
            },
          },
          required: ['name'],
        },
      },
    },
    ElicitResultSchema
  );

  if (result.action === 'accept' && result.content?.name) {
    return {
      content: [{ type: 'text', text: `Hello, ${result.content.name}!` }],
    };
  }

  return {
    content: [{ type: 'text', text: 'Greeting cancelled.' }],
  };
});

const transport = new StdioServerTransport();
await server.connect(transport);
