# llm-tests

Sandbox pessoal para testar e estudar **MCP (Model Context Protocol)** e outros
assuntos relacionados a LLMs.

## O que tem aqui

### `mcp-test.js` — servidor MCP de exemplo

Um servidor MCP mínimo, escrito com o SDK oficial
([`@modelcontextprotocol/sdk`](https://github.com/modelcontextprotocol/typescript-sdk)),
usando transporte **stdio**. Serve para entender, na prática, as primitivas do
protocolo. Implementa duas delas:

| Primitiva | Nome | O que faz | Quem controla |
|-----------|------|-----------|---------------|
| **Tool** | `calculate_sum` | Soma dois números (`a`, `b`) | o modelo (a LLM chama) |
| **Prompt** | `explicar_soma` | Template parametrizado que pede uma explicação didática da soma | o usuário (aciona o template) |

A terceira primitiva — **Resources** (dados injetados como contexto pela aplicação) —
ainda não foi implementada.

## Pré-requisitos

- [Node.js](https://nodejs.org/) (versão com suporte a ESM)
- Dependências instaladas:

```bash
npm install
```

## Como rodar

Rodar o servidor diretamente (fica aguardando no stdin — comportamento normal de um
servidor stdio):

```bash
npm run start-mcp
```

Abrir o **MCP Inspector** para testar tools e prompts de forma interativa:

```bash
npm run inspect-mcp
```

No Inspector:

- aba **Tools** → execute `calculate_sum` passando `a` e `b`;
- aba **Prompts** → selecione `explicar_soma`, preencha `a` e `b`, e veja o texto
  parametrizado que o servidor monta.

## Notas de implementação

- Os imports do SDK usam subcaminhos específicos
  (`@modelcontextprotocol/sdk/server/index.js`,
  `@modelcontextprotocol/sdk/server/stdio.js`,
  `@modelcontextprotocol/sdk/types.js`). O caminho `.../sdk/server.js` **não existe**.
- Logs do servidor vão para `stderr` (`console.error`), pois o `stdout` é reservado
  para o protocolo MCP no transporte stdio.
