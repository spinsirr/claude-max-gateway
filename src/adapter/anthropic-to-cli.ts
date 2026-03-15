/**
 * Converts Anthropic Messages API request format to Claude CLI input
 */

import type { AnthropicMessagesRequest, AnthropicContentBlock } from "../types/anthropic.js";
import type { ClaudeModel, CliInput } from "./openai-to-cli.js";
import { extractModel } from "./openai-to-cli.js";

/**
 * Extract text from Anthropic content (string or content blocks)
 */
function contentToText(content: string | AnthropicContentBlock[]): string {
  if (typeof content === "string") return content;
  return content
    .filter((c) => c.type === "text")
    .map((c) => (c as { type: "text"; text: string }).text)
    .join("");
}

/**
 * Convert Anthropic messages array to a single prompt string for Claude CLI
 */
export function anthropicMessagesToPrompt(request: AnthropicMessagesRequest): string {
  const parts: string[] = [];

  // System message
  if (request.system) {
    const systemText = typeof request.system === "string"
      ? request.system
      : contentToText(request.system);
    parts.push(`<system>\n${systemText}\n</system>\n`);
  }

  // Messages
  for (const msg of request.messages) {
    const text = contentToText(msg.content);
    if (msg.role === "user") {
      parts.push(text);
    } else if (msg.role === "assistant") {
      parts.push(`<previous_response>\n${text}\n</previous_response>\n`);
    }
  }

  return parts.join("\n").trim();
}

/**
 * Convert Anthropic Messages request to CLI input format
 */
export function anthropicToCli(request: AnthropicMessagesRequest): CliInput {
  return {
    prompt: anthropicMessagesToPrompt(request),
    model: extractModel(request.model),
    sessionId: request.metadata?.user_id,
  };
}
