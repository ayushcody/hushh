export type MCPToolCall = {
  name: string;
  input: unknown;
};

export type MCPToolResult = {
  success: boolean;
  data?: unknown;
  error?: string;
};