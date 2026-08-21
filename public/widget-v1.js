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
        const preChatFormEnabled = !!config.preChatFormEnabled;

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

          .ilf-header-brand {
            display: flex;
            align-items: center;
            gap: 8px;
            min-width: 0;
          }

          .ilf-header-brand img {
            width: 22px;
            height: 22px;
            border-radius: 6px;
            object-fit: cover;
            flex-shrink: 0;
          }

          .ilf-header-brand span {
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
          }

          .ilf-header-actions {
            display: flex;
            align-items: center;
            gap: 4px;
            position: relative;
          }

          .ilf-icon-btn {
            background: none;
            border: none;
            color: #fff;
            cursor: pointer;
            font-size: 15px;
            padding: 4px 6px;
            line-height: 1;
            border-radius: 6px;
            transition: background 0.15s;
          }

          .ilf-icon-btn:hover {
            background: rgba(255,255,255,0.18);
          }

          .ilf-menu-dropdown {
            position: absolute;
            top: 100%;
            right: 0;
            margin-top: 6px;
            background: #fff;
            color: #1e293b;
            border-radius: 10px;
            box-shadow: 0 8px 24px rgba(0,0,0,0.18);
            border: 1px solid rgba(0,0,0,0.06);
            min-width: 170px;
            overflow: hidden;
            z-index: 10;
            display: none;
          }

          .ilf-menu-dropdown.open {
            display: block;
          }

          .ilf-menu-item {
            display: block;
            width: 100%;
            text-align: left;
            background: none;
            border: none;
            padding: 10px 14px;
            font-size: 12.5px;
            font-weight: 500;
            color: #1e293b;
            cursor: pointer;
          }

          .ilf-menu-item:hover {
            background: #f1f5f9;
          }

          .ilf-menu-item + .ilf-menu-item {
            border-top: 1px solid #f1f5f9;
          }

          .ilf-widget-wrapper.ilf-expanded .ilf-chat-window {
            position: fixed !important;
            top: 50% !important;
            left: 50% !important;
            bottom: auto !important;
            right: auto !important;
            transform: translate(-50%, -50%);
            width: min(760px, 94vw) !important;
            height: min(620px, 82vh) !important;
            max-height: 660px;
          }

          .ilf-expand-backdrop {
            position: fixed;
            inset: 0;
            background: rgba(0,0,0,0.35);
            z-index: 999998;
            display: none;
          }

          .ilf-widget-wrapper.ilf-expanded .ilf-expand-backdrop {
            display: block;
          }

          .ilf-pre-chat-form {
            display: flex;
            flex-direction: column;
            gap: 10px;
            padding: 4px 2px 12px 2px;
          }

          .ilf-pre-chat-form p {
            margin: 0 0 2px 0;
            font-size: 13px;
            color: ${textColor};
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
          .ilf-inline-link {
            color: ${themeColor} !important;
            font-weight: 600 !important;
            text-decoration: underline !important;
            word-break: break-word;
          }
          .ilf-msg-bot ul, .ilf-msg-bot ol {
            margin: 0 0 6px 0 !important;
            padding-left: 20px !important;
          }
          .ilf-msg-bot ul {
            list-style-type: disc !important;
          }
          .ilf-msg-bot ol {
            list-style-type: decimal !important;
          }
          .ilf-msg-bot li {
            display: list-item !important;
            list-style-position: outside !important;
            margin-bottom: 2px !important;
          }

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

          .ilf-end-btn {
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
          .ilf-end-btn:hover { background: rgba(255,255,255,0.3); }

          .ilf-ended-block {
            text-align: center;
            margin: 10px 0 4px 0;
          }
          .ilf-ended-block p {
            font-size: 11.5px;
            color: #94a3b8;
            margin: 0 0 8px 0;
          }
          .ilf-restart-btn {
            background: ${themeColor};
            color: #fff;
            border: none;
            padding: 7px 14px;
            border-radius: 16px;
            font-size: 12px;
            font-weight: 600;
            cursor: pointer;
          }

          /* --- Rich cards: product / recipe / blog pages, and video banners --- */
          .ilf-cards-single {
            margin: 4px 0 10px 0;
          }
          .ilf-cards-slider {
            display: flex;
            gap: 8px;
            overflow-x: auto;
            scroll-snap-type: x proximity;
            margin: 4px 0 10px 0;
            padding-bottom: 4px;
            -webkit-overflow-scrolling: touch;
          }
          .ilf-cards-slider::-webkit-scrollbar { height: 5px; }
          .ilf-cards-slider::-webkit-scrollbar-thumb { background: rgba(0,0,0,0.15); border-radius: 4px; }

          .ilf-card {
            display: block;
            text-decoration: none;
            background: #fff;
            border: 1px solid rgba(0,0,0,0.08);
            border-radius: 10px;
            overflow: hidden;
            cursor: pointer;
            flex-shrink: 0;
            scroll-snap-align: start;
          }
          .ilf-cards-single .ilf-card { width: 100%; }
          .ilf-cards-slider .ilf-card { width: 148px; }

          .ilf-card-img-wrap {
            position: relative;
            width: 100%;
            aspect-ratio: 4 / 3;
            background: #eef0f4;
            display: flex;
            align-items: center;
            justify-content: center;
          }
          /* Site-logo fallback (used when there's no page preview image)
             is shown smaller and inset so it doesn't look like a broken image. */
          .ilf-card-img-wrap.ilf-card-logo-fallback img {
            width: 40% !important;
            height: 40% !important;
            object-fit: contain !important;
          }
          .ilf-card-img-wrap img {
            width: 100%;
            height: 100%;
            object-fit: cover;
            display: block;
          }
          .ilf-card-title {
            font-size: 11.5px;
            font-weight: 600;
            color: ${textColor};
            padding: 7px 9px;
            line-height: 1.3;
          }

          /* Video banner uses a wider 16:9 image with a centered play icon */
          .ilf-card-video .ilf-card-img-wrap { aspect-ratio: 16 / 9; }
          .ilf-cards-slider .ilf-card-video { width: 200px; }
          .ilf-play-overlay {
            position: absolute;
            inset: 0;
            display: flex;
            align-items: center;
            justify-content: center;
            background: rgba(0,0,0,0.25);
          }
          .ilf-play-overlay svg { width: 40px; height: 40px; }

          .ilf-video-modal-backdrop {
            position: fixed;
            inset: 0;
            background: rgba(0,0,0,0.75);
            z-index: 9999999;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 24px;
          }
          .ilf-video-modal {
            position: relative;
            width: 100%;
            max-width: 640px;
            aspect-ratio: 16 / 9;
            background: #000;
            border-radius: 10px;
            overflow: hidden;
          }
          .ilf-video-modal iframe,
          .ilf-video-modal video {
            width: 100%;
            height: 100%;
            border: none;
            display: block;
          }
          .ilf-video-modal-close {
            position: absolute;
            top: -34px;
            right: 0;
            background: none;
            border: none;
            color: #fff;
            font-size: 22px;
            cursor: pointer;
            line-height: 1;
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

        // Turns bare phone numbers, email addresses, and raw URLs found in
        // message text into real clickable links (tel: / mailto: / http(s):).
        // Markdown-style [Title](url) links are already stripped server-side
        // into rich cards, so this only needs to catch plain text mentions
        // like "call us at (555) 123-4567" or "email info@example.com".
        // A single combined regex + one replace() pass is used so matches
        // are found in the *original* text only — replacement HTML is never
        // rescanned, so an href can't accidentally get "re-linkified".
        const LINK_RE =
          /(https?:\/\/[^\s<]+)|([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})|(\+?\d[\d\-.\s()]{7,}\d)/g;

        function linkify(text) {
          return text.replace(LINK_RE, (match, url, email, phone) => {
            if (url) {
              // Keep trailing punctuation (e.g. a period ending the sentence)
              // outside the link.
              const trailMatch = url.match(/[).,!?]+$/);
              const trail = trailMatch ? trailMatch[0] : '';
              const clean = trail ? url.slice(0, -trail.length) : url;
              let label;
              try {
                label = new URL(clean).hostname.replace(/^www\./, '');
              } catch (err) {
                label = clean;
              }
              return `<a href="${clean}" target="_blank" rel="noopener noreferrer" class="ilf-inline-link">${label}</a>${trail}`;
            }
            if (email) {
              return `<a href="mailto:${email}" class="ilf-inline-link">${email}</a>`;
            }
            if (phone) {
              const digits = phone.replace(/[^\d+]/g, '');
              // Require at least 7 digits so we don't turn stray numbers
              // (prices, counts, dates) into fake phone links.
              if (digits.replace(/\D/g, '').length < 7) return match;
              return `<a href="tel:${digits}" class="ilf-inline-link">${phone.trim()}</a>`;
            }
            return match;
          });
        }

        function formatMessage(raw) {
          let html = escapeHtml(raw);
          html = html.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
          html = linkify(html);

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
            const bulletMatch = trimmed.match(/^[-*•+]\s+(.*)/);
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
                isOpen: state.isOpen,
                ended: state.ended,
                sessionId: state.sessionId,
                visitorIdentity: state.visitorIdentity,
                persistChat: state.persistChat,
                testingPromptAnswered: state.testingPromptAnswered,
                lastActivity: Date.now(),
              })
            );
          } catch (err) {
            // localStorage unavailable (private browsing, quota, etc.) — chat
            // still works, it just won't persist across a refresh.
          }
        }

        function createSessionId() {
          if (window.crypto && window.crypto.randomUUID) return window.crypto.randomUUID();
          return `sid_${Date.now()}_${Math.random().toString(36).slice(2)}`;
        }

        // Replaces the {name} placeholder in the welcome message with the
        // visitor's captured first name, or a friendly fallback if unknown.
        function substituteName(text) {
          const first = state.visitorIdentity && state.visitorIdentity.name
            ? state.visitorIdentity.name.trim().split(/\s+/)[0]
            : '';
          return text.replace(/\{name\}/g, first || 'there');
        }

        const restored = loadStoredState();
        const isFreshSession = !restored;

        const state = {
          messages: restored ? restored.messages : [{ role: 'bot', text: welcomeMessage, cards: [] }],
          visitorMessageCount: restored ? restored.visitorMessageCount : 0,
          leadPromptResolved: restored ? restored.leadPromptResolved : false,
          isOpen: restored ? !!restored.isOpen : false,
          ended: restored ? !!restored.ended : false,
          sessionId: restored && restored.sessionId ? restored.sessionId : createSessionId(),
          visitorIdentity: restored ? restored.visitorIdentity || null : null,
          persistChat: restored && typeof restored.persistChat === 'boolean' ? restored.persistChat : true,
          testingPromptAnswered: restored ? !!restored.testingPromptAnswered : false,
        };
        let sessionId = state.sessionId;

        // Apply the {name} substitution to a freshly-created welcome message
        // now that we know whether a visitor identity is already on file.
        if (isFreshSession) {
          state.messages[0].text = substituteName(state.messages[0].text);
        }

        const container = document.createElement('div');
        container.id = `ilf-widget-container-${botId}`;
        container.className = 'ilf-widget-wrapper';

        container.innerHTML = `
          <div id="ilf-expand-backdrop-${botId}" class="ilf-expand-backdrop"></div>
          <div id="ilf-chat-box-${botId}" class="ilf-chat-window">
            <div class="ilf-chat-header">
              <div class="ilf-header-brand">
                ${config.logoUrl ? `<img src="${config.logoUrl}" alt="" />` : ''}
                <span>${config.botName || 'Chat Assistant'}</span>
              </div>
              <div class="ilf-header-actions">
                <button id="ilf-menu-toggle-${botId}" class="ilf-icon-btn" type="button" title="More options">⋯</button>
                <button id="ilf-minimize-${botId}" class="ilf-icon-btn" type="button" title="Minimize">&#95;</button>
                <div id="ilf-menu-dropdown-${botId}" class="ilf-menu-dropdown">
                  <button id="ilf-menu-expand-${botId}" class="ilf-menu-item" type="button">Expand window</button>
                  <button id="ilf-menu-transcript-${botId}" class="ilf-menu-item" type="button">Download transcript</button>
                  <button id="ilf-menu-ticket-${botId}" class="ilf-menu-item" type="button">Open a ticket</button>
                  <button id="ilf-menu-end-${botId}" class="ilf-menu-item" type="button">End chat</button>
                </div>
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
        const minimizeBtn = document.getElementById(`ilf-minimize-${botId}`);
        const menuToggleBtn = document.getElementById(`ilf-menu-toggle-${botId}`);
        const menuDropdown = document.getElementById(`ilf-menu-dropdown-${botId}`);
        const menuExpandBtn = document.getElementById(`ilf-menu-expand-${botId}`);
        const menuTranscriptBtn = document.getElementById(`ilf-menu-transcript-${botId}`);
        const menuTicketBtn = document.getElementById(`ilf-menu-ticket-${botId}`);
        const menuEndBtn = document.getElementById(`ilf-menu-end-${botId}`);
        const sendBtn = document.getElementById(`ilf-send-${botId}`);
        const inputField = document.getElementById(`ilf-input-${botId}`);
        const messagesContainer = document.getElementById(`ilf-messages-${botId}`);
        const chatIcon = document.getElementById(`ilf-icon-chat-${botId}`);
        const closeIcon = document.getElementById(`ilf-icon-close-${botId}`);

        function setOpen(isOpen) {
          chatBox.classList.toggle('open', isOpen);
          chatIcon.style.display = isOpen ? 'none' : 'block';
          closeIcon.style.display = isOpen ? 'block' : 'none';
          state.isOpen = isOpen;
          saveState();
        }

        function toggleChat() {
          setOpen(!chatBox.classList.contains('open'));
        }

        triggerBtn.addEventListener('click', toggleChat);
        minimizeBtn.addEventListener('click', toggleChat);

        menuToggleBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          menuDropdown.classList.toggle('open');
        });
        document.addEventListener('click', (e) => {
          if (!menuDropdown.contains(e.target) && e.target !== menuToggleBtn) {
            menuDropdown.classList.remove('open');
          }
        });

        const expandBackdrop = document.getElementById(`ilf-expand-backdrop-${botId}`);

        function setExpanded(isExpanded) {
          container.classList.toggle('ilf-expanded', isExpanded);
          menuExpandBtn.textContent = isExpanded ? 'Collapse window' : 'Expand window';
        }
        setExpanded(false);

        menuExpandBtn.addEventListener('click', () => {
          menuDropdown.classList.remove('open');
          setExpanded(!container.classList.contains('ilf-expanded'));
        });

        expandBackdrop.addEventListener('click', () => setExpanded(false));

        // Reopen automatically if the visitor had it open before a page
        // refresh, or if this is a new tab of the same site (localStorage
        // is shared across tabs of the same origin).
        if (state.isOpen) setOpen(true);

        // Keep multiple simultaneously-open tabs of the same site in sync:
        // ending the chat or sending a message in one tab reflects in another.
        window.addEventListener('storage', (e) => {
          if (e.key !== STORAGE_KEY || !e.newValue) return;
          try {
            const updated = JSON.parse(e.newValue);
            if (typeof updated.isOpen === 'boolean' && updated.isOpen !== chatBox.classList.contains('open')) {
              setOpen(updated.isOpen);
            }
          } catch (err) {
            /* ignore malformed storage payloads */
          }
        });

        // --- Video modal: opens on card click, autoplays, and is fully torn
        // down on close so the video reliably stops (removing the iframe/
        // video element, not just hiding it, is what actually stops playback).
        function openVideoModal(card) {
          const backdrop = document.createElement('div');
          backdrop.className = 'ilf-video-modal-backdrop';

          const modal = document.createElement('div');
          modal.className = 'ilf-video-modal';

          const closeBtn = document.createElement('button');
          closeBtn.className = 'ilf-video-modal-close';
          closeBtn.type = 'button';
          closeBtn.setAttribute('aria-label', 'Close video');
          closeBtn.textContent = '✕';

          let player;
          if (/\.(mp4|webm|ogg)(\?|$)/i.test(card.embedUrl)) {
            player = document.createElement('video');
            player.src = card.embedUrl;
            player.controls = true;
            player.autoplay = true;
            player.playsInline = true;
          } else {
            player = document.createElement('iframe');
            player.src = card.embedUrl;
            player.allow = 'autoplay; encrypted-media; picture-in-picture';
            player.allowFullscreen = true;
          }

          modal.appendChild(closeBtn);
          modal.appendChild(player);
          backdrop.appendChild(modal);
          document.body.appendChild(backdrop);

          function close() {
            // Removing the element (rather than just hiding it) stops
            // playback immediately for both <iframe> (YouTube/Vimeo) and
            // <video>, since there's no longer a live media session.
            backdrop.remove();
          }

          closeBtn.addEventListener('click', close);
          backdrop.addEventListener('click', (e) => {
            if (e.target === backdrop) close();
          });
        }

        function playIconSvg() {
          return `<svg viewBox="0 0 24 24" fill="white"><circle cx="12" cy="12" r="11" fill="rgba(0,0,0,0.35)"/><path d="M10 8l6 4-6 4V8z" fill="white"/></svg>`;
        }

        // Site logo/favicon to fall back to when a card has no real preview
        // image (e.g. the page has no og:image tag) — avoids ever showing a
        // generic "broken image" placeholder icon.
        function siteLogoUrl(pageUrl) {
          try {
            const host = new URL(pageUrl).hostname;
            return `https://www.google.com/s2/favicons?sz=128&domain=${host}`;
          } catch (err) {
            return null;
          }
        }

        function buildCardEl(card) {
          const el = document.createElement(card.type === 'video' ? 'div' : 'a');
          el.className = card.type === 'video' ? 'ilf-card ilf-card-video' : 'ilf-card';

          if (card.type === 'page') {
            el.href = card.url;
            el.target = '_blank';
            el.rel = 'noopener noreferrer';
          }

          const imgWrap = document.createElement('div');
          imgWrap.className = 'ilf-card-img-wrap';

          const hasPreviewImage = !!card.image;
          const logoFallback = siteLogoUrl(card.url);
          const initialSrc = card.image || logoFallback;

          if (initialSrc) {
            const img = document.createElement('img');
            img.alt = card.title || '';
            img.loading = 'lazy';
            img.src = initialSrc;
            if (!hasPreviewImage) imgWrap.classList.add('ilf-card-logo-fallback');

            img.addEventListener('error', () => {
              // Real preview image failed to load — try the site logo once
              // before giving up. If that also fails, just remove the <img>
              // so the neutral background shows through instead of a
              // broken-image icon.
              if (hasPreviewImage && logoFallback && img.src !== logoFallback) {
                img.src = logoFallback;
                imgWrap.classList.add('ilf-card-logo-fallback');
              } else {
                img.remove();
              }
            });

            imgWrap.appendChild(img);
          }

          if (card.type === 'video') {
            const overlay = document.createElement('div');
            overlay.className = 'ilf-play-overlay';
            overlay.innerHTML = playIconSvg();
            imgWrap.appendChild(overlay);
            el.addEventListener('click', () => openVideoModal(card));
          }

          const titleEl = document.createElement('div');
          titleEl.className = 'ilf-card-title';
          titleEl.textContent = card.title || card.url;

          el.appendChild(imgWrap);
          el.appendChild(titleEl);
          return el;
        }

        // A single result renders as one normal-sized card; multiple results
        // (e.g. "show me Nino oven products") render as a horizontally
        // scrollable slider so the visitor can browse and pick one.
        function renderCards(cards) {
          if (!cards || !cards.length) return;
          const wrap = document.createElement('div');
          wrap.className = cards.length > 1 ? 'ilf-cards-slider' : 'ilf-cards-single';
          cards.forEach((card) => wrap.appendChild(buildCardEl(card)));
          messagesContainer.appendChild(wrap);
        }

        // --- Rendering ---
        function renderBotMessage(text, options, clickable, cards) {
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
                // Hide the whole options row the moment one is picked, so
                // the other choices disappear instead of just disabling.
                optWrap.style.display = 'none';
                if (isContactTrigger(opt)) {
                  renderUserMessage(opt);
                  showLeadForm();
                } else {
                  sendMessage(opt);
                }
              });
              optWrap.appendChild(btn);
            });
            wrap.appendChild(optWrap);
          }

          messagesContainer.appendChild(wrap);
          if (cards && cards.length) renderCards(cards);
        }

        function renderUserMessage(text) {
          const el = document.createElement('div');
          el.className = 'ilf-msg-user';
          el.textContent = text;
          messagesContainer.appendChild(el);
        }

        // Static quick-options FAQ shortcuts, shown at the start of a brand
        // new conversation. Pulled into its own function (rather than being
        // inline, one-time code) so it can be called again after "Start New
        // Chat" without a page reload.
        function renderQuickOptions() {
          if (!hasOptions) return;

          const existing = document.getElementById(`ilf-options-container-${botId}`);
          if (existing) existing.remove();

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

              // Hide the entire quick-options box the instant any option is
              // clicked, so the other choices are removed, not just disabled.
              optBox.style.display = 'none';

              renderUserMessage(label);
              state.messages.push({ role: 'user', text: label });
              saveState();

              if (isContactTrigger(label) || isContactTrigger(answer)) {
                showLeadForm();
              } else if (answer === 'custom') {
                inputField.focus();
                setTimeout(() => {
                  const followUp = 'How can I help you today? Please type your request below.';
                  renderBotMessage(followUp, [], false);
                  state.messages.push({ role: 'bot', text: followUp });
                  saveState();
                  messagesContainer.scrollTop = messagesContainer.scrollHeight;
                }, 300);
              } else {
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

        // Render full stored/initial history. Only the LAST bot message's
        // options (if any) are rendered as clickable — earlier ones have
        // already been acted on or superseded by the conversation moving on.
        function renderConversationHistory() {
          state.messages.forEach((msg, i) => {
            const isLast = i === state.messages.length - 1;
            if (msg.role === 'user') {
              renderUserMessage(msg.text);
            } else {
              renderBotMessage(msg.text, msg.options, isLast, msg.cards);
            }
          });

          if (state.ended) {
            renderEndedBlock();
          }

          // Static quick-options FAQ shortcuts — only shown at the very start
          // of a brand new conversation (not restored from a previous visit).
          if (isFreshSession && hasOptions) {
            renderQuickOptions();
          }

          messagesContainer.scrollTop = messagesContainer.scrollHeight;
        }

        // --- Pre-chat identity capture ---
        // When enabled, a brand-new visitor must provide name/email/phone
        // before the conversation begins — captured as a soft lead right
        // away (in case they abandon before finishing), and used to
        // personalize the welcome message via {name}.
        function renderPreChatForm() {
          const wrap = document.createElement('div');
          wrap.className = 'ilf-pre-chat-form';
          wrap.innerHTML = `
            <p>Before we get started, could you share a few details?</p>
            <input type="text" class="ilf-lead-input" id="ilf-pre-name-${botId}" placeholder="Your name" />
            <input type="email" class="ilf-lead-input" id="ilf-pre-email-${botId}" placeholder="Your email" />
            <input type="tel" class="ilf-lead-input" id="ilf-pre-phone-${botId}" placeholder="Phone, e.g. +1 (555) 123-4567" />
            <button type="button" class="ilf-lead-submit" id="ilf-pre-submit-${botId}">Start chat</button>
          `;
          messagesContainer.appendChild(wrap);

          const nameInput = document.getElementById(`ilf-pre-name-${botId}`);
          const emailInput = document.getElementById(`ilf-pre-email-${botId}`);
          const phoneInput = document.getElementById(`ilf-pre-phone-${botId}`);
          const submitBtn = document.getElementById(`ilf-pre-submit-${botId}`);

          phoneInput.addEventListener('input', (e) => {
            const atEnd = e.target.selectionStart === e.target.value.length;
            e.target.value = formatPhoneAsTyped(e.target.value);
            if (atEnd) e.target.setSelectionRange(e.target.value.length, e.target.value.length);
          });

          submitBtn.addEventListener('click', async () => {
            const name = nameInput.value.trim();
            const email = emailInput.value.trim();
            const phone = phoneInput.value.trim();

            if (!name || !email || !phone) {
              alert('Please fill in your name, email, and phone to continue.');
              return;
            }

            submitBtn.disabled = true;
            submitBtn.textContent = 'Starting...';

            state.visitorIdentity = { name, email, phone };
            state.messages[0].text = substituteName(welcomeMessage);
            saveState();

            // Best-effort soft-lead capture right away, so the contact info
            // is on file even if the visitor abandons the chat immediately
            // after. Never blocks the chat from starting.
            try {
              await fetch(`${baseUrl}/api/leads`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  botId,
                  name,
                  email,
                  phone,
                  message: '(Captured automatically when the visitor started a chat)',
                  sourceUrl: window.location.href,
                }),
              });
            } catch (err) {
              /* non-blocking */
            }

            wrap.remove();
            renderConversationHistory();
          });
        }

        const needsPreChatForm = preChatFormEnabled && !state.visitorIdentity;

        if (needsPreChatForm) {
          renderPreChatForm();
        } else {
          renderConversationHistory();
        }

        // --- End Chat + Transcript ---
        function renderEndedBlock() {
          if (document.getElementById(`ilf-ended-${botId}`)) return;
          const block = document.createElement('div');
          block.id = `ilf-ended-${botId}`;
          block.className = 'ilf-ended-block';
          block.innerHTML = `
            <p>This chat has ended.</p>
            <button id="ilf-restart-${botId}" type="button" class="ilf-restart-btn">Start New Chat</button>
          `;
          messagesContainer.appendChild(block);
          document.getElementById(`ilf-restart-${botId}`).addEventListener('click', restartChat);
          messagesContainer.scrollTop = messagesContainer.scrollHeight;
        }

        function buildTranscriptText() {
          const botLabel = config.botName || 'Assistant';
          const lines = state.messages.map((m) => {
            const speaker = m.role === 'user' ? 'You' : botLabel;
            let entry = `${speaker}: ${m.text}`;
            if (m.cards && m.cards.length) {
              entry += '\n' + m.cards.map((c) => `  \u2022 ${c.title}: ${c.url}`).join('\n');
            }
            return entry;
          });
          const header = `Chat Transcript \u2014 ${botLabel}\n${new Date().toLocaleString()}\n${'='.repeat(40)}\n\n`;
          return header + lines.join('\n\n') + '\n';
        }

        function downloadTranscript() {
          try {
            const blob = new Blob([buildTranscriptText()], { type: 'text/plain;charset=utf-8' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `chat-transcript-${botId}-${Date.now()}.txt`;
            document.body.appendChild(a);
            a.click();
            a.remove();
            setTimeout(() => URL.revokeObjectURL(url), 1000);
          } catch (err) {
            console.error('Transcript download failed:', err);
          }
        }

        function endChat() {
          if (state.ended) return;
          const proceed = confirm('Are you sure you want to end this chat?');
          if (!proceed) return;

          // Ask separately whether they actually want the transcript, and
          // only download it if they say yes — it's no longer automatic.
          const wantsTranscript = confirm('Would you like to download a transcript of this chat?');
          if (wantsTranscript) {
            downloadTranscript();
          }

          state.ended = true;
          saveState();

          inputField.disabled = true;
          sendBtn.disabled = true;
          menuEndBtn.disabled = true;
          menuTicketBtn.disabled = true;

          renderEndedBlock();
        }

        // Resets the widget back to a brand-new conversation, in place —
        // used by "Start New Chat" after a chat has ended.
        // Deliberately never calls location.reload(): the visitor stays on
        // the same page/queue, only the chat contents reset.
        function resetConversationState() {
          try {
            localStorage.removeItem(STORAGE_KEY);
          } catch (err) {
            /* ignore */
          }

          sessionId = createSessionId();
          state.sessionId = sessionId;
          state.messages = [{ role: 'bot', text: substituteName(welcomeMessage), cards: [] }];
          state.visitorMessageCount = 0;
          state.leadPromptResolved = false;
          state.ended = false;
          state.persistChat = true;
          state.testingPromptAnswered = false;

          // Wipe and rebuild the conversation area — this also removes the
          // "This chat has ended" block along with everything else.
          messagesContainer.innerHTML = '';
          renderBotMessage(state.messages[0].text, [], false, []);
          renderQuickOptions();
          messagesContainer.scrollTop = messagesContainer.scrollHeight;

          // Restore controls that get hidden/disabled once a chat ends.
          inputField.disabled = false;
          sendBtn.disabled = false;
          menuEndBtn.disabled = false;
          menuTicketBtn.disabled = false;

          saveState();
        }

        function restartChat() {
          resetConversationState();
        }

        menuEndBtn.addEventListener('click', () => {
          menuDropdown.classList.remove('open');
          endChat();
        });
        menuTranscriptBtn.addEventListener('click', () => {
          menuDropdown.classList.remove('open');
          downloadTranscript();
        });
        menuTicketBtn.addEventListener('click', () => {
          menuDropdown.classList.remove('open');
          showLeadForm();
        });

        if (state.ended) {
          inputField.disabled = true;
          sendBtn.disabled = true;
          menuEndBtn.disabled = true;
          menuTicketBtn.disabled = true;
        }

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
          if (state.leadPromptResolved) return;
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

        // --- Sending messages ---
        const TESTING_RE = /^(test|testing)([\s.!]+(test|testing))*[\s.!]*$/i;
        const CONTACT_RE = /contact\s*(us|support)|talk\s*to\s*(a\s*|our\s*)?(support|human|team|agent|someone)|speak\s*(to|with)\s*(a\s*|our\s*)?(support|human|team|agent|someone)|open\s*a\s*ticket|get\s*in\s*touch|customer\s*support/i;

        function isContactTrigger(text) {
          return !!text && CONTACT_RE.test(text);
        }

        async function sendMessage(presetText) {
          if (state.ended) return;
          const text = presetText !== undefined ? presetText : inputField.value.trim();
          if (!text) return;

          // Typing something like "contact support" directly opens the
          // ticket form instead of going to the AI.
          if (isContactTrigger(text)) {
            renderUserMessage(text);
            state.messages.push({ role: 'user', text });
            saveState();
            if (presetText === undefined) inputField.value = '';
            const optBox = document.getElementById(`ilf-options-container-${botId}`);
            if (optBox) optBox.style.display = 'none';
            showLeadForm();
            return;
          }

          // If the very first thing a visitor sends looks like a test
          // message ("test", "testing testing", etc.), ask once whether
          // this conversation should actually be saved before proceeding.
          const isFirstRealMessage = state.messages.filter((m) => m.role === 'user').length === 0;
          if (isFirstRealMessage && !state.testingPromptAnswered && TESTING_RE.test(text)) {
            state.testingPromptAnswered = true;
            saveState();

            const optBox = document.getElementById(`ilf-options-container-${botId}`);
            if (optBox) optBox.style.display = 'none';

            renderUserMessage(text);
            state.messages.push({ role: 'user', text });
            saveState();
            if (presetText === undefined) inputField.value = '';

            const askText = "Looks like you might just be testing things out — want me to save this conversation afterward?";
            const wrap = document.createElement('div');
            const bubble = document.createElement('div');
            bubble.className = 'ilf-msg-bot';
            bubble.innerHTML = formatMessage(askText);
            wrap.appendChild(bubble);

            const optWrap = document.createElement('div');
            optWrap.className = 'ilf-reply-options';
            ['Yes, save it', "No, don't save it"].forEach((label) => {
              const btn = document.createElement('button');
              btn.className = 'ilf-option-btn';
              btn.type = 'button';
              btn.textContent = label;
              btn.addEventListener('click', () => {
                optWrap.style.display = 'none';
                state.persistChat = label.startsWith('Yes');
                state.visitorMessageCount += 1;
                saveState();
                renderUserMessage(label);
                // Now actually process the original "testing" message as a
                // real chat turn, now that we know whether to persist it.
                sendMessageToApi(text);
              });
              optWrap.appendChild(btn);
            });
            wrap.appendChild(optWrap);
            messagesContainer.appendChild(wrap);
            messagesContainer.scrollTop = messagesContainer.scrollHeight;
            return;
          }

          renderUserMessage(text);
          state.messages.push({ role: 'user', text });
          state.visitorMessageCount += 1;
          saveState();

          if (presetText === undefined) inputField.value = '';
          messagesContainer.scrollTop = messagesContainer.scrollHeight;

          const optBox = document.getElementById(`ilf-options-container-${botId}`);
          if (optBox) optBox.style.display = 'none';

          await sendMessageToApi(text);
        }

        // Actually calls /api/chat and renders the reply. Split out from
        // sendMessage() so the "just testing?" flow can answer the prompt
        // first and then still get a real AI reply for the original message,
        // without re-triggering the testing check a second time.
        async function sendMessageToApi(text) {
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
          let replyCards = [];

          try {
            const res = await fetch(`${baseUrl}/api/chat`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                botId: botId,
                message: text,
                history: history,
                sessionId: state.sessionId,
                visitorName: state.visitorIdentity ? state.visitorIdentity.name : undefined,
                visitorEmail: state.visitorIdentity ? state.visitorIdentity.email : undefined,
                visitorPhone: state.visitorIdentity ? state.visitorIdentity.phone : undefined,
                persist: state.persistChat,
              }),
            });

            const data = await res.json();
            replyText = data.reply || data.error || replyText;
            replyOptions = Array.isArray(data.options) ? data.options : [];
            replyCards = Array.isArray(data.cards) ? data.cards : [];
          } catch (err) {
            replyText = 'Network error. Could not reach AI engine.';
          }

          loadingMsg.remove();
          renderBotMessage(replyText, replyOptions, true, replyCards);
          state.messages.push({ role: 'bot', text: replyText, options: replyOptions, cards: replyCards });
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