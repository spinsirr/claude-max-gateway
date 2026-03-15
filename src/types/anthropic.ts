/**
 * Types for Anthropic Messages API
 * https://docs.anthropic.com/en/api/messages
 */

export interface AnthropicContentBlockText {
  type: "text";
  text: string;
}

export interface AnthropicContentBlockImage {
  type: "image";
  source: {
    type: "base64";
    media_type: string;
    data: string;
  };
}

export type AnthropicContentBlock = AnthropicContentBlockText | AnthropicContentBlockImage;

export interface AnthropicMessage {
  role: "user" | "assistant";
  content: string | AnthropicContentBlock[];
}

export interface AnthropicMessagesRequest {
  model: string;
  messages: AnthropicMessage[];
  system?: string | AnthropicContentBlock[];
  max_tokens: number;
  stream?: boolean;
  temperature?: number;
  top_p?: number;
  top_k?: number;
  metadata?: { user_id?: string };
}

export interface AnthropicMessagesResponse {
  id: string;
  type: "message";
  role: "assistant";
  content: AnthropicContentBlockText[];
  model: string;
  stop_reason: "end_turn" | "max_tokens" | "stop_sequence" | null;
  stop_sequence: string | null;
  usage: {
    input_tokens: number;
    output_tokens: number;
    cache_creation_input_tokens?: number;
    cache_read_input_tokens?: number;
  };
}

// Streaming event types

export interface AnthropicStreamMessageStart {
  type: "message_start";
  message: Omit<AnthropicMessagesResponse, "content"> & {
    content: [];
  };
}

export interface AnthropicStreamContentBlockStart {
  type: "content_block_start";
  index: number;
  content_block: {
    type: "text";
    text: "";
  };
}

export interface AnthropicStreamContentBlockDelta {
  type: "content_block_delta";
  index: number;
  delta: {
    type: "text_delta";
    text: string;
  };
}

export interface AnthropicStreamContentBlockStop {
  type: "content_block_stop";
  index: number;
}

export interface AnthropicStreamMessageDelta {
  type: "message_delta";
  delta: {
    stop_reason: "end_turn" | "max_tokens" | "stop_sequence";
    stop_sequence: string | null;
  };
  usage: {
    output_tokens: number;
  };
}

export interface AnthropicStreamMessageStop {
  type: "message_stop";
}

export type AnthropicStreamEvent =
  | AnthropicStreamMessageStart
  | AnthropicStreamContentBlockStart
  | AnthropicStreamContentBlockDelta
  | AnthropicStreamContentBlockStop
  | AnthropicStreamMessageDelta
  | AnthropicStreamMessageStop;

export interface AnthropicError {
  type: "error";
  error: {
    type: "invalid_request_error" | "authentication_error" | "permission_error" | "not_found_error" | "api_error" | "overloaded_error";
    message: string;
  };
}
