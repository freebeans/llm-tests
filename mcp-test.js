import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  ListPromptsRequestSchema,
  GetPromptRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";

// 1. Initialize the Server
// The name tells the client what this server is for.
const server = new Server({
  name: "my-test-server",
  version: "1.0.0",
}, {
  capabilities: {
    tools: {},   // Este servidor expõe "tools" (ferramentas que a LLM chama)
    prompts: {}, // ...e "prompts" (templates que o USUÁRIO aciona)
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
 * 3b. Listar os Prompts disponíveis
 * Espelha o ListTools: aqui anunciamos quais "templates" o usuário pode acionar.
 * Repare no campo `arguments` — é o que torna o prompt PARAMETRIZÁVEL.
 */
server.setRequestHandler(ListPromptsRequestSchema, async () => {
  return {
    prompts: [
      {
        name: "explicar_soma",
        description:
          "Pede uma explicação didática, passo a passo, de como somar dois números",
        arguments: [
          { name: "a", description: "Primeiro número", required: true },
          { name: "b", description: "Segundo número", required: true },
        ],
      },
    ],
  };
});

/**
 * 3c. Renderizar um Prompt quando o USUÁRIO o aciona
 * Diferente do CallTool (a LLM agindo), aqui só montamos um texto a partir
 * dos argumentos e o devolvemos. Esse texto vira a primeira mensagem da LLM.
 */
server.setRequestHandler(GetPromptRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  if (name === "explicar_soma") {
    const a = args?.a ?? "?";
    const b = args?.b ?? "?";

    return {
      description: `Explicação didática da soma de ${a} e ${b}`,
      messages: [
        {
          role: "user",
          content: {
            type: "text",
            text:
              `Explique, passo a passo e de forma didática, como somar ${a} e ${b}. ` +
              `Se julgar útil, você pode usar a ferramenta calculate_sum para conferir o resultado.`,
          },
        },
      ],
    };
  }

  throw new Error(`Prompt not found: ${name}`);
});

/**
 * 4. Connect the Transport
 * We use StdioTransport so the client can talk to the server via terminal input/output.
 */
const transport = new StdioServerTransport();
await server.connect(transport);

console.error("MCP Server running on stdio");
