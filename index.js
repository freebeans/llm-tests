import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";

// 1. Initialize the Server
// The name tells the client what this server is for.
const server = new Server({
  name: "my-test-server",
  version: "1.0.0",
}, {
  capabilities: {
    tools: {}, // We are telling the client this server has "tools"
  },
});

/**
 * 2. Define Available Tools
 * This is where you tell the LLM what it is allowed to do.
 */
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: "calculate_sum",
        description: "Adds two numbers together",
        inputSchema: {
          type: "object",
          properties: {
            a: { type: "number", description: "First number" },
            b: { type: "number", description: "Second number" },
          },
          required: ["a", "b"],
        },
      },
    ],
  };
});

/**
 * 3. Handle Tool Execution
 * This is the "logic" that actually runs when the LLM decides to call a tool.
 */
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  if (name === "calculate_sum") {
    const a = Number(args.a);
    const b = Number(args.b);
    
    // Perform the internal logic
    const result = a + b;

    return {
      content: [
        {
          type: "text",
          text: `The sum of ${a} and ${b} is ${result}.`,
        },
      ],
    };
  }

  // If a tool is requested that doesn't exist
  throw new Error(`Tool not found: ${name}`);
});

/**
 * 4. Connect the Transport
 * We use StdioTransport so the client can talk to the server via terminal input/output.
 */
const transport = new StdioServerTransport();
await server.connect(transport);

console.error("MCP Server running on stdio");
