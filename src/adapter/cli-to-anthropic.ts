/**
 * Converts Claude CLI output to Anthropic Messages API response format
 */

import type { ClaudeCliResult, ClaudeCliStreamEvent } from "../types/claude-cli.js";
import type {
  AnthropicMessagesResponse,
  AnthropicStreamMessageStart,
  AnthropicStreamContentBlockStart,
  AnthropicStreamContentBlockDelta,
  AnthropicStreamContentBlockStop,
  AnthropicStreamMessageDelta,
  AnthropicStreamMessageStop,
} from "../types/anthropic.js";

/**
 * Normalize Claude model names to a consistent format
 */
function normalizeModelName(model: string): string {
  if (model.includes("opus")) return "claude-opus-4";
  if (model.includes("sonnet")) return "claude-sonnet-4";
  if (model.includes("haiku")) return "claude-haiku-4";
  return model;
}

/**
 * Convert CLI result to Anthropic non-streaming response
 */
export function cliResultToAnthropic(
  result: ClaudeCliResult,
  requestId: string
): AnthropicMessagesResponse {
  const modelName = result.modelUsage
    ? Object.keys(result.modelUsage)[0]
    : "claude-sonnet-4";

  return {
    id: `msg_${requestId}`,
    type: "message",
    role: "assistant",
    content: [
      {
        type: "text",
        text: result.result,
      },
    ],
    model: normalizeModelName(modelName),
    stop_reason: result.is_error ? null : "end_turn",
    stop_sequence: null,
    usage: {
      input_tokens: result.usage?.input_tokens || 0,
      output_tokens: result.usage?.output_tokens || 0,
      cache_creation_input_tokens: result.usage?.cache_creation_input_tokens,
      cache_read_input_tokens: result.usage?.cache_read_input_tokens,
    },
  };
}

/**
 * Create the message_start streaming event
 */
export function createMessageStartEvent(
  requestId: string,
  model: string
): AnthropicStreamMessageStart {
  return {
    type: "message_start",
    message: {
      id: `msg_${requestId}`,
      type: "message",
      role: "assistant",
      content: [],
      model: normalizeModelName(model),
      stop_reason: null,
      stop_sequence: null,
      usage: {
        input_tokens: 0,
        output_tokens: 0,
      },
    },
  };
}

/**
 * Create a content_block_start event
 */
export function createContentBlockStartEvent(): AnthropicStreamContentBlockStart {
  return {
    type: "content_block_start",
    index: 0,
    content_block: {
      type: "text",
      text: "",
    },
  };
}

/**
 * Create a content_block_delta event from a CLI stream event
 */
export function createContentBlockDeltaEvent(
  text: string
): AnthropicStreamContentBlockDelta {
  return {
    type: "content_block_delta",
    index: 0,
    delta: {
      type: "text_delta",
      text,
    },
  };
}

/**
 * Create a content_block_stop event
 */
export function createContentBlockStopEvent(): AnthropicStreamContentBlockStop {
  return {
    type: "content_block_stop",
    index: 0,
  };
}

/**
 * Create a message_delta event (sent before message_stop)
 */
export function createMessageDeltaEvent(
  outputTokens: number
): AnthropicStreamMessageDelta {
  return {
    type: "message_delta",
    delta: {
      stop_reason: "end_turn",
      stop_sequence: null,
    },
    usage: {
      output_tokens: outputTokens,
    },
  };
}

/**
 * Create a message_stop event
 */
export function createMessageStopEvent(): AnthropicStreamMessageStop {
  return {
    type: "message_stop",
  };
}
