# CLAUDE.md

Repositório pessoal de testes e estudos sobre MCP (Model Context Protocol) e outros
assuntos relacionados a LLMs. É um sandbox de aprendizado, não um projeto de produção.

## Estrutura

- `mcp-test.js` — servidor MCP de exemplo, escrito com o SDK oficial
  (`@modelcontextprotocol/sdk`). Usa transporte **stdio**. Implementa duas das três
  primitivas do MCP:
  - **Tool** `calculate_sum` — soma dois números (`a`, `b`). Demonstra o par
    `ListTools` / `CallTool` (controlado pelo modelo).
  - **Prompt** `explicar_soma` — template parametrizado (`a`, `b`) que pede uma
    explicação didática da soma. Demonstra o par `ListPrompts` / `GetPrompt`
    (controlado pelo usuário).
- `package.json` — `"type": "module"` (ESM). Scripts em `scripts`.

## Comandos

- `npm run start-mcp` — roda o servidor direto (`node mcp-test.js`). Fica aguardando
  no stdin; é o comportamento esperado de um servidor stdio.
- `npm run inspect-mcp` — abre o MCP Inspector apontado para o servidor, para testar
  tools e prompts de forma interativa.

## Convenções e armadilhas conhecidas

- **Caminhos de import do SDK**: importe de subcaminhos específicos, não de
  `@modelcontextprotocol/sdk/server.js` (não existe):
  - `Server` → `@modelcontextprotocol/sdk/server/index.js`
  - `StdioServerTransport` → `@modelcontextprotocol/sdk/server/stdio.js`
  - schemas de request → `@modelcontextprotocol/sdk/types.js`
- **Logs vão para `stderr`** (`console.error`), nunca `stdout`. Num servidor stdio o
  `stdout` é reservado para o protocolo MCP; escrever ali com `console.log` quebra a
  comunicação com o cliente.
- Toda capability precisa ser anunciada no construtor do `Server`
  (`capabilities: { tools: {}, prompts: {} }`) **e** ter seus handlers registrados.

## Conceitos das três primitivas do MCP

- **Tools** — controladas pelo modelo: a LLM decide chamar.
- **Prompts** — controlados pelo usuário: templates que o humano aciona; viram a
  primeira mensagem da LLM. Podem ser parametrizados.
- **Resources** — controlados pela aplicação: dados injetados como contexto.
  (Ainda não implementado neste repositório.)
