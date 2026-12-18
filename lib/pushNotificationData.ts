const OBJECT_ID = /^[a-f0-9]{24}$/i;

export function getPushChatTarget(data: Record<string, unknown>, userId: string | undefined) {
  if (!userId || !OBJECT_ID.test(userId) || data.type !== 'message' || data.recipientId !== userId ||
    typeof data.senderId !== 'string' || !OBJECT_ID.test(data.senderId) ||
    typeof data.conversationId !== 'string' || !OBJECT_ID.test(data.conversationId)) return null;
  return { pathname: '/(app)/messages' as const, params: { userId: data.senderId } };
}
