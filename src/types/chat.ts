export type ChatRole = 'user' | 'assistant'

export type ChatMessage = {
  role: ChatRole
  text: string
}

export type ChatReply = {
  reply: string
  outOfScope: boolean
}
