import type { TechbuddyWidgetOptions, WidgetMode } from './index';

function resolveContainer(container?: HTMLElement | string): HTMLElement {
  if (!container) return document.body;
  if (typeof container === 'string') {
    const el = document.querySelector(container);
    if (!el) throw new Error(`Container not found: ${container}`);
    return el as HTMLElement;
  }
  return container;
}

function styles() {
  return `
  :host { all: initial; }
  .tbw-root { position: fixed; right: 24px; bottom: 24px; z-index: 2147483647; font-family: ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, "Apple Color Emoji", "Segoe UI Emoji"; }
  .tbw-button { width: 56px; height: 56px; border-radius: 50%; background:#1f2937; color:#fff; display:flex; align-items:center; justify-content:center; box-shadow: 0 6px 18px rgba(0,0,0,.2); cursor:pointer; border:none; }
  .tbw-panel { position: absolute; right: 0; bottom: 72px; width: 360px; max-height: 70vh; background:#fff; border:1px solid #e5e7eb; border-radius: 12px; box-shadow: 0 10px 30px rgba(0,0,0,.15); display:none; overflow:hidden; }
  .tbw-panel.open { display:flex; flex-direction:column; }
  .tbw-header { display:flex; align-items:center; gap:10px; padding:10px 12px; border-bottom:1px solid #f3f4f6; background:#fafafa; }
  .tbw-header img { width:24px; height:24px; border-radius: 6px; }
  .tbw-title { font-size:14px; font-weight:600; color:#111827; }
  .tbw-body { flex:1; display:flex; flex-direction:column; }
  .tbw-messages { flex:1; padding:12px; overflow:auto; font-size:14px; color:#111827; }
  .tbw-msg { margin-bottom:8px; }
  .tbw-msg.user { text-align:right; }
  .tbw-input { display:flex; gap:8px; padding:10px; border-top:1px solid #f3f4f6; }
  .tbw-input input { flex:1; padding:8px 10px; border:1px solid #e5e7eb; border-radius:8px; font-size:14px; }
  .tbw-input button { padding:8px 12px; border:none; background:#111827; color:#fff; border-radius:8px; cursor:pointer; }
  .tbw-voice { padding:8px 12px; display:flex; justify-content:center; border-top:1px solid #f3f4f6; }
  `;
}

export function createTechbuddyWidget(opts: TechbuddyWidgetOptions = {}) {
  const container = resolveContainer(opts.container);
  const mode: WidgetMode = opts.mode ?? 'both';

  const host = document.createElement('div');
  const shadow = host.attachShadow({ mode: 'open' });
  const root = document.createElement('div');
  root.className = 'tbw-root';

  const style = document.createElement('style');
  style.textContent = styles();

  const button = document.createElement('button');
  button.className = 'tbw-button';
  button.title = 'Open assistant';
  button.textContent = '💬';

  const panel = document.createElement('div');
  panel.className = 'tbw-panel';

  const header = document.createElement('div');
  header.className = 'tbw-header';
  if (opts.logoUrl) {
    const img = document.createElement('img');
    img.src = opts.logoUrl;
    img.alt = opts.customerName ?? 'Logo';
    header.appendChild(img);
  }
  const title = document.createElement('div');
  title.className = 'tbw-title';
  title.textContent = opts.customerName ?? 'Assistant';
  header.appendChild(title);

  const body = document.createElement('div');
  body.className = 'tbw-body';
  const messages = document.createElement('div');
  messages.className = 'tbw-messages';
  const inputWrap = document.createElement('div');
  inputWrap.className = 'tbw-input';
  const input = document.createElement('input');
  input.placeholder = 'Typ je bericht…';
  const send = document.createElement('button');
  send.textContent = 'Stuur';
  inputWrap.append(input, send);

  const voiceBar = document.createElement('div');
  voiceBar.className = 'tbw-voice';
  const voiceBtn = document.createElement('button');
  voiceBtn.textContent = 'Houd ingedrukt om te spreken (TODO)';
  voiceBar.appendChild(voiceBtn);

  body.append(messages);
  if (mode === 'chat' || mode === 'both') body.append(inputWrap);
  if (mode === 'voice' || mode === 'both') body.append(voiceBar);

  panel.append(header, body);
  root.append(button, panel);
  shadow.append(style, root);
  container.appendChild(host);

  function toggle(open?: boolean) {
    const willOpen = open ?? !panel.classList.contains('open');
    panel.classList.toggle('open', willOpen);
  }

  button.addEventListener('click', () => toggle());
  send.addEventListener('click', () => {
    const text = input.value.trim();
    if (!text) return;
    input.value = '';

    const userMsg = document.createElement('div');
    userMsg.className = 'tbw-msg user';
    userMsg.textContent = text;
    messages.appendChild(userMsg);
    messages.scrollTop = messages.scrollHeight;

    // Placeholder: call backend to get token and then send to ElevenLabs Agent
    void fetch(`/api/token${opts.agentId ? `?agentId=${encodeURIComponent(opts.agentId)}` : ''}`)
      .then(r => r.json())
      .then(() => {
        const bot = document.createElement('div');
        bot.className = 'tbw-msg';
        bot.textContent = 'Antwoord van agent (TODO integratie met ElevenLabs)';
        messages.appendChild(bot);
        messages.scrollTop = messages.scrollHeight;
      })
      .catch(() => {
        const err = document.createElement('div');
        err.className = 'tbw-msg';
        err.textContent = 'Fout bij ophalen token';
        messages.appendChild(err);
      });
  });

  // Voice placeholders
  let speaking = false;
  const startSpeak = () => { speaking = true; voiceBtn.textContent = 'Luisteren… (loslaten om te stoppen)'; };
  const stopSpeak = () => { speaking = false; voiceBtn.textContent = 'Houd ingedrukt om te spreken (TODO)'; };
  voiceBtn.addEventListener('mousedown', startSpeak);
  voiceBtn.addEventListener('mouseup', stopSpeak);
  voiceBtn.addEventListener('mouseleave', () => { if (speaking) stopSpeak(); });
  voiceBtn.addEventListener('touchstart', (e) => { e.preventDefault(); startSpeak(); });
  voiceBtn.addEventListener('touchend', (e) => { e.preventDefault(); stopSpeak(); });

  return {
    open: () => toggle(true),
    close: () => toggle(false),
    destroy: () => host.remove()
  };
}
