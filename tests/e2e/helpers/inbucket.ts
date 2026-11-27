import { LOCAL_INBUCKET_URL } from "../../../scripts/portal-test-fixtures.mjs";

type InbucketMessageSummary = {
  ID: string;
  Subject: string;
  To: Array<{ Address: string }>;
};

type InbucketMessage = {
  HTML?: string;
  Text?: string;
};

type InbucketMessagesResponse = {
  messages: InbucketMessageSummary[];
};

async function findLatestMessage(email: string) {
  const response = await fetch(`${LOCAL_INBUCKET_URL}/api/v1/messages`);
  const payload = (await response.json()) as InbucketMessagesResponse;
  const messages = payload.messages || [];

  return messages.find((message) => message.To.some((recipient) => recipient.Address.toLowerCase() === email.toLowerCase()));
}

export async function waitForMagicLink(email: string) {
  for (let attempt = 0; attempt < 15; attempt += 1) {
    const message = await findLatestMessage(email);

    if (message) {
      const detailResponse = await fetch(`${LOCAL_INBUCKET_URL}/api/v1/message/${message.ID}`);
      const detail = (await detailResponse.json()) as InbucketMessage;
      const body = `${detail.HTML || ""}\n${detail.Text || ""}`;
      const match = body.match(/https?:\/\/[^"'\s)]+/);

      if (match) {
        return {
          subject: message.Subject,
          url: match[0].replace(/\\u0026/g, "&"),
        };
      }
    }

    await new Promise((resolve) => setTimeout(resolve, 500));
  }

  throw new Error(`Timed out waiting for a magic-link email for ${email}.`);
}
