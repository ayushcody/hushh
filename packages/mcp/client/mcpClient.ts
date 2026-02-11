// PoC: direct call
const { callTool } = await import('../server/callTool');
return callTool(toolName, input);
}