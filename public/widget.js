(function () {
  'use strict';

  function initWidget() {
    const scriptTag =
      document.currentScript ||
      document.querySelector('script[data-bot-id]');

    if (!scriptTag) {
      console.warn('[ILF Widget] Script tag not found.');
      return;
    }

    const botId = scriptTag.getAttribute('data-bot-id');

    if (!botId) {
      console.warn('[ILF Widget] data-bot-id is missing.');
      return;
    }

    let baseUrl;

    try {
      baseUrl = new URL(scriptTag.src).origin;
    } catch (err) {
      console.error('[ILF Widget] Invalid script URL.', err);
      return;
    }

    const oldContainer = document.getElementById(
      `ilf-widget-container-${botId}`
    );

    if (oldContainer) {
      oldContainer.remove();
    }

    const oldStyle = document.getElementById(
      `ilf-custom-style-${botId}`
    );

    if (oldStyle) {
      oldStyle.remove();
    }

    fetch(
      `${baseUrl}/api/bot?botId=${encodeURIComponent(botId)}&t=${Date.now()}`
    )
      .then(function (res) {
        if (!res.ok) {
          throw new Error('Failed to load bot configuration');
        }

        return res.json();
      })
      .then(function (config) {
        if (!config || config.botActive === false) {
          return;
        }

        const themeColor =
          config.themeColor || '#8B5CF6';

        const textColor =
          config.textColor || '#172033';

        const bgColor =
          config.bgColor || '#FFFFFF';

        const position =
          config.position || 'bottom-right';

        const welcomeMessage =
          config.welcomeMessage ||
          "Hi {name}! You're speaking with our AI Agent. I can help with most questions right away, but if I can't resolve it, I'll make sure to connect you to our support team.";

        const quickOptions =
          Array.isArray(config.quickOptions)
            ? config.quickOptions
            : [];

        const sessionTimeoutMinutes =
          Number(config.sessionTimeout) || 30;

        const customCss =
          config.customCss || '';

        let positionCSS = `
          right: 24px;
          bottom: 24px;
          align-items: flex-end;
        `;

        if (position === 'bottom-left') {
          positionCSS = `
            left: 24px;
            bottom: 24px;
            align-items: flex-start;
          `;
        }

        if (position === 'top-right') {
          positionCSS = `
            right: 24px;
            top: 24px;
            align-items: flex-end;
          `;
        }

        if (position === 'top-left') {
          positionCSS = `
            left: 24px;
            top: 24px;
            align-items: flex-start;
          `;
        }

        /*
         * ---------------------------------------------------------
         * STYLES
         * ---------------------------------------------------------
         *
         * Keep your existing CSS here if you already have the
         * full stylesheet from the original widget.
         *
         * The additional CSS below is specifically required for
         * the message field helper text.
         */

        const style = document.createElement('style');

        style.id =
          `ilf-custom-style-${botId}`;

        style.textContent = `

          .ilf-widget-wrapper {
            position: fixed !important;
            ${positionCSS}
            z-index: 2147483646 !important;
            display: flex !important;
            flex-direction: column !important;
            gap: 12px;
            font-family:
              Inter,
              ui-sans-serif,
              system-ui,
              -apple-system,
              BlinkMacSystemFont,
              "Segoe UI",
              sans-serif;
            isolation: isolate;
            color: ${textColor};
            -webkit-font-smoothing: antialiased;
            box-sizing: border-box;
          }

          .ilf-widget-wrapper *,
          .ilf-widget-wrapper *::before,
          .ilf-widget-wrapper *::after {
            box-sizing: border-box;
          }

          .ilf-chat-window {
            position: relative;
            width: 370px;
            height: 540px;
            max-width: calc(100vw - 32px);
            max-height: calc(100vh - 100px);
            flex-direction: column;
            overflow: visible;
            visibility: hidden;
            background:
              linear-gradient(
                145deg,
                rgba(255,255,255,.98),
                rgba(248,250,252,.98)
              ) !important;
            border:
              1px solid rgba(255,255,255,.75) !important;
            border-radius: 24px !important;
            box-shadow:
              0 30px 80px rgba(15,23,42,.22),
              0 12px 30px rgba(15,23,42,.12),
              inset 0 1px 0 rgba(255,255,255,.9) !important;
            backdrop-filter: blur(20px);
            -webkit-backdrop-filter: blur(20px);
            opacity: 0;
            display: none;
            transform:
              translateY(18px)
              scale(.96);
            transform-origin: bottom right;
            transition:
              opacity .25s ease,
              transform .3s cubic-bezier(.22,1,.36,1),
              visibility .25s ease;
            color: ${textColor};
            padding: 0 !important;
            z-index: 20;
          }

          .ilf-chat-window.open {
            opacity: 1;
            display: flex;
            visibility: visible;
            transform:
              translateY(0)
              scale(1);
          }

          .ilf-widget-wrapper.ilf-top
          .ilf-chat-window {
            transform-origin: top right;
          }

          .ilf-chat-window.ilf-contact-active
          .ilf-messages {
            pointer-events: none !important;
            user-select: none !important;
            -webkit-user-select: none !important;
            cursor: default !important;
            opacity: .72;
          }

          .ilf-chat-window.ilf-contact-active
          .ilf-messages * {
            pointer-events: none !important;
            user-select: none !important;
            -webkit-user-select: none !important;
          }

          .ilf-chat-header {
            position: relative;
            min-height: 76px;
            display: flex;
            align-items: center;
            justify-content: space-between;
            padding: 15px 16px;
            overflow: visible;
            border-radius: 24px 24px 0 0;
            color: #fff !important;
            background:
              linear-gradient(
                135deg,
                ${themeColor},
                color-mix(
                  in srgb,
                  ${themeColor} 72%,
                  #111827
                )
              ) !important;
            box-shadow:
              inset 0 -1px 0 rgba(255,255,255,.12);
            z-index: 100;
          }

          .ilf-header-brand {
            display: flex;
            align-items: center;
            gap: 11px;
            min-width: 0;
            position: relative;
            z-index: 2;
          }

          .ilf-header-brand img {
            width: 42px;
            height: 42px;
            flex-shrink: 0;
            object-fit: cover;
            border-radius: 13px;
            background: rgba(255,255,255,.18);
            border: 1px solid rgba(255,255,255,.3);
            box-shadow:
              0 5px 15px rgba(0,0,0,.16);
          }

          .ilf-brand-placeholder {
            width: 42px;
            height: 42px;
            display: flex;
            align-items: center;
            justify-content: center;
            border-radius: 13px;
            background: rgba(255,255,255,.16);
            border: 1px solid rgba(255,255,255,.25);
            font-size: 18px;
            font-weight: 800;
            color: #fff;
          }

          .ilf-brand-text {
            min-width: 0;
          }

          .ilf-brand-name {
            display: block;
            font-size: 14px;
            font-weight: 750;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
            color: #fff;
          }

          .ilf-brand-status {
            display: flex;
            align-items: center;
            gap: 5px;
            margin-top: 3px;
            font-size: 10px;
            color: rgba(255,255,255,.78);
          }

          .ilf-status-dot {
            width: 6px;
            height: 6px;
            border-radius: 50%;
            background: #86efac;
            box-shadow:
              0 0 0 3px rgba(134,239,172,.15),
              0 0 10px rgba(134,239,172,.7);
          }

          .ilf-header-actions {
            position: relative;
            display: flex;
            align-items: center;
            gap: 4px;
            z-index: 9999;
          }

          .ilf-icon-btn {
            width: 32px;
            height: 32px;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 0;
            border: 1px solid rgba(255,255,255,.12);
            border-radius: 10px;
            background: rgba(255,255,255,.08);
            color: #fff;
            cursor: pointer;
            font-size: 15px;
          }

          .ilf-menu-dropdown {
            position: absolute !important;
            top: calc(100% + 10px) !important;
            right: 0 !important;
            width: 190px;
            display: none;
            padding: 6px;
            background: rgba(255,255,255,.98);
            border: 1px solid rgba(15,23,42,.08);
            border-radius: 14px;
            box-shadow:
              0 22px 55px rgba(15,23,42,.2);
            z-index: 2147483647 !important;
          }

          .ilf-menu-dropdown.open {
            display: block !important;
          }

          .ilf-menu-item {
            width: 100%;
            display: flex;
            align-items: center;
            gap: 9px;
            padding: 10px 11px;
            border: 0;
            border-radius: 9px;
            background: transparent;
            color: #334155;
            font-size: 12px;
            font-weight: 600;
            text-align: left;
            cursor: pointer;
          }

          .ilf-messages {
            position: relative;
            flex: 1;
            min-height: 0;
            overflow-y: auto;
            overflow-x: hidden;
            padding: 17px 15px 12px;
            scroll-behavior: smooth;
          }

          .ilf-message-row {
            display: flex;
            width: 100%;
            margin-bottom: 11px;
            animation:
              ilf-message-in .28s ease;
          }

          .ilf-message-row.bot {
            justify-content: flex-start;
          }

          .ilf-message-row.user {
            justify-content: flex-end;
          }

          .ilf-msg-bot {
            max-width: 86%;
            padding: 11px 13px;
            border-radius: 2px 17px 17px 17px;
            background:
              linear-gradient(
                145deg,
                #ffffff,
                #f8fafc
              );
            border: 1px solid rgba(15,23,42,.065);
            color: ${textColor};
            box-shadow:
              0 5px 18px rgba(15,23,42,.055);
            font-size: 13px;
            line-height: 1.55;
            word-break: break-word;
          }

          .ilf-msg-user {
            max-width: 82%;
            padding: 10px 13px;
            border-radius: 17px 2px 17px 17px;
            color: #fff;
            background:
              linear-gradient(
                135deg,
                ${themeColor},
                color-mix(
                  in srgb,
                  ${themeColor} 75%,
                  #111827
                )
              );
            font-size: 13px;
            line-height: 1.45;
            word-break: break-word;
            white-space: pre-wrap;
          }

          .ilf-msg-bot p {
            margin: 0 0 7px;
          }

          .ilf-msg-bot p:last-child {
            margin-bottom: 0;
          }

          .ilf-reply-options {
            display: flex;
            flex-direction: column;
            gap: 7px;
            margin: 5px 0 12px;
          }

          .ilf-option-btn {
            width: 100%;
            padding: 9px 12px;
            border:
              1px solid
              color-mix(
                in srgb,
                ${themeColor} 28%,
                #e2e8f0
              );
            border-radius: 12px;
            background: rgba(255,255,255,.85);
            color: ${themeColor};
            font-size: 12px;
            font-weight: 650;
            text-align: left;
            cursor: pointer;
          }

          .ilf-input-area {
            position: relative;
            display: flex;
            align-items: center;
            gap: 8px;
            padding: 11px;
            border-top: 1px solid rgba(15,23,42,.06);
            background: rgba(255,255,255,.92);
            border-radius: 0 0 24px 24px;
            z-index: 30;
          }

          .ilf-input-wrap {
            position: relative;
            flex: 1;
            display: flex;
            align-items: center;
          }

          .ilf-input-field {
            width: 100%;
            height: 42px;
            padding: 0 43px 0 13px;
            border: 1px solid #e2e8f0;
            border-radius: 13px;
            outline: none;
            background: #f8fafc;
            color: #172033;
            font-size: 13px;
          }

          .ilf-send-btn {
            position: absolute;
            right: 4px;
            width: 34px;
            height: 34px;
            display: flex;
            align-items: center;
            justify-content: center;
            border: 0;
            border-radius: 10px;
            background: ${themeColor};
            color: #fff;
            cursor: pointer;
          }

          .ilf-thinking {
            display: inline-flex;
            align-items: center;
            gap: 4px;
            padding: 12px 14px;
            border-radius: 5px 17px 17px 17px;
            background: #fff;
          }

          .ilf-thinking span {
            width: 6px;
            height: 6px;
            border-radius: 50%;
            background: ${themeColor};
            animation:
              ilf-thinking 1.2s infinite;
          }

          .ilf-thinking span:nth-child(2) {
            animation-delay: .15s;
          }

          .ilf-thinking span:nth-child(3) {
            animation-delay: .3s;
          }

          .ilf-trigger-btn {
            position: relative;
            width: 62px;
            height: 62px;
            display: flex;
            align-items: center;
            justify-content: center;
            border: 0;
            border-radius: 20px;
            background:
              linear-gradient(
                145deg,
                ${themeColor},
                color-mix(
                  in srgb,
                  ${themeColor} 72%,
                  #111827
                )
              );
            color: #fff;
            cursor: pointer;
            box-shadow:
              0 15px 35px
              color-mix(
                in srgb,
                ${themeColor} 32%,
                transparent
              );
          }

          .ilf-contact-input-area {
            position: relative;
            padding: 11px 12px 12px;
            border-top: 1px solid rgba(15,23,42,.06);
            background: rgba(255,255,255,.98);
            border-radius: 0 0 24px 24px;
            z-index: 40;
          }

          .ilf-contact-header {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 10px;
            margin-bottom: 7px;
          }

          .ilf-contact-label {
            display: block;
            margin: 0 0 0 2px;
            color: ${textColor};
            font-size: 11px;
            font-weight: 700;
          }

          /*
           * NEW:
           * Helper/description text shown between the Message
           * label and textarea.
           */

          .ilf-contact-description {
            margin: 0 0 8px 2px;
            color: #64748b;
            font-size: 11px;
            line-height: 1.45;
          }

          .ilf-contact-close {
            flex-shrink: 0;
            width: 26px;
            height: 26px;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 0;
            border: 1px solid #e2e8f0;
            border-radius: 8px;
            background: #f8fafc;
            color: #64748b;
            font-size: 17px;
            cursor: pointer;
          }

          .ilf-contact-field-wrap {
            position: relative;
            display: flex;
            align-items: flex-end;
            gap: 8px;
          }

          .ilf-contact-field {
            width: 100%;
            min-height: 54px;
            padding: 14px 13px;
            border: 1px solid #dbe3ec;
            border-radius: 15px;
            outline: none;
            resize: none;
            background:
              linear-gradient(
                145deg,
                #ffffff,
                #f8fafc
              );
            color: #172033;
            font-family: inherit;
            font-size: 13px;
            line-height: 1.45;
          }

          .ilf-contact-panel textarea {
            min-height: 92px;
          }

          .ilf-contact-panel
          .ilf-contact-field-wrap {
            align-items: stretch;
            flex-direction: column;
          }

          .ilf-contact-next {
            flex-shrink: 0;
            width: 100%;
            min-height: 44px;
            padding: 0 14px;
            border: 0;
            border-radius: 13px;
            background: ${themeColor};
            color: #fff;
            font-size: 12px;
            font-weight: 700;
            cursor: pointer;
          }

          .ilf-ended-block {
            text-align: center;
            padding: 16px 10px;
          }

          .ilf-ended-block p {
            color: #94a3b8;
            font-size: 11px;
            margin: 0 0 10px;
          }

          .ilf-restart-btn {
            border: 0;
            padding: 9px 15px;
            border-radius: 12px;
            background: ${themeColor};
            color: #fff;
            font-size: 12px;
            font-weight: 700;
            cursor: pointer;
          }

          .ilf-cards-single {
            margin: 5px 0 12px;
          }

          .ilf-cards-slider {
            display: flex;
            gap: 9px;
            overflow-x: auto;
            margin: 5px 0 12px;
            padding: 2px;
          }

          .ilf-card {
            flex-shrink: 0;
            display: block;
            width: 155px;
            overflow: hidden;
            text-decoration: none;
            border: 1px solid rgba(15,23,42,.08);
            border-radius: 14px;
            background: #fff;
          }

          .ilf-cards-single .ilf-card {
            width: 100%;
          }

          .ilf-card-img-wrap {
            position: relative;
            width: 100%;
            aspect-ratio: 4 / 3;
            overflow: hidden;
            background: #eef2f7;
            display: flex;
            align-items: center;
            justify-content: center;
          }

          .ilf-card-img-wrap img {
            width: 100%;
            height: 100%;
            object-fit: cover;
            display: block;
          }

          .ilf-card-logo-fallback img {
            width: 40% !important;
            height: 40% !important;
            object-fit: contain !important;
          }

          .ilf-card-title {
            padding: 9px 10px;
            color: ${textColor};
            font-size: 11px;
            font-weight: 650;
          }

          .ilf-play-overlay {
            position: absolute;
            inset: 0;
            display: flex;
            align-items: center;
            justify-content: center;
            background: rgba(15,23,42,.16);
          }

          .ilf-video-modal-backdrop {
            position: fixed;
            inset: 0;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 20px;
            background: rgba(2,6,23,.72);
            z-index: 2147483647;
          }

          .ilf-video-modal {
            position: relative;
            width: min(680px, 94vw);
            aspect-ratio: 16 / 9;
            background: #000;
            border-radius: 16px;
          }

          .ilf-video-modal iframe,
          .ilf-video-modal video {
            width: 100%;
            height: 100%;
            display: block;
            border: 0;
            border-radius: 16px;
          }

          .ilf-video-modal-close {
            position: absolute;
            right: 0;
            top: -38px;
            width: 32px;
            height: 32px;
            border: 0;
            border-radius: 50%;
            background: rgba(255,255,255,.12);
            color: #fff;
            cursor: pointer;
          }

          .ilf-widget-wrapper.ilf-expanded
          .ilf-chat-window {
            position: fixed !important;
            left: 50% !important;
            right: auto !important;
            top: 50% !important;
            bottom: auto !important;
            width:
              min(520px, calc(100vw - 32px)) !important;
            height:
              min(680px, calc(100vh - 50px)) !important;
            max-width: none !important;
            max-height: none !important;
            transform:
              translate(-50%, -50%) !important;
            border-radius: 24px !important;
            z-index: 2147483647 !important;
          }

          .ilf-expand-backdrop {
            position: fixed !important;
            inset: 0 !important;
            display: none;
            background: rgba(2,6,23,.38);
            backdrop-filter: blur(5px);
            z-index: 2147483645 !important;
          }

          .ilf-widget-wrapper.ilf-expanded
          .ilf-expand-backdrop {
            display: block !important;
          }

          @keyframes ilf-message-in {
            from {
              opacity: 0;
              transform:
                translateY(7px)
                scale(.985);
            }

            to {
              opacity: 1;
              transform:
                translateY(0)
                scale(1);
            }
          }

          @keyframes ilf-thinking {
            0%,60%,100% {
              transform: translateY(0);
              opacity: .35;
            }

            30% {
              transform: translateY(-4px);
              opacity: 1;
            }
          }

          @media (max-width: 600px) {

            .ilf-widget-wrapper {
              left: 12px !important;
              right: 12px !important;
              bottom: 12px !important;
              align-items: flex-end !important;
            }

            .ilf-chat-window {
              width: min(100%,390px);
              height: min(600px,calc(100vh - 90px));
              max-width: 100vw;
              border-radius: 21px !important;
            }

            .ilf-widget-wrapper.ilf-expanded
            .ilf-chat-window {
              width: calc(100vw - 20px) !important;
              height: calc(100vh - 20px) !important;
              max-height: calc(100vh - 20px) !important;
            }

            .ilf-chat-header {
              border-radius: 21px 21px 0 0;
            }

            .ilf-input-area,
            .ilf-contact-input-area {
              border-radius: 0 0 21px 21px;
            }
          }

          ${customCss}
        `;

        document.head.appendChild(style);

        /*
         * ---------------------------------------------------------
         * HELPERS
         * ---------------------------------------------------------
         */

        function escapeHtml(str) {
          const div =
            document.createElement('div');

          div.textContent =
            String(str || '');

          return div.innerHTML;
        }

        const LINK_RE =
          /(https?:\/\/[^\s<]+)|([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})|(\+?\d[\d\-.\s()]{7,}\d)/g;

        function linkify(text) {
          return text.replace(
            LINK_RE,
            function (
              match,
              url,
              email,
              phone
            ) {
              if (url) {
                const trailMatch =
                  url.match(/[).,!?]+$/);

                const trail =
                  trailMatch
                    ? trailMatch[0]
                    : '';

                const clean =
                  trail
                    ? url.slice(
                        0,
                        -trail.length
                      )
                    : url;

                let label;

                try {
                  label =
                    new URL(clean)
                      .hostname
                      .replace(
                        /^www\./,
                        ''
                      );
                } catch (err) {
                  label = clean;
                }

                return (
                  `<a href="${clean}" target="_blank" rel="noopener noreferrer" class="ilf-inline-link">${label}</a>` +
                  trail
                );
              }

              if (email) {
                return (
                  `<a href="mailto:${email}" class="ilf-inline-link">${email}</a>`
                );
              }

              if (phone) {
                const digits =
                  phone.replace(
                    /[^\d+]/g,
                    ''
                  );

                return (
                  `<a href="tel:${digits}" class="ilf-inline-link">${phone.trim()}</a>`
                );
              }

              return match;
            }
          );
        }

        function formatMessage(raw) {
          let html =
            escapeHtml(raw);

          html =
            html.replace(
              /\*\*(.+?)\*\*/g,
              '<strong>$1</strong>'
            );

          html = linkify(html);

          const lines =
            html.split('\n');

          let out = '';
          let listBuffer = [];
          let listType = null;

          function flushList() {
            if (!listBuffer.length) {
              return;
            }

            out +=
              `<${listType}>` +
              listBuffer
                .map(function (li) {
                  return `<li>${li}</li>`;
                })
                .join('') +
              `</${listType}>`;

            listBuffer = [];
            listType = null;
          }

          lines.forEach(
            function (line) {
              const trimmed =
                line.trim();

              const bullet =
                trimmed.match(
                  /^[-*•+]\s+(.*)/
                );

              const numbered =
                trimmed.match(
                  /^\d+[.)]\s+(.*)/
                );

              if (bullet) {
                if (
                  listType !== 'ul'
                ) {
                  flushList();
                  listType = 'ul';
                }

                listBuffer.push(
                  bullet[1]
                );
              } else if (
                numbered
              ) {
                if (
                  listType !== 'ol'
                ) {
                  flushList();
                  listType = 'ol';
                }

                listBuffer.push(
                  numbered[1]
                );
              } else {
                flushList();

                if (trimmed) {
                  out +=
                    `<p>${trimmed}</p>`;
                }
              }
            }
          );

          flushList();

          return (
            out ||
            `<p>${html}</p>`
          );
        }

        /*
         * ---------------------------------------------------------
         * STORAGE
         * ---------------------------------------------------------
         */

        const STORAGE_KEY =
          `ilf_chat_${botId}`;

        function loadStoredState() {
          try {
            const raw =
              localStorage.getItem(
                STORAGE_KEY
              );

            if (!raw) {
              return null;
            }

            const parsed =
              JSON.parse(raw);

            const age =
              Date.now() -
              (parsed.lastActivity || 0);

            if (
              age >
              sessionTimeoutMinutes *
                60 *
                1000
            ) {
              localStorage.removeItem(
                STORAGE_KEY
              );

              return null;
            }

            return parsed;
          } catch (err) {
            return null;
          }
        }

        function createSessionId() {
          if (
            window.crypto &&
            window.crypto.randomUUID
          ) {
            return window.crypto.randomUUID();
          }

          return (
            'sid_' +
            Date.now() +
            '_' +
            Math.random()
              .toString(36)
              .slice(2)
          );
        }

        const restored =
          loadStoredState();

        const state = {
          messages:
            restored &&
            Array.isArray(
              restored.messages
            )
              ? restored.messages
              : [
                  {
                    role: 'bot',
                    text: welcomeMessage,
                    cards: [],
                  },
                ],

          visitorMessageCount:
            restored
              ? Number(
                  restored.visitorMessageCount
                ) || 0
              : 0,

          isOpen:
            restored
              ? !!restored.isOpen
              : false,

          ended:
            restored
              ? !!restored.ended
              : false,

          sessionId:
            restored &&
            restored.sessionId
              ? restored.sessionId
              : createSessionId(),

          visitorIdentity:
            restored
              ? restored.visitorIdentity ||
                null
              : null,

          contactCollected:
            restored
              ? !!restored.contactCollected
              : false,

          contactStep:
            restored
              ? restored.contactStep ||
                null
              : null,

          pendingQuestion:
            restored
              ? restored.pendingQuestion ||
                ''
              : '',

          /*
           * NEW:
           *
           * Stores the selected quick-option answer
           * until contact information has been collected.
           */
          pendingOptionAnswer:
            restored
              ? restored.pendingOptionAnswer ||
                ''
              : '',

          /*
           * NEW:
           *
           * Identifies why the contact form was opened.
           *
           * Values:
           * - "question"
           * - "quick-option"
           * - "support"
           */
          contactReason:
            restored
              ? restored.contactReason ||
                null
              : null,

          persistChat:
            restored &&
            typeof restored.persistChat ===
              'boolean'
              ? restored.persistChat
              : true,
        };

        function saveState() {
          try {
            localStorage.setItem(
              STORAGE_KEY,
              JSON.stringify({
                messages:
                  state.messages,

                visitorMessageCount:
                  state.visitorMessageCount,

                isOpen:
                  state.isOpen,

                ended:
                  state.ended,

                sessionId:
                  state.sessionId,

                visitorIdentity:
                  state.visitorIdentity,

                contactCollected:
                  state.contactCollected,

                contactStep:
                  state.contactStep,

                pendingQuestion:
                  state.pendingQuestion,

                pendingOptionAnswer:
                  state.pendingOptionAnswer,

                contactReason:
                  state.contactReason,

                persistChat:
                  state.persistChat,

                lastActivity:
                  Date.now(),
              })
            );
          } catch (err) {}
        }

        function substituteName(text) {
          const first =
            state.visitorIdentity &&
            state.visitorIdentity.name
              ? state.visitorIdentity.name
                  .trim()
                  .split(/\s+/)[0]
              : '';

          return String(text || '')
            .replace(
              /\{name\}/g,
              first || 'there'
            );
        }

        /*
         * ---------------------------------------------------------
         * CONTAINER
         * ---------------------------------------------------------
         */

        const initials =
          String(
            config.botName || 'AI'
          )
            .trim()
            .charAt(0)
            .toUpperCase();

        const container =
          document.createElement('div');

        container.id =
          `ilf-widget-container-${botId}`;

        container.className =
          'ilf-widget-wrapper';

        if (
          position === 'top-right' ||
          position === 'top-left'
        ) {
          container.classList.add(
            'ilf-top'
          );
        }

        container.innerHTML = `

          <div
            id="ilf-expand-backdrop-${botId}"
            class="ilf-expand-backdrop">
          </div>

          <div
            id="ilf-chat-box-${botId}"
            class="ilf-chat-window"
            role="dialog"
            aria-label="${escapeHtml(
              config.botName ||
                'Chat Assistant'
            )}"
          >

            <div class="ilf-chat-header">

              <div class="ilf-header-brand">

                ${
                  config.logoUrl
                    ? `
                      <img
                        src="${escapeHtml(
                          config.logoUrl
                        )}"
                        alt=""
                      />
                    `
                    : `
                      <div class="ilf-brand-placeholder">
                        ${initials}
                      </div>
                    `
                }

                <div class="ilf-brand-text">

                  <span class="ilf-brand-name">
                    ${escapeHtml(
                      config.botName ||
                        'Chat Assistant'
                    )}
                  </span>

                  <span class="ilf-brand-status">
                    <span class="ilf-status-dot"></span>
                    Online · Ready to help
                  </span>

                </div>

              </div>

              <div class="ilf-header-actions">

                <button
                  id="ilf-menu-toggle-${botId}"
                  class="ilf-icon-btn"
                  type="button"
                >
                  ⋯
                </button>

                <button
                  id="ilf-minimize-${botId}"
                  class="ilf-icon-btn"
                  type="button"
                >
                  −
                </button>

                <div
                  id="ilf-menu-dropdown-${botId}"
                  class="ilf-menu-dropdown"
                >

                  <button
                    id="ilf-menu-expand-${botId}"
                    class="ilf-menu-item"
                    type="button"
                  >
                    <span>⛶</span>
                    <span>Expand window</span>
                  </button>

                  <button
                    id="ilf-menu-transcript-${botId}"
                    class="ilf-menu-item"
                    type="button"
                  >
                    <span>↓</span>
                    <span>Download transcript</span>
                  </button>

                  <button
                    id="ilf-menu-ticket-${botId}"
                    class="ilf-menu-item"
                    type="button"
                  >
                    <span>✦</span>
                    <span>Contact support</span>
                  </button>

                  <button
                    id="ilf-menu-end-${botId}"
                    class="ilf-menu-item"
                    type="button"
                  >
                    <span>×</span>
                    <span>End chat</span>
                  </button>

                </div>

              </div>

            </div>

            <div
              id="ilf-messages-${botId}"
              class="ilf-messages"
            ></div>

            <div
              id="ilf-input-area-${botId}"
              class="ilf-input-area"
            >

              <div class="ilf-input-wrap">

                <input
                  type="text"
                  id="ilf-input-${botId}"
                  class="ilf-input-field"
                  placeholder="Ask me anything..."
                  autocomplete="off"
                  aria-label="Message"
                />

                <button
                  type="button"
                  id="ilf-send-${botId}"
                  class="ilf-send-btn"
                  aria-label="Send message"
                >
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2.2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  >
                    <path d="M22 2L11 13"></path>
                    <path d="M22 2L15 22L11 13L2 9L22 2Z"></path>
                  </svg>
                </button>

              </div>

            </div>

          </div>

          <button
            id="ilf-trigger-${botId}"
            class="ilf-trigger-btn"
            type="button"
          >

            <svg
              id="ilf-icon-chat-${botId}"
              width="27"
              height="27"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#FFFFFF"
              stroke-width="1.8"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <path
                d="M21 11.5a8.4 8.4 0 0 1-9 8.5 9.4 9.4 0 0 1-4-.9L3 20l1.2-3.9A8.2 8.2 0 0 1 3 11.5 8.4 8.4 0 0 1 12 3a8.4 8.4 0 0 1 9 8.5Z"
              />

              <circle cx="8" cy="12" r=".7" fill="#fff" />
              <circle cx="12" cy="12" r=".7" fill="#fff" />
              <circle cx="16" cy="12" r=".7" fill="#fff" />
            </svg>

            <span
              id="ilf-icon-close-${botId}"
              style="
                display:none;
                color:#ffffff;
                font-size:22px;
                font-weight:500;
                line-height:1;
              "
            >
              ×
            </span>

          </button>
        `;

        document.body.appendChild(
          container
        );

        /*
         * ---------------------------------------------------------
         * ELEMENTS
         * ---------------------------------------------------------
         */

        const chatBox =
          document.getElementById(
            `ilf-chat-box-${botId}`
          );

        const triggerBtn =
          document.getElementById(
            `ilf-trigger-${botId}`
          );

        const minimizeBtn =
          document.getElementById(
            `ilf-minimize-${botId}`
          );

        const menuToggleBtn =
          document.getElementById(
            `ilf-menu-toggle-${botId}`
          );

        const menuDropdown =
          document.getElementById(
            `ilf-menu-dropdown-${botId}`
          );

        const menuExpandBtn =
          document.getElementById(
            `ilf-menu-expand-${botId}`
          );

        const menuTranscriptBtn =
          document.getElementById(
            `ilf-menu-transcript-${botId}`
          );

        const menuTicketBtn =
          document.getElementById(
            `ilf-menu-ticket-${botId}`
          );

        const menuEndBtn =
          document.getElementById(
            `ilf-menu-end-${botId}`
          );

        const sendBtn =
          document.getElementById(
            `ilf-send-${botId}`
          );

        const inputField =
          document.getElementById(
            `ilf-input-${botId}`
          );

        const inputArea =
          document.getElementById(
            `ilf-input-area-${botId}`
          );

        const messagesContainer =
          document.getElementById(
            `ilf-messages-${botId}`
          );

        const chatIcon =
          document.getElementById(
            `ilf-icon-chat-${botId}`
          );

        const closeIcon =
          document.getElementById(
            `ilf-icon-close-${botId}`
          );

        const expandBackdrop =
          document.getElementById(
            `ilf-expand-backdrop-${botId}`
          );

        /*
         * ---------------------------------------------------------
         * CONTACT ACTIVE STATE
         * ---------------------------------------------------------
         */

        function setContactActive(
          active
        ) {
          chatBox.classList.toggle(
            'ilf-contact-active',
            !!active
          );

          if (active) {
            inputField.blur();
          }
        }

        /*
         * ---------------------------------------------------------
         * OPEN / CLOSE
         * ---------------------------------------------------------
         */

        function setOpen(open) {
          chatBox.classList.toggle(
            'open',
            !!open
          );

          chatIcon.style.display =
            open ? 'none' : 'block';

          closeIcon.style.display =
            open ? 'block' : 'none';

          state.isOpen = !!open;

          saveState();

          if (open) {
            setTimeout(function () {
              if (
                !state.contactStep &&
                inputField
              ) {
                inputField.focus();
              }
            }, 220);
          }
        }

        triggerBtn.addEventListener(
          'click',
          function () {
            setOpen(
              !chatBox.classList.contains(
                'open'
              )
            );
          }
        );

        minimizeBtn.addEventListener(
          'click',
          function () {
            setOpen(false);

            menuDropdown.classList.remove(
              'open'
            );
          }
        );

        /*
         * ---------------------------------------------------------
         * MENU
         * ---------------------------------------------------------
         */

        menuToggleBtn.addEventListener(
          'click',
          function (event) {
            event.stopPropagation();

            menuDropdown.classList.toggle(
              'open'
            );
          }
        );

        menuDropdown.addEventListener(
          'click',
          function (event) {
            event.stopPropagation();
          }
        );

        document.addEventListener(
          'click',
          function (event) {
            if (
              !menuDropdown.contains(
                event.target
              ) &&
              event.target !==
                menuToggleBtn
            ) {
              menuDropdown.classList.remove(
                'open'
              );
            }
          }
        );

        /*
         * ---------------------------------------------------------
         * EXPAND
         * ---------------------------------------------------------
         */

        function setExpanded(
          expanded
        ) {
          container.classList.toggle(
            'ilf-expanded',
            !!expanded
          );

          menuExpandBtn.innerHTML =
            expanded
              ? '<span>⛶</span><span>Collapse window</span>'
              : '<span>⛶</span><span>Expand window</span>';
        }

        menuExpandBtn.addEventListener(
          'click',
          function () {
            const expanded =
              container.classList.contains(
                'ilf-expanded'
              );

            setExpanded(!expanded);

            menuDropdown.classList.remove(
              'open'
            );
          }
        );

        expandBackdrop.addEventListener(
          'click',
          function () {
            setExpanded(false);
          }
        );

        document.addEventListener(
          'keydown',
          function (event) {
            if (
              event.key !== 'Escape'
            ) {
              return;
            }

            menuDropdown.classList.remove(
              'open'
            );

            if (
              container.classList.contains(
                'ilf-expanded'
              )
            ) {
              setExpanded(false);
            }
          }
        );

        /*
         * ---------------------------------------------------------
         * RENDER BOT MESSAGE
         * ---------------------------------------------------------
         */

        function renderBotMessage(
          text,
          options,
          clickable,
          cards
        ) {
          const row =
            document.createElement(
              'div'
            );

          row.className =
            'ilf-message-row bot';

          const bubble =
            document.createElement(
              'div'
            );

          bubble.className =
            'ilf-msg-bot';

          bubble.innerHTML =
            formatMessage(
              substituteName(text)
            );

          row.appendChild(
            bubble
          );

          messagesContainer.appendChild(
            row
          );

          if (
            options &&
            options.length &&
            clickable
          ) {
            const optionsWrap =
              document.createElement(
                'div'
              );

            optionsWrap.className =
              'ilf-reply-options';

            options.forEach(
              function (option) {
                const label =
                  typeof option ===
                  'string'
                    ? option
                    : option.label;

                const btn =
                  document.createElement(
                    'button'
                  );

                btn.className =
                  'ilf-option-btn';

                btn.type = 'button';

                btn.textContent =
                  label;

                btn.addEventListener(
                  'click',
                  function () {
                    if (
                      state.contactStep
                    ) {
                      return;
                    }

                    optionsWrap.style.display =
                      'none';

                    sendMessage(
                      label,
                      option
                    );
                  }
                );

                optionsWrap.appendChild(
                  btn
                );
              }
            );

            messagesContainer.appendChild(
              optionsWrap
            );
          }

          if (
            cards &&
            cards.length
          ) {
            renderCards(cards);
          }

          messagesContainer.scrollTop =
            messagesContainer.scrollHeight;
        }

        /*
         * ---------------------------------------------------------
         * RENDER USER MESSAGE
         * ---------------------------------------------------------
         */

        function renderUserMessage(
          text
        ) {
          const row =
            document.createElement(
              'div'
            );

          row.className =
            'ilf-message-row user';

          const bubble =
            document.createElement(
              'div'
            );

          bubble.className =
            'ilf-msg-user';

          bubble.textContent =
            text;

          row.appendChild(
            bubble
          );

          messagesContainer.appendChild(
            row
          );

          messagesContainer.scrollTop =
            messagesContainer.scrollHeight;
        }

        /*
         * ---------------------------------------------------------
         * NEW:
         * Render contact information on USER SIDE
         * ---------------------------------------------------------
         */

        function renderContactSummary() {
          if (
            !state.visitorIdentity
          ) {
            return;
          }

          const identity =
            state.visitorIdentity;

          const summary =
            `Contact information:\n` +
            `Name: ${identity.name || ''}\n` +
            `Email: ${identity.email || ''}\n` +
            `Phone: ${identity.phone || ''}`;

          renderUserMessage(
            summary
          );

          state.messages.push({
            role: 'user',
            text: summary,
            contactSummary: true,
          });
        }

        /*
         * ---------------------------------------------------------
         * NEW:
         * Render message/support content on USER SIDE
         * ---------------------------------------------------------
         */

        function renderContactMessage(
          message
        ) {
          if (!message) {
            return;
          }

          const text =
            `Message:\n${message}`;

          renderUserMessage(
            text
          );

          state.messages.push({
            role: 'user',
            text,
            contactMessage: true,
          });
        }

        function showThinking() {
          const row =
            document.createElement(
              'div'
            );

          row.className =
            'ilf-message-row bot';

          const thinking =
            document.createElement(
              'div'
            );

          thinking.className =
            'ilf-thinking';

          thinking.innerHTML =
            '<span></span><span></span><span></span>';

          row.appendChild(
            thinking
          );

          messagesContainer.appendChild(
            row
          );

          messagesContainer.scrollTop =
            messagesContainer.scrollHeight;

          return row;
        }

        /*
         * ---------------------------------------------------------
         * QUICK OPTIONS
         * ---------------------------------------------------------
         */

        function renderQuickOptions() {
          if (
            !quickOptions.length
          ) {
            return;
          }

          const existing =
            document.getElementById(
              `ilf-options-container-${botId}`
            );

          if (existing) {
            existing.remove();
          }

          /*
           * Always keep "Something else" last.
           */

          const allOptions =
            quickOptions
              .filter(function (option) {
                return (
                  String(
                    typeof option ===
                      'string'
                      ? option
                      : option.label
                  )
                    .trim()
                    .toLowerCase() !==
                  'something else'
                );
              })
              .concat([
                {
                  label:
                    'Something else',
                  answer:
                    'custom',
                },
              ]);

          const box =
            document.createElement(
              'div'
            );

          box.id =
            `ilf-options-container-${botId}`;

          box.className =
            'ilf-reply-options';

          allOptions.forEach(
            function (option) {
              const btn =
                document.createElement(
                  'button'
                );

              btn.className =
                'ilf-option-btn';

              btn.type = 'button';

              const label =
                typeof option ===
                'string'
                  ? option
                  : option.label;

              btn.textContent =
                label;

              btn.addEventListener(
                'click',
                function () {
                  if (
                    state.contactStep
                  ) {
                    return;
                  }

                  box.style.display =
                    'none';

                  /*
                   * SOMETHING ELSE
                   *
                   * Keep the normal Ask Me Anything
                   * field available.
                   */

                  if (
                    label
                      .trim()
                      .toLowerCase() ===
                    'something else'
                  ) {
                    inputField.focus();
                    return;
                  }

                  /*
                   * Normal quick option.
                   *
                   * Use option.answer when available.
                   * Otherwise use the label.
                   */

                  const answer =
                    option &&
                    typeof option ===
                      'object' &&
                    option.answer
                      ? String(
                          option.answer
                        ).trim()
                      : label;

                  handleQuickOption(
                    label,
                    answer
                  );
                }
              );

              box.appendChild(
                btn
              );
            }
          );

          messagesContainer.appendChild(
            box
          );

          messagesContainer.scrollTop =
            messagesContainer.scrollHeight;
        }

        /*
         * ---------------------------------------------------------
         * QUICK OPTION FLOW
         * ---------------------------------------------------------
         */

        function handleQuickOption(
          label,
          answer
        ) {
          /*
           * Display what the visitor selected.
           */

          renderUserMessage(
            label
          );

          state.messages.push({
            role: 'user',
            text: label,
          });

          state.visitorMessageCount +=
            1;

          /*
           * Save the answer separately.
           * It will be shown after contact information.
           */

          state.pendingOptionAnswer =
            answer;

          state.pendingQuestion =
            '';

          state.contactReason =
            'quick-option';

          saveState();

          /*
           * If contact has already been collected,
           * show answer immediately.
           */

          if (
            state.contactCollected
          ) {
            showQuickOptionAnswer();
            return;
          }

          beginContactCollection(
            '',
            'quick-option'
          );
        }

        function showQuickOptionAnswer() {
          const answer =
            state.pendingOptionAnswer;

          state.pendingOptionAnswer =
            '';

          state.contactReason =
            null;

          if (!answer) {
            askAnythingElse();
            return;
          }

          renderBotMessage(
            answer,
            [],
            false,
            []
          );

          state.messages.push({
            role: 'bot',
            text: answer,
            options: [],
            cards: [],
          });

          saveState();

          setTimeout(
            function () {
              askAnythingElse();
            },
            150
          );
        }

        function askAnythingElse() {
          const text =
            'Is there anything else I can help you with?';

          renderBotMessage(
            text,
            [],
            false
          );

          state.messages.push({
            role: 'bot',
            text,
            options: [],
            cards: [],
          });

          saveState();
        }

        /*
         * ---------------------------------------------------------
         * PHONE
         * ---------------------------------------------------------
         */

        function formatPhoneAsTyped(
          value
        ) {
          const cleaned =
            String(value || '')
              .replace(
                /[^\d+]/g,
                ''
              );

          if (
            cleaned.startsWith('+') &&
            !cleaned.startsWith('+1')
          ) {
            return cleaned;
          }

          const digits =
            cleaned.replace(
              /\+/g,
              ''
            );

          if (
            digits.length <= 3
          ) {
            return digits;
          }

          if (
            digits.length <= 6
          ) {
            return `(${digits.slice(
              0,
              3
            )}) ${digits.slice(3)}`;
          }

          return `(${digits.slice(
            0,
            3
          )}) ${digits.slice(
            3,
            6
          )}-${digits.slice(
            6,
            10
          )}`;
        }

        /*
         * ---------------------------------------------------------
         * CONTACT COLLECTION
         * ---------------------------------------------------------
         */

        function removeContactInput() {
          const existing =
            document.getElementById(
              `ilf-contact-input-${botId}`
            );

          if (existing) {
            existing.remove();
          }

          inputArea.style.display =
            'flex';

          setContactActive(false);
        }

        function closeContactInput() {
          const currentStep =
            state.contactStep;

          state.contactStep =
            null;

          state.pendingQuestion =
            '';

          state.pendingOptionAnswer =
            '';

          state.contactReason =
            null;

          saveState();

          removeContactInput();

          setTimeout(
            function () {
              if (
                !state.ended &&
                inputField
              ) {
                inputField.focus();
              }
            },
            80
          );
        }

        /*
         * ---------------------------------------------------------
         * CONTACT INPUT
         * ---------------------------------------------------------
         */

        function showContactInput(
          step,
          options
        ) {
          removeContactInput();

          inputArea.style.display =
            'none';

          setContactActive(true);

          const wrapper =
            document.createElement(
              'div'
            );

          wrapper.id =
            `ilf-contact-input-${botId}`;

          wrapper.className =
            'ilf-contact-input-area ilf-contact-panel';

          const contactHeader =
            document.createElement(
              'div'
            );

          contactHeader.className =
            'ilf-contact-header';

          const label =
            document.createElement(
              'label'
            );

          label.className =
            'ilf-contact-label';

          const closeButton =
            document.createElement(
              'button'
            );

          closeButton.type =
            'button';

          closeButton.className =
            'ilf-contact-close';

          closeButton.textContent =
            '×';

          closeButton.title =
            'Close';

          closeButton.setAttribute(
            'aria-label',
            'Close contact form'
          );

          closeButton.addEventListener(
            'click',
            function () {
              closeContactInput();
            }
          );

          contactHeader.appendChild(
            label
          );

          contactHeader.appendChild(
            closeButton
          );

          /*
           * -------------------------------------------------------
           * NEW:
           * Description is inserted after the label and before
           * the textarea.
           * -------------------------------------------------------
           */

          let description = null;

          if (
            step === 'message'
          ) {
            description =
              document.createElement(
                'div'
              );

            description.className =
              'ilf-contact-description';

            description.textContent =
              'How can our support team help you?';

            wrapper.appendChild(
              contactHeader
            );

            wrapper.appendChild(
              description
            );
          } else {
            wrapper.appendChild(
              contactHeader
            );
          }

          const fieldWrap =
            document.createElement(
              'div'
            );

          fieldWrap.className =
            'ilf-contact-field-wrap';

          let field;

          if (
            step === 'message'
          ) {
            field =
              document.createElement(
                'textarea'
              );

            field.className =
              'ilf-contact-field';

            field.rows = 4;

            field.placeholder =
              'Tell us how we can help...';
          } else {
            field =
              document.createElement(
                'input'
              );

            field.className =
              'ilf-contact-field';

            field.type =
              step === 'email'
                ? 'email'
                : step === 'phone'
                  ? 'tel'
                  : 'text';

            if (
              step === 'name'
            ) {
              field.placeholder =
                'Enter your name';
            }

            if (
              step === 'email'
            ) {
              field.placeholder =
                'Enter your email address';
            }

            if (
              step === 'phone'
            ) {
              field.placeholder =
                'Enter your phone number';
            }
          }

          const button =
            document.createElement(
              'button'
            );

          button.type =
            'button';

          button.className =
            'ilf-contact-next';

          button.textContent =
            options &&
            options.buttonText
              ? options.buttonText
              : step === 'phone'
                ? 'Start Chat'
                : step === 'message'
                  ? 'Send Message'
                  : 'Next';

          if (
            step === 'name'
          ) {
            label.textContent =
              'Your name';
          }

          if (
            step === 'email'
          ) {
            label.textContent =
              'Your email';
          }

          if (
            step === 'phone'
          ) {
            label.textContent =
              'Your phone number';
          }

          if (
            step === 'message'
          ) {
            label.textContent =
              'Message';
          }

          /*
           * If this is NOT message step, the normal structure is:
           *
           * label
           * field
           * button
           */

          if (
            step !== 'message'
          ) {
            /*
             * Header already contains label.
             */
          }

          fieldWrap.appendChild(
            field
          );

          fieldWrap.appendChild(
            button
          );

          wrapper.appendChild(
            fieldWrap
          );

          inputArea.parentNode.insertBefore(
            wrapper,
            inputArea
          );

          setContactActive(true);

          setTimeout(
            function () {
              field.focus();
            },
            80
          );

          if (
            step === 'phone'
          ) {
            field.addEventListener(
              'input',
              function (event) {
                event.target.value =
                  formatPhoneAsTyped(
                    event.target.value
                  );
              }
            );
          }

          function submitStep() {
            const value =
              field.value.trim();

            if (!value) {
              field.focus();
              return;
            }

            if (
              step === 'email'
            ) {
              const emailPattern =
                /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

              if (
                !emailPattern.test(
                  value
                )
              ) {
                field.focus();
                return;
              }
            }

            if (
              step === 'phone'
            ) {
              const digits =
                value.replace(
                  /\D/g,
                  ''
                );

              if (
                digits.length < 7
              ) {
                field.focus();
                return;
              }
            }

            button.disabled =
              true;

            /*
             * NAME
             */

            if (
              step === 'name'
            ) {
              state.visitorIdentity = {
                name: value,
                email: '',
                phone: '',
              };

              state.contactStep =
                'email';

              saveState();

              showContactInput(
                'email'
              );

              return;
            }

            /*
             * EMAIL
             */

            if (
              step === 'email'
            ) {
              state.visitorIdentity.email =
                value;

              state.contactStep =
                'phone';

              saveState();

              showContactInput(
                'phone'
              );

              return;
            }

            /*
             * PHONE
             */

            if (
              step === 'phone'
            ) {
              state.visitorIdentity.phone =
                value;

              state.contactCollected =
                true;

              state.contactStep =
                null;

              saveState();

              removeContactInput();

              /*
               * Display Name + Email + Phone
               * on USER side.
               */

              renderContactSummary();

              /*
               * Thank-you message.
               */

              const thankYou =
                'Thank you for providing your contact information.';

              renderBotMessage(
                thankYou,
                [],
                false
              );

              state.messages.push({
                role: 'bot',
                text: thankYou,
                options: [],
                cards: [],
              });

              saveState();

              /*
               * -------------------------------------------------
               * QUICK OPTION FLOW
               * -------------------------------------------------
               */

              if (
                state.contactReason ===
                  'quick-option'
              ) {
                setTimeout(
                  function () {
                    showQuickOptionAnswer();
                  },
                  150
                );

                return;
              }

              /*
               * -------------------------------------------------
               * NORMAL "SOMETHING ELSE" / USER QUESTION FLOW
               * -------------------------------------------------
               */

              const pending =
                state.pendingQuestion;

              state.pendingQuestion =
                '';

              state.contactReason =
                null;

              saveState();

              if (pending) {
                setTimeout(
                  function () {
                    sendMessageToApi(
                      pending
                    );
                  },
                  180
                );
              }

              return;
            }

            /*
             * -------------------------------------------------
             * SUPPORT MESSAGE
             * -------------------------------------------------
             */

            if (
              step === 'message'
            ) {
              submitSupportMessage(
                value
              );
            }
          }

          button.addEventListener(
            'click',
            submitStep
          );

          field.addEventListener(
            'keydown',
            function (event) {
              if (
                event.key ===
                  'Enter' &&
                step !== 'message'
              ) {
                event.preventDefault();
                submitStep();
              }

              if (
                event.key ===
                  'Enter' &&
                event.ctrlKey &&
                step === 'message'
              ) {
                event.preventDefault();
                submitStep();
              }
            }
          );
        }

        /*
         * ---------------------------------------------------------
         * BEGIN CONTACT COLLECTION
         * ---------------------------------------------------------
         */

        function beginContactCollection(
          question,
          reason
        ) {
          state.pendingQuestion =
            question || '';

          state.contactStep =
            'name';

          state.contactReason =
            reason ||
            'question';

          saveState();

          renderBotMessage(
            'In case we get disconnected, please provide your information first.',
            [],
            false
          );

          state.messages.push({
            role: 'bot',
            text:
              'In case we get disconnected, please provide your information first.',
            options: [],
            cards: [],
          });

          saveState();

          setTimeout(
            function () {
              showContactInput(
                'name'
              );
            },
            120
          );
        }

        /*
         * ---------------------------------------------------------
         * SUPPORT MESSAGE
         * ---------------------------------------------------------
         */

        function showSupportMessageField() {
          removeContactInput();

          state.contactStep =
            'message';

          state.contactReason =
            'support';

          saveState();

          /*
           * The message field itself now contains:
           *
           * Message
           * How can our support team help you?
           * [textarea]
           * [Send Message]
           *
           * Therefore we DO NOT render the old duplicate
           * bot message above the field.
           */

          setTimeout(
            function () {
              showContactInput(
                'message',
                {
                  buttonText:
                    'Send Message',
                }
              );
            },
            80
          );
        }

        /*
         * ---------------------------------------------------------
         * SUBMIT SUPPORT MESSAGE
         * ---------------------------------------------------------
         */

        async function submitSupportMessage(
          message
        ) {
          const contactInput =
            document.getElementById(
              `ilf-contact-input-${botId}`
            );

          if (contactInput) {
            const button =
              contactInput.querySelector(
                '.ilf-contact-next'
              );

            if (button) {
              button.disabled =
                true;

              button.textContent =
                'Sending...';
            }
          }

          /*
           * NEW:
           *
           * Display the actual textarea content on the
           * USER side before sending the API request.
           */

          renderContactMessage(
            message
          );

          saveState();

          try {
            const response =
              await fetch(
                `${baseUrl}/api/leads`,
                {
                  method: 'POST',

                  headers: {
                    'Content-Type':
                      'application/json',
                  },

                  body: JSON.stringify({
                    botId,

                    name:
                      state.visitorIdentity &&
                      state.visitorIdentity.name
                        ? state.visitorIdentity.name
                        : undefined,

                    email:
                      state.visitorIdentity &&
                      state.visitorIdentity.email
                        ? state.visitorIdentity.email
                        : undefined,

                    phone:
                      state.visitorIdentity &&
                      state.visitorIdentity.phone
                        ? state.visitorIdentity.phone
                        : undefined,

                    message,

                    sourceUrl:
                      window.location.href,
                  }),
                }
              );

            if (!response.ok) {
              throw new Error(
                'Support message failed'
              );
            }

            removeContactInput();

            state.contactStep =
              null;

            state.contactReason =
              null;

            saveState();

            const confirmation =
              'Thank you. Your message has been sent to our support team.';

            renderBotMessage(
              confirmation,
              [],
              false
            );

            state.messages.push({
              role: 'bot',
              text: confirmation,
              options: [],
              cards: [],
            });

            saveState();
          } catch (err) {
            console.error(
              '[ILF Widget] Support message error',
              err
            );

            const contactInput =
              document.getElementById(
                `ilf-contact-input-${botId}`
              );

            if (contactInput) {
              const button =
                contactInput.querySelector(
                  '.ilf-contact-next'
                );

              if (button) {
                button.disabled =
                  false;

                button.textContent =
                  'Send Message';
              }
            }
          }
        }

        /*
         * ---------------------------------------------------------
         * CONTACT DETECTION
         * ---------------------------------------------------------
         */

        const CONTACT_RE =
          /contact\s*(us|support)|talk\s*to\s*(a\s*|our\s*)?(support|human|team|agent|someone)|speak\s*(to|with)\s*(a\s*|our\s*)?(support|human|team|agent|someone)|open\s*a\s*ticket|get\s*in\s*touch|customer\s*support|support\s*team/i;

        function isContactTrigger(
          text
        ) {
          return (
            !!text &&
            CONTACT_RE.test(text)
          );
        }

        /*
         * ---------------------------------------------------------
         * HISTORY
         * ---------------------------------------------------------
         */

        function renderConversationHistory() {
          messagesContainer.innerHTML =
            '';

          state.messages.forEach(
            function (
              message,
              index
            ) {
              const isLast =
                index ===
                state.messages.length -
                  1;

              if (
                message.role ===
                'user'
              ) {
                renderUserMessage(
                  message.text
                );
              } else {
                renderBotMessage(
                  message.text,
                  message.options,
                  isLast,
                  message.cards
                );
              }
            }
          );

          /*
           * Only display initial quick options when
           * there is no restored conversation.
           */

          if (
            !state.contactCollected &&
            !state.contactStep &&
            !restored
          ) {
            renderQuickOptions();
          }

          if (
            state.contactStep ===
            'name'
          ) {
            showContactInput(
              'name'
            );
          }

          if (
            state.contactStep ===
            'email'
          ) {
            showContactInput(
              'email'
            );
          }

          if (
            state.contactStep ===
            'phone'
          ) {
            showContactInput(
              'phone'
            );
          }

          if (
            state.contactStep ===
            'message'
          ) {
            showContactInput(
              'message',
              {
                buttonText:
                  'Send Message',
              }
            );
          }

          if (state.ended) {
            renderEndedBlock();
          }

          messagesContainer.scrollTop =
            messagesContainer.scrollHeight;
        }

        /*
         * ---------------------------------------------------------
         * SEND MESSAGE
         * ---------------------------------------------------------
         *
         * presetOption is supplied when a quick option is
         * clicked.
         */

        async function sendMessage(
          presetText,
          presetOption
        ) {
          if (state.ended) {
            return;
          }

          if (state.contactStep) {
            return;
          }

          const text =
            presetText !== undefined
              ? String(
                  presetText
                ).trim()
              : inputField.value.trim();

          if (!text) {
            return;
          }

          if (
            presetText ===
            undefined
          ) {
            inputField.value =
              '';
          }

          const optionsBox =
            document.getElementById(
              `ilf-options-container-${botId}`
            );

          if (optionsBox) {
            optionsBox.style.display =
              'none';
          }

          /*
           * If this is a quick option, use the dedicated
           * quick-option flow.
           */

          if (
            presetOption &&
            typeof presetOption ===
              'object'
          ) {
            const answer =
              presetOption.answer
                ? String(
                    presetOption.answer
                  ).trim()
                : text;

            handleQuickOption(
              text,
              answer
            );

            return;
          }

          /*
           * Normal user message.
           */

          renderUserMessage(
            text
          );

          state.messages.push({
            role: 'user',
            text,
          });

          state.visitorMessageCount +=
            1;

          saveState();

          /*
           * SUPPORT REQUEST
           */

          if (
            isContactTrigger(
              text
            )
          ) {
            if (
              state.contactCollected
            ) {
              showSupportMessageField();
            } else {
              beginContactCollection(
                '',
                'support'
              );
            }

            return;
          }

          /*
           * FIRST REAL QUESTION
           *
           * Collect contact information first.
           */

          if (
            !state.contactCollected
          ) {
            beginContactCollection(
              text,
              'question'
            );

            return;
          }

          /*
           * Contact already collected.
           * Send directly to AI.
           */

          await sendMessageToApi(
            text
          );
        }

        /*
         * ---------------------------------------------------------
         * API
         * ---------------------------------------------------------
         */

        async function sendMessageToApi(
          text
        ) {
          const thinking =
            showThinking();

          let replyText =
            'Sorry, something went wrong processing your request.';

          let replyOptions =
            [];

          let replyCards =
            [];

          try {
            /*
             * Contact summary and contact message are
             * excluded from AI history.
             */

            const history =
              state.messages
                .filter(
                  function (
                    message
                  ) {
                    return (
                      !message.contactSummary &&
                      !message.contactMessage
                    );
                  }
                )
                .slice(0, -1)
                .slice(-8)
                .map(
                  function (
                    message
                  ) {
                    return {
                      role:
                        message.role ===
                        'user'
                          ? 'user'
                          : 'assistant',

                      content:
                        message.text,
                    };
                  }
                );

            const response =
              await fetch(
                `${baseUrl}/api/chat`,
                {
                  method: 'POST',

                  headers: {
                    'Content-Type':
                      'application/json',
                  },

                  body: JSON.stringify({
                    botId,

                    message: text,

                    history,

                    sessionId:
                      state.sessionId,

                    visitorName:
                      state.visitorIdentity
                        ? state
                            .visitorIdentity
                            .name
                        : undefined,

                    visitorEmail:
                      state.visitorIdentity
                        ? state
                            .visitorIdentity
                            .email
                        : undefined,

                    visitorPhone:
                      state.visitorIdentity
                        ? state
                            .visitorIdentity
                            .phone
                        : undefined,

                    persist:
                      state.persistChat,
                  }),
                }
              );

            const data =
              await response.json();

            replyText =
              data.reply ||
              data.error ||
              replyText;

            replyOptions =
              Array.isArray(
                data.options
              )
                ? data.options
                : [];

            replyCards =
              Array.isArray(
                data.cards
              )
                ? data.cards
                : [];
          } catch (err) {
            console.error(
              '[ILF Widget] Chat API error',
              err
            );

            replyText =
              'Network error. Could not reach the AI engine.';
          }

          if (thinking) {
            thinking.remove();
          }

          renderBotMessage(
            replyText,
            replyOptions,
            true,
            replyCards
          );

          state.messages.push({
            role: 'bot',
            text: replyText,
            options:
              replyOptions,
            cards:
              replyCards,
          });

          saveState();
        }

        /*
         * ---------------------------------------------------------
         * END CHAT
         * ---------------------------------------------------------
         */

        function renderEndedBlock() {
          if (
            document.getElementById(
              `ilf-ended-${botId}`
            )
          ) {
            return;
          }

          const block =
            document.createElement(
              'div'
            );

          block.id =
            `ilf-ended-${botId}`;

          block.className =
            'ilf-ended-block';

          block.innerHTML = `
            <p>
              This conversation has ended.
            </p>

            <button
              type="button"
              class="ilf-restart-btn"
            >
              Start New Chat
            </button>
          `;

          messagesContainer.appendChild(
            block
          );

          block
            .querySelector(
              '.ilf-restart-btn'
            )
            .addEventListener(
              'click',
              restartChat
            );
        }

        function buildTranscriptText() {
          const botLabel =
            config.botName ||
            'Assistant';

          const lines =
            state.messages.map(
              function (
                message
              ) {
                const speaker =
                  message.role ===
                  'user'
                    ? 'You'
                    : botLabel;

                return (
                  `${speaker}: ${message.text}`
                );
              }
            );

          return (
            `Chat Transcript — ${botLabel}\n` +
            `${new Date().toLocaleString()}\n` +
            `${'='.repeat(40)}\n\n` +
            lines.join('\n\n') +
            '\n'
          );
        }

        function downloadTranscript() {
          try {
            const blob =
              new Blob(
                [
                  buildTranscriptText(),
                ],
                {
                  type:
                    'text/plain;charset=utf-8',
                }
              );

            const url =
              URL.createObjectURL(
                blob
              );

            const a =
              document.createElement(
                'a'
              );

            a.href = url;

            a.download =
              `chat-transcript-${botId}-${Date.now()}.txt`;

            document.body.appendChild(
              a
            );

            a.click();

            a.remove();

            setTimeout(
              function () {
                URL.revokeObjectURL(
                  url
                );
              },
              1000
            );
          } catch (err) {
            console.error(
              '[ILF Widget] Transcript failed',
              err
            );
          }
        }

        function endChat() {
          if (state.ended) {
            return;
          }

          if (
            !confirm(
              'Are you sure you want to end this chat?'
            )
          ) {
            return;
          }

          if (
            confirm(
              'Would you like to download a transcript of this chat?'
            )
          ) {
            downloadTranscript();
          }

          state.ended =
            true;

          saveState();

          inputField.disabled =
            true;

          sendBtn.disabled =
            true;

          menuEndBtn.disabled =
            true;

          menuTicketBtn.disabled =
            true;

          removeContactInput();

          renderEndedBlock();
        }

        function resetConversationState() {
          try {
            localStorage.removeItem(
              STORAGE_KEY
            );
          } catch (err) {}

          state.sessionId =
            createSessionId();

          state.messages = [
            {
              role: 'bot',
              text: welcomeMessage,
              cards: [],
            },
          ];

          state.visitorMessageCount =
            0;

          state.contactCollected =
            false;

          state.contactStep =
            null;

          state.pendingQuestion =
            '';

          state.pendingOptionAnswer =
            '';

          state.contactReason =
            null;

          state.ended =
            false;

          state.visitorIdentity =
            null;

          state.persistChat =
            true;

          messagesContainer.innerHTML =
            '';

          removeContactInput();

          renderBotMessage(
            welcomeMessage,
            [],
            false,
            []
          );

          renderQuickOptions();

          inputField.disabled =
            false;

          sendBtn.disabled =
            false;

          menuEndBtn.disabled =
            false;

          menuTicketBtn.disabled =
            false;

          saveState();
        }

        function restartChat() {
          resetConversationState();
        }

        /*
         * ---------------------------------------------------------
         * MENU ACTIONS
         * ---------------------------------------------------------
         */

        menuTranscriptBtn.addEventListener(
          'click',
          function () {
            menuDropdown.classList.remove(
              'open'
            );

            downloadTranscript();
          }
        );

        menuTicketBtn.addEventListener(
          'click',
          function () {
            menuDropdown.classList.remove(
              'open'
            );

            if (
              state.contactCollected
            ) {
              showSupportMessageField();
            } else {
              beginContactCollection(
                '',
                'support'
              );
            }
          }
        );

        menuEndBtn.addEventListener(
          'click',
          function () {
            menuDropdown.classList.remove(
              'open'
            );

            endChat();
          }
        );

        /*
         * ---------------------------------------------------------
         * CARDS
         * ---------------------------------------------------------
         */

        function siteLogoUrl(
          pageUrl
        ) {
          try {
            const host =
              new URL(
                pageUrl
              ).hostname;

            return (
              'https://www.google.com/s2/favicons?sz=128&domain=' +
              encodeURIComponent(
                host
              )
            );
          } catch (err) {
            return null;
          }
        }

        function playIconSvg() {
          return `
            <svg
              viewBox="0 0 24 24"
              fill="white"
            >
              <circle
                cx="12"
                cy="12"
                r="11"
                fill="rgba(0,0,0,.35)"
              />

              <path
                d="M10 8l6 4-6 4V8z"
                fill="white"
              />
            </svg>
          `;
        }

        function openVideoModal(
          card
        ) {
          const backdrop =
            document.createElement(
              'div'
            );

          backdrop.className =
            'ilf-video-modal-backdrop';

          const modal =
            document.createElement(
              'div'
            );

          modal.className =
            'ilf-video-modal';

          const close =
            document.createElement(
              'button'
            );

          close.className =
            'ilf-video-modal-close';

          close.type = 'button';

          close.textContent =
            '×';

          let player;

          if (
            /\.(mp4|webm|ogg)(\?|$)/i.test(
              card.embedUrl
            )
          ) {
            player =
              document.createElement(
                'video'
              );

            player.src =
              card.embedUrl;

            player.controls =
              true;

            player.autoplay =
              true;

            player.playsInline =
              true;
          } else {
            player =
              document.createElement(
                'iframe'
              );

            player.src =
              card.embedUrl;

            player.allow =
              'autoplay; encrypted-media; picture-in-picture';

            player.allowFullscreen =
              true;
          }

          modal.appendChild(
            close
          );

          modal.appendChild(
            player
          );

          backdrop.appendChild(
            modal
          );

          document.body.appendChild(
            backdrop
          );

          function closeModal() {
            backdrop.remove();
          }

          close.addEventListener(
            'click',
            closeModal
          );

          backdrop.addEventListener(
            'click',
            function (event) {
              if (
                event.target ===
                backdrop
              ) {
                closeModal();
              }
            }
          );
        }

        function buildCardEl(
          card
        ) {
          const element =
            document.createElement(
              card.type ===
                'video'
                ? 'div'
                : 'a'
            );

          element.className =
            'ilf-card';

          if (
            card.type === 'page'
          ) {
            element.href =
              card.url;

            element.target =
              '_blank';

            element.rel =
              'noopener noreferrer';
          }

          const imageWrap =
            document.createElement(
              'div'
            );

          imageWrap.className =
            'ilf-card-img-wrap';

          const fallback =
            siteLogoUrl(
              card.url
            );

          const imageUrl =
            card.image ||
            fallback;

          if (imageUrl) {
            const image =
              document.createElement(
                'img'
              );

            image.src =
              imageUrl;

            image.alt =
              card.title ||
              '';

            image.loading =
              'lazy';

            image.addEventListener(
              'error',
              function () {
                if (
                  card.image &&
                  fallback &&
                  image.src !==
                    fallback
                ) {
                  image.src =
                    fallback;

                  imageWrap.classList.add(
                    'ilf-card-logo-fallback'
                  );
                } else {
                  image.remove();
                }
              }
            );

            imageWrap.appendChild(
              image
            );
          }

          if (
            card.type ===
            'video'
          ) {
            const overlay =
              document.createElement(
                'div'
              );

            overlay.className =
              'ilf-play-overlay';

            overlay.innerHTML =
              playIconSvg();

            imageWrap.appendChild(
              overlay
            );

            element.addEventListener(
              'click',
              function () {
                if (
                  state.contactStep
                ) {
                  return;
                }

                openVideoModal(
                  card
                );
              }
            );
          }

          const title =
            document.createElement(
              'div'
            );

          title.className =
            'ilf-card-title';

          title.textContent =
            card.title ||
            card.url ||
            '';

          element.appendChild(
            imageWrap
          );

          element.appendChild(
            title
          );

          return element;
        }

        function renderCards(
          cards
        ) {
          if (
            !cards ||
            !cards.length
          ) {
            return;
          }

          const wrap =
            document.createElement(
              'div'
            );

          wrap.className =
            cards.length > 1
              ? 'ilf-cards-slider'
              : 'ilf-cards-single';

          cards.forEach(
            function (card) {
              wrap.appendChild(
                buildCardEl(
                  card
                )
              );
            }
          );

          messagesContainer.appendChild(
            wrap
          );
        }

        /*
         * ---------------------------------------------------------
         * EVENTS
         * ---------------------------------------------------------
         */

        sendBtn.addEventListener(
          'click',
          function () {
            if (
              state.contactStep
            ) {
              return;
            }

            sendMessage();
          }
        );

        inputField.addEventListener(
          'keydown',
          function (event) {
            if (
              event.key ===
              'Enter'
            ) {
              event.preventDefault();

              if (
                state.contactStep
              ) {
                return;
              }

              sendMessage();
            }
          }
        );

        /*
         * ---------------------------------------------------------
         * STORAGE SYNC
         * ---------------------------------------------------------
         */

        window.addEventListener(
          'storage',
          function (event) {
            if (
              event.key !==
                STORAGE_KEY ||
              !event.newValue
            ) {
              return;
            }

            try {
              const updated =
                JSON.parse(
                  event.newValue
                );

              if (
                typeof updated.isOpen ===
                  'boolean' &&
                updated.isOpen !==
                  chatBox.classList.contains(
                    'open'
                  )
              ) {
                setOpen(
                  updated.isOpen
                );
              }
            } catch (err) {}
          }
        );

        /*
         * ---------------------------------------------------------
         * INITIAL RENDER
         * ---------------------------------------------------------
         */

        if (
          !state.messages[0] ||
          !state.messages[0].text
        ) {
          state.messages = [
            {
              role: 'bot',
              text: welcomeMessage,
              cards: [],
            },
          ];
        }

        renderConversationHistory();

        if (state.isOpen) {
          setOpen(true);
        }

        if (state.ended) {
          inputField.disabled =
            true;

          sendBtn.disabled =
            true;

          menuEndBtn.disabled =
            true;

          menuTicketBtn.disabled =
            true;
        }

        if (state.contactStep) {
          setContactActive(true);
        }

        saveState();

        console.log(
          `[ILF Widget] ${
            config.botName ||
            'Chat Assistant'
          } loaded successfully.`
        );
      })
      .catch(
        function (error) {
          console.error(
            '[ILF Widget] Initialization failed:',
            error
          );
        }
      );
  }

  if (
    document.readyState ===
    'loading'
  ) {
    document.addEventListener(
      'DOMContentLoaded',
      initWidget
    );
  } else {
    initWidget();
  }
})();