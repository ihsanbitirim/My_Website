/**
 * Contact form: localised inline validation, error summary, prefill from the URL
 * (?type=automation&ref=reporting) and AJAX submit to Formspree.
 * Without JavaScript the form still posts natively (HTML validation attributes stay).
 */
type Messages = Record<string, string>;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function initForm(): void {
  const form = document.querySelector<HTMLFormElement>('[data-form]');
  if (!form) return;
  const msg: Messages = JSON.parse(form.dataset.messages || '{}');
  form.noValidate = true;

  const summary = form.querySelector<HTMLElement>('[data-summary]')!;
  const status = form.querySelector<HTMLElement>('[data-form-status]')!;
  const submit = form.querySelector<HTMLButtonElement>('[data-submit]')!;
  const submitLabel = form.querySelector<HTMLElement>('[data-submit-label]')!;
  const typeSet = form.querySelector<HTMLFieldSetElement>('[data-field-wrap="type"]')!;
  let attempted = false;

  // Prefill from query string
  const params = new URLSearchParams(location.search);
  const type = params.get('type');
  if (type) {
    const radio = form.querySelector<HTMLInputElement>(`input[name="type"][value="${CSS.escape(type)}"]`);
    if (radio) radio.checked = true;
  }
  const ref = params.get('ref');
  const refInput = form.querySelector<HTMLInputElement>('[data-ref]');
  if (ref && refInput) refInput.value = ref;

  const field = (name: string) => form.elements.namedItem(name) as HTMLInputElement | HTMLTextAreaElement | null;

  function check(): Map<string, string> {
    const errors = new Map<string, string>();
    if (!form!.querySelector('input[name="type"]:checked')) errors.set('type', msg.type);
    const name = field('name')!.value.trim();
    if (!name) errors.set('name', msg.name);
    const email = field('email')!.value.trim();
    if (!email) errors.set('email', msg.email);
    else if (!EMAIL.test(email)) errors.set('email', msg.emailInvalid);
    const message = field('message')!.value.trim();
    if (!message) errors.set('message', msg.message);
    else if (message.length < 20) errors.set('message', msg.messageShort);
    if (!(field('consent') as HTMLInputElement).checked) errors.set('consent', msg.consent);
    return errors;
  }

  function paint(errors: Map<string, string>): void {
    for (const key of ['type', 'name', 'email', 'message', 'consent']) {
      const err = form!.querySelector<HTMLElement>(`[data-error-for="${key}"]`);
      const text = errors.get(key);
      if (err) {
        err.textContent = text ?? '';
        err.hidden = !text;
      }
      if (key === 'type') {
        typeSet.classList.toggle('is-invalid', Boolean(text));
        form!.querySelectorAll('input[name="type"]').forEach((r) =>
          text ? r.setAttribute('aria-invalid', 'true') : r.removeAttribute('aria-invalid'),
        );
      } else {
        const el = field(key);
        if (el) text ? el.setAttribute('aria-invalid', 'true') : el.removeAttribute('aria-invalid');
      }
    }
  }

  form.addEventListener('input', () => attempted && paint(check()));
  form.addEventListener('change', () => attempted && paint(check()));

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    attempted = true;
    status.textContent = '';
    status.className = 'status-msg';
    const errors = check();
    paint(errors);
    if (errors.size) {
      summary.textContent = errors.size === 1 ? msg.summaryOne : msg.summary.replace('{count}', String(errors.size));
      summary.hidden = false;
      const first = errors.keys().next().value as string;
      const target =
        first === 'type' ? form.querySelector<HTMLInputElement>('input[name="type"]') : (field(first) as HTMLElement | null);
      target?.focus();
      return;
    }
    summary.hidden = true;

    // Honeypot: bots fill hidden fields → pretend success, send nothing.
    if ((field('_gotcha') as HTMLInputElement)?.value) {
      status.textContent = msg.success;
      status.classList.add('is-success');
      form.reset();
      return;
    }

    submit.disabled = true;
    submitLabel.textContent = msg.sending;
    try {
      const res = await fetch(form.action, {
        method: 'POST',
        body: new FormData(form),
        headers: { Accept: 'application/json' },
      });
      if (!res.ok) throw new Error(String(res.status));
      status.textContent = msg.success;
      status.classList.add('is-success');
      form.reset();
      attempted = false;
      paint(new Map());
    } catch {
      status.textContent = msg.failure;
      status.classList.add('is-error');
    } finally {
      submit.disabled = false;
      submitLabel.textContent = msg.submit;
    }
  });
}
