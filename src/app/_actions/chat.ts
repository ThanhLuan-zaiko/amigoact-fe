"use server";

import { authedFetch } from "@/lib/auth";
import {
  ATTACHMENT_MAX,
  CHAT_SLUG,
  type ChannelMember,
  type ChatContact,
  type ChatInbox,
  type ChatMessage,
  type ChatResult,
  type ChatRoom,
  chatDone,
  chatFail,
  isRoomId,
  type MessagePage,
  validateMessage,
} from "@/lib/chat";
import { messagesPath } from "@/lib/chatApi";

// Every chat call from the browser goes through these actions, so the access token stays in its
// httpOnly cookie. Arguments come from the browser and are checked before they reach a path.

function idsValid(...ids: unknown[]): boolean {
  return ids.every(isRoomId);
}

export async function loadMessages(
  roomId: string,
  before: string | null,
): Promise<ChatResult<MessagePage>> {
  if (!idsValid(roomId) || (before !== null && !isRoomId(before))) {
    return chatFail("room_not_found");
  }
  return chatDone(
    await authedFetch<MessagePage>(messagesPath(roomId, before), {
      method: "GET",
    }),
  );
}

export async function loadInbox(): Promise<ChatResult<ChatInbox>> {
  return chatDone(
    await authedFetch<ChatInbox>("/chat/inbox", {
      method: "GET",
    }),
  );
}

// The polling fallback: the inbox and the newest page of the open room, in one round trip.
// Next.js runs the Server Actions of a page one at a time, so they share one call.
export async function pollMessenger(roomId: string | null): Promise<
  ChatResult<{
    rooms: ChatRoom[];
    orgs: ChatInbox["orgs"];
    page: MessagePage | null;
  }>
> {
  if (roomId !== null && !idsValid(roomId)) {
    return chatFail("room_not_found");
  }
  const [inbox, page] = await Promise.all([
    authedFetch<ChatInbox>("/chat/inbox", { method: "GET" }),
    roomId
      ? authedFetch<MessagePage>(messagesPath(roomId), { method: "GET" })
      : null,
  ]);
  if (!inbox.ok) {
    return chatDone(inbox);
  }
  if (page && !page.ok) {
    return chatDone(page);
  }
  return {
    ok: true,
    data: {
      rooms: inbox.data.items,
      orgs: inbox.data.orgs,
      page: page ? page.data : null,
    },
  };
}

export async function loadContacts(): Promise<ChatResult<ChatContact[]>> {
  const result = await authedFetch<{ items: ChatContact[] }>("/chat/contacts", {
    method: "GET",
  });
  return result.ok ? { ok: true, data: result.data.items } : chatDone(result);
}

// Files are uploaded through /media/upload first; only their ids travel here.
export async function sendChatMessage(
  roomId: string,
  body: string,
  replyToId: string | null,
  attachmentIds: string[] = [],
): Promise<ChatResult<ChatMessage>> {
  const problem = validateMessage(body, attachmentIds.length);
  if (problem) {
    return chatFail("validation_error", problem);
  }
  if (attachmentIds.length > ATTACHMENT_MAX || !idsValid(...attachmentIds)) {
    return chatFail("media_not_found");
  }
  if (!idsValid(roomId) || (replyToId !== null && !isRoomId(replyToId))) {
    return chatFail("room_not_found");
  }
  return chatDone(
    await authedFetch<ChatMessage>(
      `/rooms/${encodeURIComponent(roomId)}/messages`,
      {
        body: {
          body: body.trim(),
          ...(replyToId ? { reply_to_id: replyToId } : {}),
          ...(attachmentIds.length > 0
            ? { attachment_ids: attachmentIds }
            : {}),
        },
      },
    ),
  );
}

export async function editChatMessage(
  messageId: string,
  body: string,
  files = 0,
): Promise<ChatResult<ChatMessage>> {
  const problem = validateMessage(body, files);
  if (problem) {
    return chatFail("validation_error", problem);
  }
  if (!idsValid(messageId)) {
    return chatFail("message_not_found");
  }
  return chatDone(
    await authedFetch<ChatMessage>(
      `/messages/${encodeURIComponent(messageId)}`,
      { method: "PATCH", body: { body: body.trim() } },
    ),
  );
}

// The backend deletes a message for good, with its pins and reactions.
export async function deleteChatMessage(
  messageId: string,
): Promise<ChatResult> {
  if (!idsValid(messageId)) {
    return chatFail("message_not_found");
  }
  const result = await authedFetch(
    `/messages/${encodeURIComponent(messageId)}`,
    { method: "DELETE" },
  );
  return result.ok ? { ok: true, data: null } : chatDone(result);
}

export async function setReaction(
  messageId: string,
  emoji: string,
  on: boolean,
): Promise<ChatResult> {
  if (!idsValid(messageId)) {
    return chatFail("message_not_found");
  }
  const text = emoji.trim();
  if (!text || [...text].length > 16) {
    return chatFail("validation_error");
  }
  const path = `/messages/${encodeURIComponent(messageId)}/reactions`;
  const result = on
    ? await authedFetch(path, { body: { emoji: text } })
    : await authedFetch(`${path}/${encodeURIComponent(text)}`, {
        method: "DELETE",
      });
  return result.ok ? { ok: true, data: null } : chatDone(result);
}

export async function setPin(
  roomId: string,
  messageId: string,
  on: boolean,
): Promise<ChatResult> {
  if (!idsValid(roomId, messageId)) {
    return chatFail("message_not_found");
  }
  const result = await authedFetch(
    `/rooms/${encodeURIComponent(roomId)}/pins/${encodeURIComponent(messageId)}`,
    { method: on ? "POST" : "DELETE" },
  );
  return result.ok ? { ok: true, data: null } : chatDone(result);
}

export async function loadPins(
  roomId: string,
): Promise<ChatResult<ChatMessage[]>> {
  if (!idsValid(roomId)) {
    return chatFail("room_not_found");
  }
  const result = await authedFetch<{ items: ChatMessage[] }>(
    `/rooms/${encodeURIComponent(roomId)}/pins`,
    { method: "GET" },
  );
  return result.ok ? { ok: true, data: result.data.items } : chatDone(result);
}

export async function markRoomRead(
  roomId: string,
  messageId: string,
): Promise<ChatResult> {
  if (!idsValid(roomId, messageId)) {
    return chatFail("message_not_found");
  }
  const result = await authedFetch(
    `/rooms/${encodeURIComponent(roomId)}/read`,
    { body: { message_id: messageId } },
  );
  return result.ok ? { ok: true, data: null } : chatDone(result);
}

const CHANNEL_NAME_MAX = 40;
const CHANNEL_TOPIC_MAX = 200;

// The name is a single line like on the backend; the browser checks length first,
// and the backend answer still decides.
export async function createChannel(
  slug: string,
  name: string,
  topic: string,
  visibility: "open" | "restricted",
  memberIds: string[],
): Promise<ChatResult<{ id: string }>> {
  if (!CHAT_SLUG.test(slug)) {
    return chatFail("organization_forbidden");
  }
  const trimmed = name.trim();
  const multiline = (value: string) =>
    value.includes("\n") || value.includes("\r");
  if (
    !trimmed ||
    [...trimmed].length > CHANNEL_NAME_MAX ||
    multiline(trimmed)
  ) {
    return chatFail(
      "validation_error",
      "Tên kênh cần 1 đến 40 ký tự trên một dòng.",
    );
  }
  if ([...topic.trim()].length > CHANNEL_TOPIC_MAX || multiline(topic.trim())) {
    return chatFail(
      "validation_error",
      "Chủ đề tối đa 200 ký tự trên một dòng.",
    );
  }
  if (visibility !== "open" && visibility !== "restricted") {
    return chatFail("validation_error");
  }
  if (!idsValid(...memberIds) || memberIds.length > 100) {
    return chatFail("not_a_member");
  }
  return chatDone(
    await authedFetch<{ id: string }>(
      `/organizations/${encodeURIComponent(slug)}/chat/channels`,
      {
        body: {
          name: trimmed,
          topic: topic.trim() || null,
          visibility,
          member_ids: visibility === "restricted" ? memberIds : [],
        },
      },
    ),
  );
}

export async function listChannelMembers(
  channelId: string,
): Promise<ChatResult<ChannelMember[]>> {
  if (!idsValid(channelId)) {
    return chatFail("room_not_found");
  }
  const result = await authedFetch<{ items: ChannelMember[] }>(
    `/chat/channels/${encodeURIComponent(channelId)}/members`,
    { method: "GET" },
  );
  return result.ok ? { ok: true, data: result.data.items } : chatDone(result);
}

export async function addChannelMembers(
  channelId: string,
  userIds: string[],
): Promise<ChatResult> {
  if (!idsValid(channelId, ...userIds) || userIds.length === 0) {
    return chatFail("not_a_member");
  }
  const result = await authedFetch(
    `/chat/channels/${encodeURIComponent(channelId)}/members`,
    { body: { user_ids: userIds } },
  );
  return result.ok ? { ok: true, data: null } : chatDone(result);
}

export async function removeChannelMember(
  channelId: string,
  userId: string,
): Promise<ChatResult> {
  if (!idsValid(channelId, userId)) {
    return chatFail("channel_member_not_found");
  }
  const result = await authedFetch(
    `/chat/channels/${encodeURIComponent(channelId)}/members/${encodeURIComponent(userId)}`,
    { method: "DELETE" },
  );
  return result.ok ? { ok: true, data: null } : chatDone(result);
}

// Archiving keeps the history readable but the channel leaves every inbox and
// nobody writes to it again.
export async function archiveChannel(channelId: string): Promise<ChatResult> {
  if (!idsValid(channelId)) {
    return chatFail("room_not_found");
  }
  const result = await authedFetch(
    `/chat/channels/${encodeURIComponent(channelId)}/archive`,
    { body: {} },
  );
  return result.ok ? { ok: true, data: null } : chatDone(result);
}

// Opens (or finds) the direct message with a member of one organization.
export async function openDirectMessage(
  slug: string,
  userId: string,
): Promise<ChatResult<{ room_id: string }>> {
  if (!idsValid(userId) || !CHAT_SLUG.test(slug)) {
    return chatFail("not_a_member");
  }
  return chatDone(
    await authedFetch<{ room_id: string }>(
      `/organizations/${encodeURIComponent(slug)}/chat/dms`,
      { body: { user_id: userId } },
    ),
  );
}
