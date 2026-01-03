export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export interface ChatRequest {
  userID: string;
  text_input: string;
}

export interface ChatResponse {
  message: string;
  finished: boolean;
  receiverID: string;
  sessionID: string;
}
