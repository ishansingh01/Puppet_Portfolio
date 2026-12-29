export interface ContactPayload {
  topic: string | null;
  name: string;
  email: string;
  message: string;
}

/**
 * Delivers a contact message. Configure ONE of these in UI/.env:
 *
 *   VITE_WEB3FORMS_KEY=xxxxxxxx              → posts to Web3Forms
 *   VITE_CONTACT_ENDPOINT=https://...        → posts JSON to Formspree
 *                                              (https://formspree.io/f/<id>)
 *                                              or your Spring Boot controller
 *
 * With neither set, the send is simulated (dev convenience): nothing is delivered.
 */
export async function submitContact(payload: ContactPayload): Promise<void> {
  const web3formsKey = import.meta.env.VITE_WEB3FORMS_KEY as string | undefined;
  const endpoint = import.meta.env.VITE_CONTACT_ENDPOINT as string | undefined;

  let url: string;
  let body: Record<string, unknown>;

  if (web3formsKey) {
    url = 'https://api.web3forms.com/submit';
    body = {
      access_key: web3formsKey,
      subject: `Portfolio: ${payload.topic ?? 'New message'} from ${payload.name}`,
      from_name: payload.name,
      ...payload,
    };
  } else if (endpoint) {
    url = endpoint;
    body = { ...payload, submittedAt: new Date().toISOString() };
  } else {
    if (import.meta.env.DEV) console.info('[contact] No endpoint configured; simulating send:', payload);
    await new Promise((r) => setTimeout(r, 1000));
    return;
  }

  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`Contact request failed (${res.status})`);
}
