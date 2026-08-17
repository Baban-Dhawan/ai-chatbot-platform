(function () {
  function initWidget() {
    const scriptTag =
      document.currentScript ||
      document.querySelector('script[data-bot-id]');

    if (!scriptTag) return;
    const botId = scriptTag.getAttribute('data-bot-id');
    if (!botId) return;

    const baseUrl = new URL(scriptTag.src).origin;

    const existingContainer = document.getElementById(`ilf-widget-container-${botId}`);
    if (existingContainer) existingContainer.remove();

    const existingStyle = document.getElementById(`ilf-custom-style-${botId}`);
    if (existingStyle) existingStyle.remove();

    fetch(`${baseUrl}/api/bot?botId=${botId}&t=${Date.now()}`)
      .then((res) => res.json())
      .then((config) => {
        if (!config || config.botActive === false) return;

        const themeColor = config.themeColor || '#4F46E5';
        const textColor = config.textColor || '#1E293B';
        const bgColor = config.bgColor || '#FFFFFF';
        const position = config.position || 'bottom-right';
        const padding = config.padding ? `${config.padding}px` : '16px';
        const iconPadding = config.iconPadding ? `${config.iconPadding}px` : '12px';
        const customCss = config.customCss || '';
        const welcomeMessage = config.welcomeMessage || 'Hello! How can I help you?';
        const quickOptions = config.quickOptions || [];
        const leadCaptureEnabled = !!config.leadCaptureEnabled;
        const leadCapturePrompt =
          config.leadCapturePrompt || "Want us to follow up? Leave your details and we'll get back to you.";
        const leadCaptureTriggerCount = Number(config.leadCaptureTriggerCount) || 0;
        const sessionTimeoutMinutes = Number(config.sessionTimeout) || 30;

        // Check if options are present to initially disable input fields
        const hasOptions = quickOptions.length > 0;

        let posStyles = 'bottom: 24px; right: 24px; flex-direction: column; align-items: flex-end;';
        if (position === 'bottom-left') posStyles = 'bottom: 24px; left: 24px; flex-direction: column; align-items: flex-start;';
        if (position === 'top-right') posStyles = 'top: 24px; right: 24px; flex-direction: column-reverse; align-items: flex-end;';
        if (position === 'top-left') posStyles = 'top: 24px; left: 24px; flex-direction: column-reverse; align-items: flex-start;';

        const styleElement = document.createElement('style');
        styleElement.id = `ilf-custom-style-${botId}`;
        styleElement.innerHTML = `
          .ilf-widget-wrapper {
            position: fixed !important;
            z-index: 999999 !important;
            display: flex !important;
            gap: 12px;
            ${posStyles}
            font-family: system-ui, -apple-system, sans-serif;
          }

          .ilf-trigger-btn {
            background-color: ${themeColor} !important;
            padding: ${iconPadding} !important;
            border-radius: 50% !important;
            box-shadow: 0 4px 14px rgba(0,0,0,0.2) !important;
            cursor: pointer !important;
            border: none !important;
            outline: none !important;
            display: flex !important;
            align-items: center !important;
            justify-content: center !important;
            width: 48px;
            height: 48px;
            flex-shrink: 0;
          }

          .ilf-chat-window {
            display: none;
            flex-direction: column;
            width: 340px;
            height: 460px;
            background-color: ${bgColor} !important;
            color: ${textColor} !important;
            padding: ${padding} !important;
            border-radius: 16px !important;
            box-shadow: 0 10px 25px rgba(0,0,0,0.18) !important;
            border: 1px solid rgba(0,0,0,0.08) !important;
            overflow: hidden;
            box-sizing: border-box;
          }

          .ilf-chat-window.open {
            display: flex !important;
          }

          .ilf-chat-header {
            background-color: ${themeColor} !important;
            color: #FFFFFF !important;
            padding: 12px 16px;
            border-radius: 10px 10px 0 0;
            font-weight: 600;
            font-size: 14px;
            display: flex;
            justify-content: space-between;
            align-items: center;
          }

          .ilf-header-actions {
            display: flex;
            align-items: center;
            gap: 8px;
          }

          .ilf-lead-btn {
            background: rgba(255,255,255,0.18);
            border: none;
            color: #fff;
            cursor: pointer;
            font-size: 11px;
            font-weight: 600;
            padding: 4px 8px;
            border-radius: 12px;
            transition: background 0.15s;
          }

          .ilf-lead-btn:hover {
            background: rgba(255,255,255,0.3);
          }

          .ilf-lead-form {
            background: rgba(0,0,0,0.03);
            border: 1px solid rgba(0,0,0,0.08);
            border-radius: 10px;
            padding: 12px;
            margin-bottom: 10px;
            display: flex;
            flex-direction: column;
            gap: 8px;
          }

          .ilf-lead-form p {
            margin: 0 0 4px 0;
            font-size: 12.5px;
            color: ${textColor};
          }

          .ilf-lead-input, .ilf-lead-textarea {
            padding: 7px 9px;
            border: 1px solid #ddd;
            border-radius: 6px;
            outline: none;
            font-size: 12.5px;
            color: #333;
            font-family: inherit;
          }

          .ilf-lead-textarea {
            resize: vertical;
            min-height: 44px;
          }

          .ilf-lead-input:focus, .ilf-lead-textarea:focus {
            border-color: ${themeColor};
          }

          .ilf-lead-submit {
            background: ${themeColor};
            color: #fff;
            border: none;
            padding: 8px 12px;
            border-radius: 6px;
            cursor: pointer;
            font-size: 12px;
            font-weight: 600;
          }

          .ilf-lead-submit:disabled {
            opacity: 0.6;
            cursor: not-allowed;
          }

          .ilf-lead-cancel {
            background: none;
            border: none;
            color: #94a3b8;
            font-size: 11px;
            cursor: pointer;
            text-align: center;
          }

          .ilf-msg-user {
            background: ${themeColor};
            color: #ffffff;
            padding: 8px 12px;
            border-radius: 12px 12px 0px 12px;
            margin-bottom: 8px;
            max-width: 80%;
            margin-left: auto;
            word-break: break-word;
            font-size: 13px;
          }

          .ilf-msg-bot {
            background: rgba(0,0,0,0.05);
            color: ${textColor};
            padding: 8px 12px;
            border-radius: 12px 12px 12px 0px;
            margin-bottom: 8px;
            max-width: 88%;
            word-break: break-word;
            font-size: 13px;
            line-height: 1.45;
          }

          .ilf-msg-bot p { margin: 0 0 6px 0; }
          .ilf-msg-bot p:last-child { margin-bottom: 0; }
          .ilf-msg-bot strong { font-weight: 700; }
          .ilf-msg-bot ul, .ilf-msg-bot ol {
            margin: 0 0 6px 0;
            padding-left: 18px;
          }
          .ilf-msg-bot li { margin-bottom: 2px; }

          .ilf-reply-options {
            display: flex;
            flex-direction: column;
            gap: 6px;
            margin: 2px 0 10px 0;
          }

          .ilf-option-btn {
            background: #ffffff;
            border: 1px solid ${themeColor};
            color: ${themeColor};
            padding: 6px 12px;
            border-radius: 16px;
            font-size: 12px;
            cursor: pointer;
            transition: all 0.2s;
            text-align: left;
          }

          .ilf-option-btn:hover:not(:disabled) {
            background: ${themeColor};
            color: #ffffff;
          }

          .ilf-option-btn:disabled {
            opacity: 0.5;
            cursor: not-allowed;
          }

          .ilf-input-field:disabled,
          .ilf-send-btn:disabled {
            opacity: 0.5 !important;
            cursor: not-allowed !important;
          }

          ${customCss}
        `;
        document.head.appendChild(styleElement);

        // --- Lightweight markdown rendering (bold + lists + paragraphs) ---
        // Escapes HTML first so AI-generated text can never inject markup,
        // then applies a small, fixed whitelist of formatting conversions.
        function escapeHtml(str) {
          const div = document.createElement('div');
          div.textContent = str;
          return div.innerHTML;
        }

        function formatMessage(raw) {
          let html = escapeHtml(raw);
          html = html.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');

          const lines = html.split('\n');
          let out = '';
          let listBuffer = [];
          let listType = null;

          function flushList() {
            if (listBuffer.length) {
              out += `<${listType}>` + listBuffer.map((li) => `<li>${li}</li>`).join('') + `</${listType}>`;
              listBuffer = [];
              listType = null;
            }
          }

          lines.forEach((line) => {
            const trimmed = line.trim();
            const bulletMatch = trimmed.match(/^[-*]\s+(.*)/);
            const numberedMatch = trimmed.match(/^\d+[.)]\s+(.*)/);

            if (bulletMatch) {
              if (listType !== 'ul') { flushList(); listType = 'ul'; }
              listBuffer.push(bulletMatch[1]);
            } else if (numberedMatch) {
              if (listType !== 'ol') { flushList(); listType = 'ol'; }
              listBuffer.push(numberedMatch[1]);
            } else {
              flushList();
              if (trimmed !== '') {
                out += `<p>${trimmed}</p>`;
              }
            }
          });
          flushList();

          return out || `<p>${html}</p>`;
        }

        // --- Chat persistence across page refresh ---
        // Stored per bot in localStorage. A conversation stays valid until
        // sessionTimeoutMinutes of inactivity passes, matching the bot's
        // configured "Session Timeout" setting — after that, it starts fresh.
        const STORAGE_KEY = `ilf_chat_${botId}`;

        function loadStoredState() {
          try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (!raw) return null;
            const parsed = JSON.parse(raw);
            const ageMs = Date.now() - (parsed.lastActivity || 0);
            if (ageMs > sessionTimeoutMinutes * 60 * 1000) {
              localStorage.removeItem(STORAGE_KEY);
              return null;
            }
            return parsed;
          } catch (err) {
            return null;
          }
        }

        function saveState() {
          try {
            localStorage.setItem(
              STORAGE_KEY,
              JSON.stringify({
                messages: state.messages,
                visitorMessageCount: state.visitorMessageCount,
                leadPromptResolved: state.leadPromptResolved,
                lastActivity: Date.now(),
              })
            );
          } catch (err) {
            // localStorage unavailable (private browsing, quota, etc.) — chat
            // still works, it just won't persist across a refresh.
          }
        }

        const restored = loadStoredState();
        const isFreshSession = !restored;

        const state = {
          messages: restored ? restored.messages : [{ role: 'bot', text: welcomeMessage }],
          visitorMessageCount: restored ? restored.visitorMessageCount : 0,
          leadPromptResolved: restored ? restored.leadPromptResolved : false,
        };

        const container = document.createElement('div');
        container.id = `ilf-widget-container-${botId}`;
        container.className = 'ilf-widget-wrapper';

        container.innerHTML = `
          <div id="ilf-chat-box-${botId}" class="ilf-chat-window">
            <div class="ilf-chat-header">
              <span>${config.botName || 'Chat Assistant'}</span>
              <div class="ilf-header-actions">
                ${leadCaptureEnabled ? `<button id="ilf-lead-trigger-${botId}" class="ilf-lead-btn" type="button">Contact Us</button>` : ''}
                <button id="ilf-close-${botId}" style="background:none;border:none;color:#fff;cursor:pointer;font-size:16px;">✕</button>
              </div>
            </div>
            <div style="flex: 1; padding: 12px; overflow-y: auto;" id="ilf-messages-${botId}"></div>
            <div style="padding: 10px; border-top: 1px solid rgba(0,0,0,0.08); display: flex; gap: 6px; background: #fff;">
              <input 
                type="text" 
                id="ilf-input-${botId}" 
                class="ilf-input-field"
                placeholder="Type a message..." 
                style="flex:1; padding: 8px 10px; border: 1px solid #ddd; border-radius: 6px; outline: none; font-size: 13px; color: #333;" 
              />
              <button 
                id="ilf-send-${botId}" 
                class="ilf-send-btn"
                style="background: ${themeColor}; color: #fff; border: none; padding: 8px 12px; border-radius: 6px; cursor: pointer; font-size: 12px; font-weight: 600;"
              >
                Send
              </button>
            </div>
          </div>

          <button id="ilf-trigger-${botId}" class="ilf-trigger-btn" title="Open Chat">
            <svg id="ilf-icon-chat-${botId}" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="2">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
            </svg>
            <span id="ilf-icon-close-${botId}" style="display:none; color:#ffffff; font-size:20px; font-weight:bold;">✕</span>
          </button>
        `;

        document.body.appendChild(container);

        // Bind Elements
        const chatBox = document.getElementById(`ilf-chat-box-${botId}`);
        const triggerBtn = document.getElementById(`ilf-trigger-${botId}`);
        const closeBtn = document.getElementById(`ilf-close-${botId}`);
        const sendBtn = document.getElementById(`ilf-send-${botId}`);
        const inputField = document.getElementById(`ilf-input-${botId}`);
        const messagesContainer = document.getElementById(`ilf-messages-${botId}`);
        const chatIcon = document.getElementById(`ilf-icon-chat-${botId}`);
        const closeIcon = document.getElementById(`ilf-icon-close-${botId}`);

        function toggleChat() {
          const isOpen = chatBox.classList.toggle('open');
          chatIcon.style.display = isOpen ? 'none' : 'block';
          closeIcon.style.display = isOpen ? 'block' : 'none';
        }

        triggerBtn.addEventListener('click', toggleChat);
        closeBtn.addEventListener('click', toggleChat);

        // --- Rendering ---
        function renderBotMessage(text, options, clickable) {
          const wrap = document.createElement('div');

          const bubble = document.createElement('div');
          bubble.className = 'ilf-msg-bot';
          bubble.innerHTML = formatMessage(text);
          wrap.appendChild(bubble);

          if (options && options.length && clickable) {
            const optWrap = document.createElement('div');
            optWrap.className = 'ilf-reply-options';
            options.forEach((opt) => {
              const btn = document.createElement('button');
              btn.className = 'ilf-option-btn';
              btn.type = 'button';
              btn.textContent = opt;
              btn.addEventListener('click', () => {
                Array.from(optWrap.querySelectorAll('button')).forEach((b) => (b.disabled = true));
                sendMessage(opt);
              });
              optWrap.appendChild(btn);
            });
            wrap.appendChild(optWrap);
          }

          messagesContainer.appendChild(wrap);
        }

        function renderUserMessage(text) {
          const el = document.createElement('div');
          el.className = 'ilf-msg-user';
          el.textContent = text;
          messagesContainer.appendChild(el);
        }

        // Render full stored/initial history. Only the LAST bot message's
        // options (if any) are rendered as clickable — earlier ones have
        // already been acted on or superseded by the conversation moving on.
        state.messages.forEach((msg, i) => {
          const isLast = i === state.messages.length - 1;
          if (msg.role === 'user') {
            renderUserMessage(msg.text);
          } else {
            renderBotMessage(msg.text, msg.options, isLast);
          }
        });

        // Static quick-options FAQ shortcuts — only shown at the very start
        // of a brand new conversation (not restored from a previous visit).
        if (isFreshSession && hasOptions) {
          const allOptions = [...quickOptions, { label: 'Something else', answer: 'custom' }];
          const optBox = document.createElement('div');
          optBox.id = `ilf-options-container-${botId}`;
          optBox.style.cssText = 'display: flex; flex-direction: column; gap: 6px; margin-bottom: 12px;';
          allOptions.forEach((opt) => {
            const btn = document.createElement('button');
            btn.className = 'ilf-option-btn';
            btn.textContent = opt.label;
            btn.setAttribute('data-answer', opt.answer);
            optBox.appendChild(btn);
          });
          messagesContainer.appendChild(optBox);

          Array.from(optBox.querySelectorAll('.ilf-option-btn')).forEach((btn) => {
            btn.addEventListener('click', () => {
              const label = btn.textContent;
              const answer = btn.getAttribute('data-answer');

              renderUserMessage(label);
              state.messages.push({ role: 'user', text: label });
              saveState();

              if (answer === 'custom') {
                optBox.style.display = 'none';
                inputField.focus();
                setTimeout(() => {
                  const followUp = 'How can I help you today? Please type your request below.';
                  renderBotMessage(followUp, [], false);
                  state.messages.push({ role: 'bot', text: followUp });
                  saveState();
                  messagesContainer.scrollTop = messagesContainer.scrollHeight;
                }, 300);
              } else {
                Array.from(optBox.querySelectorAll('button')).forEach((b) => (b.disabled = true));
                setTimeout(() => {
                  renderBotMessage(answer, [], false);
                  state.messages.push({ role: 'bot', text: answer });
                  saveState();
                  messagesContainer.scrollTop = messagesContainer.scrollHeight;
                }, 300);
              }
              messagesContainer.scrollTop = messagesContainer.scrollHeight;
            });
          });
        }

        messagesContainer.scrollTop = messagesContainer.scrollHeight;

        // --- Lead Capture ---
        function formatPhoneAsTyped(value) {
          const cleaned = value.replace(/[^\d+]/g, '');
          if (cleaned.startsWith('+') && !cleaned.startsWith('+1')) {
            // International (non-US): keep a leading + and raw digits, minimal formatting.
            return cleaned;
          }
          const digits = cleaned.replace(/\+/g, '');
          if (digits.length <= 3) return digits;
          if (digits.length <= 6) return `(${digits.slice(0, 3)}) ${digits.slice(3)}`;
          return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6, 10)}`;
        }

        function showLeadForm() {
          if (state.leadPromptResolved || !leadCaptureEnabled) return;
          if (document.getElementById(`ilf-lead-form-${botId}`)) return;

          const formWrapper = document.createElement('div');
          formWrapper.className = 'ilf-lead-form';
          formWrapper.id = `ilf-lead-form-${botId}`;
          formWrapper.innerHTML = `
            <p>${escapeHtml(leadCapturePrompt)}</p>
            <input type="text" class="ilf-lead-input" id="ilf-lead-name-${botId}" placeholder="Your name" />
            <input type="email" class="ilf-lead-input" id="ilf-lead-email-${botId}" placeholder="Your email" />
            <input type="tel" class="ilf-lead-input" id="ilf-lead-phone-${botId}" placeholder="Phone, e.g. +1 (555) 123-4567 (optional)" />
            <textarea class="ilf-lead-textarea" id="ilf-lead-message-${botId}" placeholder="Anything else we should know? (optional)" rows="2"></textarea>
            <button type="button" class="ilf-lead-submit" id="ilf-lead-submit-${botId}">Send</button>
            <button type="button" class="ilf-lead-cancel" id="ilf-lead-cancel-${botId}">No thanks</button>
          `;
          messagesContainer.appendChild(formWrapper);
          messagesContainer.scrollTop = messagesContainer.scrollHeight;

          const nameInput = document.getElementById(`ilf-lead-name-${botId}`);
          const emailInput = document.getElementById(`ilf-lead-email-${botId}`);
          const phoneInput = document.getElementById(`ilf-lead-phone-${botId}`);
          const messageInput = document.getElementById(`ilf-lead-message-${botId}`);
          const submitBtn = document.getElementById(`ilf-lead-submit-${botId}`);
          const cancelBtn = document.getElementById(`ilf-lead-cancel-${botId}`);

          phoneInput.addEventListener('input', (e) => {
            const cursorAtEnd = e.target.selectionStart === e.target.value.length;
            e.target.value = formatPhoneAsTyped(e.target.value);
            if (cursorAtEnd) e.target.setSelectionRange(e.target.value.length, e.target.value.length);
          });

          cancelBtn.addEventListener('click', () => {
            formWrapper.remove();
            state.leadPromptResolved = true;
            saveState();
          });

          submitBtn.addEventListener('click', async () => {
            const name = nameInput.value.trim();
            const email = emailInput.value.trim();
            const phone = phoneInput.value.trim();
            const message = messageInput.value.trim();

            if (!name || !email) {
              alert('Please enter your name and email.');
              return;
            }

            submitBtn.disabled = true;
            submitBtn.textContent = 'Sending...';

            try {
              const res = await fetch(`${baseUrl}/api/leads`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  botId: botId,
                  name: name,
                  email: email,
                  phone: phone || undefined,
                  message: message || undefined,
                  sourceUrl: window.location.href,
                }),
              });

              if (res.ok) {
                state.leadPromptResolved = true;
                saveState();
                formWrapper.innerHTML = `<p>Thanks, ${escapeHtml(name)}! We'll be in touch soon.</p>`;
              } else {
                const data = await res.json().catch(() => ({}));
                alert(data.error || 'Could not submit — please try again.');
                submitBtn.disabled = false;
                submitBtn.textContent = 'Send';
              }
            } catch (err) {
              alert('Network error — please try again.');
              submitBtn.disabled = false;
              submitBtn.textContent = 'Send';
            }

            messagesContainer.scrollTop = messagesContainer.scrollHeight;
          });
        }

        if (leadCaptureEnabled) {
          const leadTriggerBtn = document.getElementById(`ilf-lead-trigger-${botId}`);
          if (leadTriggerBtn) {
            leadTriggerBtn.addEventListener('click', showLeadForm);
          }
        }

        // --- Sending messages ---
        async function sendMessage(presetText) {
          const text = presetText !== undefined ? presetText : inputField.value.trim();
          if (!text) return;

          const optBox = document.getElementById(`ilf-options-container-${botId}`);
          if (optBox) optBox.style.display = 'none';

          renderUserMessage(text);
          state.messages.push({ role: 'user', text });
          state.visitorMessageCount += 1;
          saveState();

          if (presetText === undefined) inputField.value = '';
          messagesContainer.scrollTop = messagesContainer.scrollHeight;

          const loadingMsg = document.createElement('div');
          loadingMsg.className = 'ilf-msg-bot';
          loadingMsg.textContent = 'Thinking...';
          messagesContainer.appendChild(loadingMsg);
          messagesContainer.scrollTop = messagesContainer.scrollHeight;

          // Last few turns, sent so the AI has conversational context.
          const history = state.messages
            .slice(0, -1)
            .slice(-8)
            .map((m) => ({ role: m.role === 'user' ? 'user' : 'assistant', content: m.text }));

          let replyText = 'Sorry, something went wrong processing your request.';
          let replyOptions = [];

          try {
            const res = await fetch(`${baseUrl}/api/chat`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                botId: botId,
                message: text,
                history: history,
              }),
            });

            const data = await res.json();
            replyText = data.reply || data.error || replyText;
            replyOptions = Array.isArray(data.options) ? data.options : [];
          } catch (err) {
            replyText = 'Network error. Could not reach AI engine.';
          }

          loadingMsg.remove();
          renderBotMessage(replyText, replyOptions, true);
          state.messages.push({ role: 'bot', text: replyText, options: replyOptions });
          saveState();
          messagesContainer.scrollTop = messagesContainer.scrollHeight;

          if (
            leadCaptureEnabled &&
            leadCaptureTriggerCount > 0 &&
            state.visitorMessageCount >= leadCaptureTriggerCount
          ) {
            showLeadForm();
          }
        }

        sendBtn.addEventListener('click', () => sendMessage());
        inputField.addEventListener('keydown', (e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            sendMessage();
          }
        });
      });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initWidget);
  } else {
    initWidget();
  }
})();