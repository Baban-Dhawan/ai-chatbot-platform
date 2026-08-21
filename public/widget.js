(function () {
  function initWidget() {
    const scriptTag =
      document.currentScript ||
      document.querySelector('script[data-bot-id]');

    if (!scriptTag) return;

    const botId = scriptTag.getAttribute('data-bot-id');
    if (!botId) return;

    const baseUrl = new URL(scriptTag.src).origin;

    const existingContainer = document.getElementById(
      `ilf-widget-container-${botId}`
    );

    if (existingContainer) existingContainer.remove();

    const existingStyle = document.getElementById(
      `ilf-custom-style-${botId}`
    );

    if (existingStyle) existingStyle.remove();

    fetch(`${baseUrl}/api/bot?botId=${encodeURIComponent(botId)}&t=${Date.now()}`)
      .then((res) => res.json())
      .then((config) => {
        if (!config || config.botActive === false) return;

        /* ============================================================
           CONFIG
        ============================================================ */

        const themeColor = config.themeColor || '#7C3AED';
        const textColor = config.textColor || '#172033';
        const bgColor = config.bgColor || '#FFFFFF';

        const position = config.position || 'bottom-right';

        const padding = config.padding
          ? `${config.padding}px`
          : '14px';

        const iconPadding = config.iconPadding
          ? `${config.iconPadding}px`
          : '12px';

        const customCss = config.customCss || '';

        const welcomeMessage =
          config.welcomeMessage ||
          'Hello! How can I help you today?';

        const quickOptions = Array.isArray(config.quickOptions)
          ? config.quickOptions
          : [];

        const leadCaptureEnabled =
          !!config.leadCaptureEnabled;

        const leadCapturePrompt =
          config.leadCapturePrompt ||
          "Want us to follow up? Leave your details and we'll get back to you.";

        const leadCaptureTriggerCount =
          Number(config.leadCaptureTriggerCount) || 0;

        const sessionTimeoutMinutes =
          Number(config.sessionTimeout) || 30;

        const preChatFormEnabled =
          !!config.preChatFormEnabled;

        const hasOptions = quickOptions.length > 0;

        /* ============================================================
           POSITION
        ============================================================ */

        let posStyles = `
          bottom: 24px;
          right: 24px;
          flex-direction: column;
          align-items: flex-end;
        `;

        if (position === 'bottom-left') {
          posStyles = `
            bottom: 24px;
            left: 24px;
            flex-direction: column;
            align-items: flex-start;
          `;
        }

        if (position === 'top-right') {
          posStyles = `
            top: 24px;
            right: 24px;
            flex-direction: column-reverse;
            align-items: flex-end;
          `;
        }

        if (position === 'top-left') {
          posStyles = `
            top: 24px;
            left: 24px;
            flex-direction: column-reverse;
            align-items: flex-start;
          `;
        }

        /* ============================================================
           PREMIUM CSS
        ============================================================ */

        const styleElement = document.createElement('style');

        styleElement.id = `ilf-custom-style-${botId}`;

        styleElement.innerHTML = `

          /* ==========================================================
             ROOT
          ========================================================== */

          .ilf-widget-wrapper {
            position: fixed !important;
            z-index: 2147483000 !important;

            display: flex !important;
            gap: 14px;

            ${posStyles}

            font-family:
              Inter,
              ui-sans-serif,
              system-ui,
              -apple-system,
              BlinkMacSystemFont,
              "Segoe UI",
              sans-serif;

            isolation: isolate;
          }

          /* ==========================================================
             TRIGGER
          ========================================================== */

          .ilf-trigger-btn {
            position: relative;

            width: 58px !important;
            height: 58px !important;

            padding: ${iconPadding} !important;

            border: 1px solid rgba(255,255,255,.28) !important;
            outline: none !important;

            border-radius: 50% !important;

            background:
              radial-gradient(
                circle at 30% 20%,
                rgba(255,255,255,.38),
                transparent 28%
              ),
              linear-gradient(
                135deg,
                ${themeColor},
                color-mix(in srgb, ${themeColor} 65%, #000)
              ) !important;

            color: #fff !important;

            display: flex !important;
            align-items: center !important;
            justify-content: center !important;

            cursor: pointer !important;

            box-shadow:
              0 10px 25px rgba(0,0,0,.20),
              0 0 0 1px rgba(255,255,255,.08) inset,
              0 0 35px color-mix(
                in srgb,
                ${themeColor} 30%,
                transparent
              ) !important;

            transition:
              transform .3s cubic-bezier(.2,.8,.2,1),
              box-shadow .3s ease,
              filter .3s ease !important;

            animation: ilfFloat_${botId} 4s ease-in-out infinite;
          }

          .ilf-trigger-btn::before {
            content: "";

            position: absolute;
            inset: -6px;

            border-radius: 50%;

            border: 1px solid
              color-mix(
                in srgb,
                ${themeColor} 35%,
                transparent
              );

            animation: ilfPulse_${botId} 2.8s ease-out infinite;

            pointer-events: none;
          }

          .ilf-trigger-btn::after {
            content: "";

            position: absolute;

            width: 8px;
            height: 8px;

            top: 3px;
            right: 5px;

            border-radius: 50%;

            background: #6EE7B7;

            box-shadow:
              0 0 0 3px rgba(110,231,183,.16),
              0 0 12px rgba(110,231,183,.9);
          }

          .ilf-trigger-btn:hover {
            transform:
              translateY(-4px)
              scale(1.05);

            filter: brightness(1.08);

            box-shadow:
              0 16px 35px rgba(0,0,0,.25),
              0 0 45px color-mix(
                in srgb,
                ${themeColor} 42%,
                transparent
              ) !important;
          }

          .ilf-trigger-btn:active {
            transform: scale(.96);
          }

          @keyframes ilfFloat_${botId} {
            0%,100% {
              transform: translateY(0);
            }

            50% {
              transform: translateY(-4px);
            }
          }

          @keyframes ilfPulse_${botId} {
            0% {
              transform: scale(.92);
              opacity: .65;
            }

            70% {
              transform: scale(1.12);
              opacity: 0;
            }

            100% {
              opacity: 0;
            }
          }

          /* ==========================================================
             CHAT WINDOW
          ========================================================== */

          .ilf-chat-window {
            position: relative;

            display: none;

            flex-direction: column;

            width: 370px;
            height: 570px;

            max-width: calc(100vw - 28px);
            max-height: calc(100vh - 110px);

            background:
              linear-gradient(
                145deg,
                rgba(255,255,255,.98),
                rgba(248,250,252,.97)
              ) !important;

            color: ${textColor} !important;

            padding: 0 !important;

            border-radius: 22px !important;

            border:
              1px solid rgba(255,255,255,.75) !important;

            box-shadow:
              0 30px 80px rgba(15,23,42,.20),
              0 10px 30px rgba(15,23,42,.10),
              0 0 0 1px rgba(15,23,42,.04) !important;

            overflow: visible;

            box-sizing: border-box;

            backdrop-filter: blur(22px);
            -webkit-backdrop-filter: blur(22px);

            transform-origin:
              ${position.includes('top') ? 'top' : 'bottom'}
              ${position.includes('left') ? 'left' : 'right'};

            animation:
              ilfChatOpen_${botId}
              .42s
              cubic-bezier(.16,1,.3,1);
          }

          .ilf-chat-window.open {
            display: flex !important;
          }

          @keyframes ilfChatOpen_${botId} {
            from {
              opacity: 0;
              transform:
                translateY(14px)
                scale(.94);
            }

            to {
              opacity: 1;
              transform:
                translateY(0)
                scale(1);
            }
          }

          /* ==========================================================
             HEADER
          ========================================================== */

          .ilf-chat-header {
            position: relative;

            flex-shrink: 0;

            min-height: 68px;

            padding: 12px 14px;

            border-radius: 22px 22px 0 0;

            background:
              radial-gradient(
                circle at 10% 0%,
                rgba(255,255,255,.25),
                transparent 30%
              ),
              linear-gradient(
                135deg,
                ${themeColor},
                color-mix(in srgb, ${themeColor} 72%, #0f172a)
              ) !important;

            color: #fff !important;

            display: flex;

            justify-content: space-between;

            align-items: center;

            box-shadow:
              0 8px 25px
              color-mix(
                in srgb,
                ${themeColor} 20%,
                transparent
              );

            overflow: visible;

            z-index: 100;
          }

          .ilf-chat-header::after {
            content: "";

            position: absolute;

            left: 18px;
            right: 18px;
            bottom: 0;

            height: 1px;

            background:
              linear-gradient(
                90deg,
                transparent,
                rgba(255,255,255,.4),
                transparent
              );
          }

          .ilf-header-brand {
            display: flex;
            align-items: center;
            gap: 10px;

            min-width: 0;
          }

          .ilf-header-logo {
            width: 38px;
            height: 38px;

            border-radius: 12px;

            object-fit: cover;

            flex-shrink: 0;

            background: rgba(255,255,255,.15);

            border:
              1px solid rgba(255,255,255,.25);

            box-shadow:
              0 5px 15px rgba(0,0,0,.12);
          }

          .ilf-header-logo-fallback {
            width: 38px;
            height: 38px;

            display: flex;
            align-items: center;
            justify-content: center;

            border-radius: 12px;

            background:
              rgba(255,255,255,.16);

            border:
              1px solid rgba(255,255,255,.25);

            font-size: 17px;
          }

          .ilf-header-copy {
            min-width: 0;
          }

          .ilf-header-title {
            display: block;

            font-size: 14px;
            font-weight: 750;

            letter-spacing: -.01em;

            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
          }

          .ilf-header-status {
            display: flex;

            align-items: center;

            gap: 5px;

            margin-top: 3px;

            font-size: 10px;

            opacity: .78;
          }

          .ilf-status-dot {
            width: 6px;
            height: 6px;

            border-radius: 50%;

            background: #6EE7B7;

            box-shadow:
              0 0 9px rgba(110,231,183,.9);
          }

          /* ==========================================================
             HEADER ACTIONS
          ========================================================== */

          .ilf-header-actions {
            position: relative;

            z-index: 999999;

            display: flex;

            align-items: center;

            gap: 3px;

            flex-shrink: 0;
          }

          .ilf-icon-btn {
            width: 31px;
            height: 31px;

            display: flex;
            align-items: center;
            justify-content: center;

            background: rgba(255,255,255,.10);

            border:
              1px solid rgba(255,255,255,.13);

            color: #fff;

            cursor: pointer;

            font-size: 15px;

            padding: 0;

            line-height: 1;

            border-radius: 9px;

            transition:
              background .2s ease,
              transform .2s ease;
          }

          .ilf-icon-btn:hover {
            background: rgba(255,255,255,.22);

            transform: translateY(-1px);
          }

          /* ==========================================================
             MENU
             IMPORTANT: ABOVE EVERYTHING
          ========================================================== */

          .ilf-menu-dropdown {
            position: absolute !important;

            top: calc(100% + 9px) !important;

            right: 0 !important;

            left: auto !important;

            margin: 0 !important;

            width: 190px !important;

            min-width: 190px !important;

            padding: 6px !important;

            background:
              rgba(255,255,255,.98) !important;

            color: #172033 !important;

            border-radius: 14px !important;

            box-shadow:
              0 22px 55px rgba(15,23,42,.22),
              0 5px 15px rgba(15,23,42,.10) !important;

            border:
              1px solid rgba(15,23,42,.08) !important;

            overflow: hidden !important;

            z-index: 2147483647 !important;

            display: none;

            animation:
              ilfMenuOpen_${botId}
              .2s
              cubic-bezier(.16,1,.3,1);
          }

          .ilf-menu-dropdown.open {
            display: block !important;
          }

          @keyframes ilfMenuOpen_${botId} {
            from {
              opacity: 0;
              transform:
                translateY(-5px)
                scale(.96);
            }

            to {
              opacity: 1;
              transform:
                translateY(0)
                scale(1);
            }
          }

          .ilf-menu-item {
            display: flex !important;

            align-items: center;

            width: 100% !important;

            min-height: 38px;

            text-align: left;

            background: transparent !important;

            border: none !important;

            padding: 9px 10px !important;

            font-size: 12px;

            font-weight: 600;

            color: #273247 !important;

            cursor: pointer;

            border-radius: 9px;

            transition:
              background .15s ease,
              transform .15s ease;
          }

          .ilf-menu-item:hover {
            background: #f5f3ff !important;

            color: ${themeColor} !important;

            transform: translateX(2px);
          }

          .ilf-menu-item + .ilf-menu-item {
            border-top: none !important;
          }

          /* ==========================================================
             MESSAGES
          ========================================================== */

          .ilf-messages {
            flex: 1;

            min-height: 0;

            overflow-y: auto;

            overflow-x: hidden;

            padding: 18px 15px 14px;

            scroll-behavior: smooth;

            background:
              radial-gradient(
                circle at 100% 0%,
                color-mix(
                  in srgb,
                  ${themeColor} 5%,
                  transparent
                ),
                transparent 35%
              ),
              linear-gradient(
                180deg,
                rgba(248,250,252,.72),
                rgba(255,255,255,.95)
              );
          }

          .ilf-messages::-webkit-scrollbar {
            width: 5px;
          }

          .ilf-messages::-webkit-scrollbar-track {
            background: transparent;
          }

          .ilf-messages::-webkit-scrollbar-thumb {
            background: rgba(100,116,139,.18);

            border-radius: 99px;
          }

          /* ==========================================================
             BOT MESSAGE
          ========================================================== */

          .ilf-msg-bot {
            position: relative;

            width: fit-content;

            max-width: 88%;

            margin-bottom: 9px;

            padding: 10px 12px;

            background:
              linear-gradient(
                145deg,
                rgba(255,255,255,.98),
                rgba(248,250,252,.96)
              );

            color: ${textColor};

            border:
              1px solid rgba(15,23,42,.06);

            border-radius:
              15px 15px 15px 4px;

            box-shadow:
              0 5px 15px rgba(15,23,42,.055);

            font-size: 12.5px;

            line-height: 1.5;

            word-break: break-word;

            animation:
              ilfMessageIn_${botId}
              .3s
              cubic-bezier(.16,1,.3,1);
          }

          .ilf-msg-bot::before {
            content: "";

            position: absolute;

            left: -1px;
            bottom: -1px;

            width: 9px;
            height: 9px;

            background: #fff;

            clip-path:
              polygon(
                0 100%,
                100% 100%,
                0 0
              );
          }

          .ilf-msg-bot p {
            margin: 0 0 6px 0;
          }

          .ilf-msg-bot p:last-child {
            margin-bottom: 0;
          }

          .ilf-msg-bot strong {
            font-weight: 750;
          }

          @keyframes ilfMessageIn_${botId} {
            from {
              opacity: 0;
              transform:
                translateY(8px)
                scale(.98);
            }

            to {
              opacity: 1;
              transform:
                translateY(0)
                scale(1);
            }
          }

          /* ==========================================================
             USER MESSAGE
          ========================================================== */

          .ilf-msg-user {
            position: relative;

            width: fit-content;

            max-width: 82%;

            margin-left: auto;

            margin-bottom: 9px;

            padding: 10px 12px;

            border-radius:
              15px 15px 4px 15px;

            color: #fff;

            background:
              linear-gradient(
                135deg,
                ${themeColor},
                color-mix(
                  in srgb,
                  ${themeColor} 70%,
                  #111827
                )
              );

            box-shadow:
              0 7px 18px
              color-mix(
                in srgb,
                ${themeColor} 20%,
                transparent
              );

            font-size: 12.5px;

            line-height: 1.45;

            word-break: break-word;

            animation:
              ilfMessageIn_${botId}
              .3s
              cubic-bezier(.16,1,.3,1);
          }

          /* ==========================================================
             INPUT
          ========================================================== */

          .ilf-input-area {
            flex-shrink: 0;

            display: flex;

            align-items: center;

            gap: 7px;

            padding: 10px 11px 11px;

            background:
              rgba(255,255,255,.94);

            border-top:
              1px solid rgba(15,23,42,.06);

            border-radius:
              0 0 22px 22px;

            backdrop-filter: blur(15px);

            -webkit-backdrop-filter: blur(15px);
          }

          .ilf-input-field {
            flex: 1;

            min-width: 0;

            height: 40px;

            padding:
              0 13px;

            border:
              1px solid #E2E8F0;

            border-radius: 12px;

            outline: none;

            background: #F8FAFC;

            color: #172033;

            font-size: 12.5px;

            font-family: inherit;

            transition:
              border-color .2s ease,
              box-shadow .2s ease,
              background .2s ease;
          }

          .ilf-input-field::placeholder {
            color: #94A3B8;
          }

          .ilf-input-field:focus {
            background: #fff;

            border-color: ${themeColor};

            box-shadow:
              0 0 0 3px
              color-mix(
                in srgb,
                ${themeColor} 12%,
                transparent
              );
          }

          .ilf-send-btn {
            flex-shrink: 0;

            height: 40px;

            min-width: 66px;

            border: none;

            border-radius: 12px;

            background:
              linear-gradient(
                135deg,
                ${themeColor},
                color-mix(
                  in srgb,
                  ${themeColor} 70%,
                  #111827
                )
              );

            color: #fff;

            cursor: pointer;

            font-size: 12px;

            font-weight: 700;

            box-shadow:
              0 7px 17px
              color-mix(
                in srgb,
                ${themeColor} 22%,
                transparent
              );

            transition:
              transform .2s ease,
              box-shadow .2s ease,
              filter .2s ease;
          }

          .ilf-send-btn:hover {
            transform:
              translateY(-1px);

            filter: brightness(1.06);

            box-shadow:
              0 10px 22px
              color-mix(
                in srgb,
                ${themeColor} 28%,
                transparent
              );
          }

          .ilf-send-btn:active {
            transform: scale(.96);
          }

          .ilf-input-field:disabled,
          .ilf-send-btn:disabled {
            opacity: .45 !important;

            cursor: not-allowed !important;
          }

          /* ==========================================================
             TYPING
          ========================================================== */

          .ilf-typing {
            display: flex;

            align-items: center;

            gap: 4px;

            width: fit-content;

            padding: 11px 13px;

            margin-bottom: 9px;

            background: #fff;

            border:
              1px solid rgba(15,23,42,.06);

            border-radius:
              15px 15px 15px 4px;

            box-shadow:
              0 5px 15px rgba(15,23,42,.05);
          }

          .ilf-typing span {
            width: 5px;
            height: 5px;

            border-radius: 50%;

            background: ${themeColor};

            opacity: .45;

            animation:
              ilfTyping_${botId}
              1.2s
              infinite ease-in-out;
          }

          .ilf-typing span:nth-child(2) {
            animation-delay: .15s;
          }

          .ilf-typing span:nth-child(3) {
            animation-delay: .3s;
          }

          @keyframes ilfTyping_${botId} {
            0%,60%,100% {
              transform: translateY(0);
              opacity: .35;
            }

            30% {
              transform: translateY(-4px);
              opacity: 1;
            }
          }

          /* ==========================================================
             QUICK OPTIONS
          ========================================================== */

          .ilf-reply-options {
            display: flex;

            flex-direction: column;

            gap: 6px;

            margin:
              2px 0 11px;
          }

          .ilf-option-btn {
            position: relative;

            display: flex;

            align-items: center;

            justify-content: space-between;

            width: 100%;

            min-height: 38px;

            padding: 8px 11px;

            background:
              rgba(255,255,255,.9);

            border:
              1px solid
              color-mix(
                in srgb,
                ${themeColor} 25%,
                #E2E8F0
              );

            color: ${themeColor};

            border-radius: 11px;

            font-size: 11.5px;

            font-weight: 650;

            cursor: pointer;

            text-align: left;

            transition:
              transform .2s ease,
              background .2s ease,
              box-shadow .2s ease,
              border-color .2s ease;
          }

          .ilf-option-btn::after {
            content: "›";

            font-size: 17px;

            opacity: .45;

            transition:
              transform .2s ease;
          }

          .ilf-option-btn:hover:not(:disabled) {
            transform:
              translateX(3px);

            background:
              color-mix(
                in srgb,
                ${themeColor} 7%,
                #fff
              );

            border-color:
              color-mix(
                in srgb,
                ${themeColor} 55%,
                #E2E8F0
              );

            box-shadow:
              0 6px 15px
              color-mix(
                in srgb,
                ${themeColor} 10%,
                transparent
              );
          }

          .ilf-option-btn:hover:not(:disabled)::after {
            transform:
              translateX(3px);
          }

          /* ==========================================================
             LINKS
          ========================================================== */

          .ilf-inline-link {
            color: ${themeColor} !important;

            font-weight: 650 !important;

            text-decoration: none !important;

            border-bottom:
              1px solid
              color-mix(
                in srgb,
                ${themeColor} 25%,
                transparent
              );

            transition:
              border-color .2s ease;
          }

          .ilf-inline-link:hover {
            border-color: ${themeColor};
          }

          .ilf-msg-bot ul,
          .ilf-msg-bot ol {
            margin:
              4px 0 6px !important;

            padding-left:
              19px !important;
          }

          .ilf-msg-bot li {
            display: list-item !important;

            margin-bottom: 3px !important;
          }

          /* ==========================================================
             LEAD FORM
          ========================================================== */

          .ilf-lead-form,
          .ilf-pre-chat-form {
            background:
              linear-gradient(
                145deg,
                rgba(255,255,255,.98),
                rgba(248,250,252,.96)
              );

            border:
              1px solid rgba(15,23,42,.07);

            border-radius: 15px;

            padding: 13px;

            margin-bottom: 11px;

            display: flex;

            flex-direction: column;

            gap: 8px;

            box-shadow:
              0 7px 20px rgba(15,23,42,.055);

            animation:
              ilfMessageIn_${botId}
              .3s
              ease;
          }

          .ilf-lead-form p,
          .ilf-pre-chat-form p {
            margin: 0 0 3px;

            font-size: 11.5px;

            line-height: 1.45;

            color: ${textColor};

            font-weight: 550;
          }

          .ilf-lead-input,
          .ilf-lead-textarea {
            width: 100%;

            box-sizing: border-box;

            padding:
              9px 10px;

            border:
              1px solid #E2E8F0;

            border-radius: 9px;

            outline: none;

            background: #F8FAFC;

            color: #172033;

            font-size: 11.5px;

            font-family: inherit;

            transition:
              border-color .2s ease,
              box-shadow .2s ease;
          }

          .ilf-lead-input:focus,
          .ilf-lead-textarea:focus {
            background: #fff;

            border-color: ${themeColor};

            box-shadow:
              0 0 0 3px
              color-mix(
                in srgb,
                ${themeColor} 10%,
                transparent
              );
          }

          .ilf-lead-textarea {
            resize: vertical;

            min-height: 55px;
          }

          .ilf-lead-submit {
            height: 38px;

            background:
              linear-gradient(
                135deg,
                ${themeColor},
                color-mix(
                  in srgb,
                  ${themeColor} 70%,
                  #111827
                )
              );

            color: #fff;

            border: none;

            padding:
              8px 12px;

            border-radius: 10px;

            cursor: pointer;

            font-size: 11.5px;

            font-weight: 700;

            box-shadow:
              0 7px 16px
              color-mix(
                in srgb,
                ${themeColor} 20%,
                transparent
              );
          }

          .ilf-lead-submit:disabled {
            opacity: .55;

            cursor: not-allowed;
          }

          .ilf-lead-cancel {
            background: transparent;

            border: none;

            color: #94A3B8;

            font-size: 10.5px;

            cursor: pointer;
          }

          /* ==========================================================
             ENDED
          ========================================================== */

          .ilf-ended-block {
            text-align: center;

            margin:
              18px 0 6px;

            padding:
              15px;

            background:
              rgba(248,250,252,.8);

            border:
              1px solid #E2E8F0;

            border-radius: 14px;
          }

          .ilf-ended-block p {
            font-size: 11px;

            color: #94A3B8;

            margin:
              0 0 10px;
          }

          .ilf-restart-btn {
            background:
              linear-gradient(
                135deg,
                ${themeColor},
                color-mix(
                  in srgb,
                  ${themeColor} 70%,
                  #111827
                )
              );

            color: #fff;

            border: none;

            padding:
              8px 15px;

            border-radius: 10px;

            font-size: 11px;

            font-weight: 700;

            cursor: pointer;
          }

          /* ==========================================================
             RICH CARDS
          ========================================================== */

          .ilf-cards-single {
            margin:
              4px 0 11px;
          }

          .ilf-cards-slider {
            display: flex;

            gap: 8px;

            overflow-x: auto;

            scroll-snap-type: x proximity;

            margin:
              4px 0 11px;

            padding:
              2px 1px 5px;

            -webkit-overflow-scrolling: touch;
          }

          .ilf-cards-slider::-webkit-scrollbar {
            height: 4px;
          }

          .ilf-cards-slider::-webkit-scrollbar-thumb {
            background: rgba(0,0,0,.14);

            border-radius: 5px;
          }

          .ilf-card {
            display: block;

            text-decoration: none;

            background: #fff;

            border:
              1px solid rgba(15,23,42,.07);

            border-radius: 13px;

            overflow: hidden;

            cursor: pointer;

            flex-shrink: 0;

            scroll-snap-align: start;

            box-shadow:
              0 6px 16px rgba(15,23,42,.06);

            transition:
              transform .25s ease,
              box-shadow .25s ease;
          }

          .ilf-card:hover {
            transform:
              translateY(-3px);

            box-shadow:
              0 12px 25px rgba(15,23,42,.12);
          }

          .ilf-cards-single .ilf-card {
            width: 100%;
          }

          .ilf-cards-slider .ilf-card {
            width: 150px;
          }

          .ilf-card-img-wrap {
            position: relative;

            width: 100%;

            aspect-ratio: 4 / 3;

            background: #EEF2F7;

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

          .ilf-card-img-wrap.ilf-card-logo-fallback img {
            width: 38% !important;
            height: 38% !important;

            object-fit: contain !important;
          }

          .ilf-card-title {
            font-size: 11px;

            font-weight: 650;

            color: ${textColor};

            padding:
              8px 9px;

            line-height: 1.3;
          }

          .ilf-card-video .ilf-card-img-wrap {
            aspect-ratio: 16 / 9;
          }

          .ilf-cards-slider .ilf-card-video {
            width: 205px;
          }

          .ilf-play-overlay {
            position: absolute;

            inset: 0;

            display: flex;

            align-items: center;

            justify-content: center;

            background:
              rgba(0,0,0,.22);
          }

          .ilf-play-overlay svg {
            width: 42px;
            height: 42px;

            filter:
              drop-shadow(
                0 4px 10px rgba(0,0,0,.25)
              );
          }

          /* ==========================================================
             EXPANDED WINDOW
             Compact luxury size — NOT 760px wide
          ========================================================== */

          .ilf-widget-wrapper.ilf-expanded .ilf-chat-window {
            position: fixed !important;

            top: 50% !important;
            left: 50% !important;

            right: auto !important;
            bottom: auto !important;

            transform:
              translate(-50%, -50%) !important;

            width:
              min(540px, calc(100vw - 32px)) !important;

            height:
              min(700px, calc(100vh - 60px)) !important;

            max-width: 540px !important;

            max-height: calc(100vh - 60px) !important;

            border-radius: 24px !important;

            z-index: 2147483645 !important;

            animation:
              ilfExpandedOpen_${botId}
              .35s
              cubic-bezier(.16,1,.3,1);
          }

          @keyframes ilfExpandedOpen_${botId} {
            from {
              opacity: 0;

              transform:
                translate(-50%, -47%)
                scale(.95) !important;
            }

            to {
              opacity: 1;

              transform:
                translate(-50%, -50%)
                scale(1) !important;
            }
          }

          .ilf-expand-backdrop {
            position: fixed;

            inset: 0;

            background:
              radial-gradient(
                circle at center,
                rgba(15,23,42,.28),
                rgba(15,23,42,.62)
              );

            backdrop-filter:
              blur(4px);

            -webkit-backdrop-filter:
              blur(4px);

            z-index: 2147483640;

            display: none;

            animation:
              ilfBackdrop_${botId}
              .25s ease;
          }

          .ilf-widget-wrapper.ilf-expanded
          .ilf-expand-backdrop {
            display: block;
          }

          @keyframes ilfBackdrop_${botId} {
            from {
              opacity: 0;
            }

            to {
              opacity: 1;
            }
          }

          /* ==========================================================
             VIDEO MODAL
          ========================================================== */

          .ilf-video-modal-backdrop {
            position: fixed;

            inset: 0;

            background:
              rgba(2,6,23,.82);

            backdrop-filter:
              blur(8px);

            -webkit-backdrop-filter:
              blur(8px);

            z-index: 2147483647;

            display: flex;

            align-items: center;

            justify-content: center;

            padding: 20px;

            animation:
              ilfFadeIn_${botId}
              .2s ease;
          }

          .ilf-video-modal {
            position: relative;

            width: 100%;

            max-width: 680px;

            aspect-ratio: 16 / 9;

            background: #000;

            border-radius: 16px;

            overflow: visible;

            box-shadow:
              0 30px 80px rgba(0,0,0,.45);
          }

          .ilf-video-modal iframe,
          .ilf-video-modal video {
            width: 100%;
            height: 100%;

            border: none;

            display: block;

            border-radius: 16px;
          }

          .ilf-video-modal-close {
            position: absolute;

            top: -38px;
            right: 0;

            width: 30px;
            height: 30px;

            display: flex;

            align-items: center;

            justify-content: center;

            background:
              rgba(255,255,255,.12);

            border:
              1px solid rgba(255,255,255,.2);

            border-radius: 50%;

            color: #fff;

            font-size: 14px;

            cursor: pointer;
          }

          @keyframes ilfFadeIn_${botId} {
            from {
              opacity: 0;
            }

            to {
              opacity: 1;
            }
          }

          /* ==========================================================
             MOBILE
          ========================================================== */

          @media (max-width: 600px) {

            .ilf-widget-wrapper {
              bottom: 15px !important;
              right: 15px !important;
              left: auto !important;
              top: auto !important;
            }

            .ilf-chat-window {
              width:
                calc(100vw - 24px) !important;

              height:
                min(600px, calc(100vh - 95px)) !important;

              max-width:
                calc(100vw - 24px) !important;

              border-radius: 20px !important;
            }

            .ilf-widget-wrapper.ilf-expanded
            .ilf-chat-window {

              width:
                calc(100vw - 18px) !important;

              height:
                calc(100vh - 28px) !important;

              max-width:
                calc(100vw - 18px) !important;

              max-height:
                calc(100vh - 28px) !important;

              border-radius: 20px !important;
            }

            .ilf-trigger-btn {
              width: 54px !important;
              height: 54px !important;
            }

            .ilf-menu-dropdown {
              right: 0 !important;

              width: 180px !important;
              min-width: 180px !important;
            }
          }

          ${customCss}
        `;

        document.head.appendChild(styleElement);

        /* ============================================================
           HTML ESCAPE
        ============================================================ */

        function escapeHtml(str) {
          const div = document.createElement('div');

          div.textContent = str;

          return div.innerHTML;
        }

        /* ============================================================
           LINKIFY
        ============================================================ */

        const LINK_RE =
          /(https?:\\/\\/[^\\s<]+)|([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,})|(\\+?\\d[\\d\\-.\\s()]{7,}\\d)/g;

        function linkify(text) {
          return text.replace(
            LINK_RE,
            (match, url, email, phone) => {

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
                        /^www\\./,
                        ''
                      );
                } catch (err) {
                  label = clean;
                }

                return `
                  <a
                    href="${clean}"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="ilf-inline-link"
                  >
                    ${label}
                  </a>
                  ${trail}
                `;
              }

              if (email) {
                return `
                  <a
                    href="mailto:${email}"
                    class="ilf-inline-link"
                  >
                    ${email}
                  </a>
                `;
              }

              if (phone) {

                const digits =
                  phone.replace(
                    /[^\\d+]/g,
                    ''
                  );

                if (
                  digits
                    .replace(/\\D/g, '')
                    .length < 7
                ) {
                  return match;
                }

                return `
                  <a
                    href="tel:${digits}"
                    class="ilf-inline-link"
                  >
                    ${phone.trim()}
                  </a>
                `;
              }

              return match;
            }
          );
        }

        /* ============================================================
           MARKDOWN
        ============================================================ */

        function formatMessage(raw) {

          let html =
            escapeHtml(raw);

          html =
            html.replace(
              /\\*\\*(.+?)\\*\\*/g,
              '<strong>$1</strong>'
            );

          html =
            linkify(html);

          const lines =
            html.split('\\n');

          let out = '';

          let listBuffer = [];

          let listType = null;

          function flushList() {

            if (!listBuffer.length) return;

            out +=
              `<${listType}>` +
              listBuffer
                .map(
                  (li) =>
                    `<li>${li}</li>`
                )
                .join('') +
              `</${listType}>`;

            listBuffer = [];

            listType = null;
          }

          lines.forEach((line) => {

            const trimmed =
              line.trim();

            const bulletMatch =
              trimmed.match(
                /^[-*•+]\\s+(.*)/
              );

            const numberedMatch =
              trimmed.match(
                /^\\d+[.)]\\s+(.*)/
              );

            if (bulletMatch) {

              if (listType !== 'ul') {
                flushList();

                listType = 'ul';
              }

              listBuffer.push(
                bulletMatch[1]
              );

            } else if (numberedMatch) {

              if (listType !== 'ol') {
                flushList();

                listType = 'ol';
              }

              listBuffer.push(
                numberedMatch[1]
              );

            } else {

              flushList();

              if (trimmed !== '') {
                out +=
                  `<p>${trimmed}</p>`;
              }
            }
          });

          flushList();

          return (
            out ||
            `<p>${html}</p>`
          );
        }

        /* ============================================================
           STORAGE
        ============================================================ */

        const STORAGE_KEY =
          `ilf_chat_${botId}`;

        function loadStoredState() {

          try {

            const raw =
              localStorage.getItem(
                STORAGE_KEY
              );

            if (!raw) return null;

            const parsed =
              JSON.parse(raw);

            const ageMs =
              Date.now() -
              (parsed.lastActivity || 0);

            if (
              ageMs >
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

          return `sid_${Date.now()}_${Math.random()
            .toString(36)
            .slice(2)}`;
        }

        const restored =
          loadStoredState();

        const isFreshSession =
          !restored;

        const state = {

          messages:
            restored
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
              ? restored.visitorMessageCount
              : 0,

          leadPromptResolved:
            restored
              ? restored.leadPromptResolved
              : false,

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
              ? restored.visitorIdentity || null
              : null,

          persistChat:
            restored &&
            typeof restored.persistChat ===
              'boolean'
              ? restored.persistChat
              : true,

          testingPromptAnswered:
            restored
              ? !!restored.testingPromptAnswered
              : false,
        };

        let sessionId =
          state.sessionId;

        function saveState() {

          try {

            localStorage.setItem(
              STORAGE_KEY,
              JSON.stringify({

                messages:
                  state.messages,

                visitorMessageCount:
                  state.visitorMessageCount,

                leadPromptResolved:
                  state.leadPromptResolved,

                isOpen:
                  state.isOpen,

                ended:
                  state.ended,

                sessionId:
                  state.sessionId,

                visitorIdentity:
                  state.visitorIdentity,

                persistChat:
                  state.persistChat,

                testingPromptAnswered:
                  state.testingPromptAnswered,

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

          return text.replace(
            /\{name\}/g,
            first || 'there'
          );
        }

        if (isFreshSession) {
          state.messages[0].text =
            substituteName(
              state.messages[0].text
            );
        }

        /* ============================================================
           CONTAINER
        ============================================================ */

        const container =
          document.createElement('div');

        container.id =
          `ilf-widget-container-${botId}`;

        container.className =
          'ilf-widget-wrapper';

        container.innerHTML = `

          <div
            id="ilf-expand-backdrop-${botId}"
            class="ilf-expand-backdrop"
          ></div>

          <div
            id="ilf-chat-box-${botId}"
            class="ilf-chat-window"
          >

            <!-- HEADER -->

            <div class="ilf-chat-header">

              <div class="ilf-header-brand">

                ${
                  config.logoUrl
                    ? `
                      <img
                        src="${escapeHtml(config.logoUrl)}"
                        alt=""
                        class="ilf-header-logo"
                      />
                    `
                    : `
                      <div class="ilf-header-logo-fallback">
                        ✦
                      </div>
                    `
                }

                <div class="ilf-header-copy">

                  <span class="ilf-header-title">
                    ${escapeHtml(
                      config.botName ||
                        'Chat Assistant'
                    )}
                  </span>

                  <span class="ilf-header-status">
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
                  title="More options"
                  aria-label="More options"
                >
                  ⋯
                </button>

                <button
                  id="ilf-minimize-${botId}"
                  class="ilf-icon-btn"
                  type="button"
                  title="Minimize"
                  aria-label="Minimize"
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
                    ⛶ &nbsp; Expand window
                  </button>

                  <button
                    id="ilf-menu-transcript-${botId}"
                    class="ilf-menu-item"
                    type="button"
                  >
                    ↓ &nbsp; Download transcript
                  </button>

                  <button
                    id="ilf-menu-ticket-${botId}"
                    class="ilf-menu-item"
                    type="button"
                  >
                    ♡ &nbsp; Contact support
                  </button>

                  <button
                    id="ilf-menu-end-${botId}"
                    class="ilf-menu-item"
                    type="button"
                  >
                    × &nbsp; End chat
                  </button>

                </div>

              </div>

            </div>

            <!-- MESSAGES -->

            <div
              id="ilf-messages-${botId}"
              class="ilf-messages"
            ></div>

            <!-- INPUT -->

            <div class="ilf-input-area">

              <input
                type="text"
                id="ilf-input-${botId}"
                class="ilf-input-field"
                placeholder="Type your message..."
                autocomplete="off"
                spellcheck="true"
              />

              <button
                id="ilf-send-${botId}"
                class="ilf-send-btn"
                type="button"
              >
                Send
              </button>

            </div>

          </div>

          <!-- TRIGGER -->

          <button
            id="ilf-trigger-${botId}"
            class="ilf-trigger-btn"
            title="Open Chat"
            aria-label="Open Chat"
          >

            <svg
              id="ilf-icon-chat-${botId}"
              width="25"
              height="25"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#FFFFFF"
              stroke-width="1.8"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <path
                d="M21 11.5a8.38 8.38 0 0 1-.9 3.8
                8.5 8.5 0 0 1-7.6 4.7
                8.38 8.38 0 0 1-3.8-.9
                L3 21l1.9-5.7
                A8.38 8.38 0 0 1 4
                11.5
                8.5 8.5 0 0 1
                8.7 3.9
                8.38 8.38 0 0 1
                12.5 3
                h.5
                A8.5 8.5 0 0 1
                21 11.5z"
              ></path>
            </svg>

            <span
              id="ilf-icon-close-${botId}"
              style="
                display:none;
                color:#ffffff;
                font-size:21px;
                font-weight:500;
                line-height:1;
              "
            >
              ×
            </span>

          </button>

        `;

        document.body.appendChild(container);

        /* ============================================================
           ELEMENTS
        ============================================================ */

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

        /* ============================================================
           OPEN / CLOSE
        ============================================================ */

        function setOpen(isOpen) {

          chatBox.classList.toggle(
            'open',
            isOpen
          );

          chatIcon.style.display =
            isOpen
              ? 'none'
              : 'block';

          closeIcon.style.display =
            isOpen
              ? 'block'
              : 'none';

          state.isOpen =
            isOpen;

          saveState();

          if (isOpen) {

            setTimeout(() => {

              messagesContainer.scrollTop =
                messagesContainer.scrollHeight;

              if (!state.ended) {
                inputField.focus();
              }

            }, 80);
          }
        }

        function toggleChat() {
          setOpen(
            !chatBox.classList.contains(
              'open'
            )
          );
        }

        triggerBtn.addEventListener(
          'click',
          toggleChat
        );

        minimizeBtn.addEventListener(
          'click',
          toggleChat
        );

        /* ============================================================
           MENU
        ============================================================ */

        function closeMenu() {
          menuDropdown.classList.remove(
            'open'
          );
        }

        menuToggleBtn.addEventListener(
          'click',
          (e) => {

            e.preventDefault();
            e.stopPropagation();

            menuDropdown.classList.toggle(
              'open'
            );
          }
        );

        menuDropdown.addEventListener(
          'click',
          (e) => {
            e.stopPropagation();
          }
        );

        document.addEventListener(
          'click',
          (e) => {

            if (
              !menuDropdown.contains(
                e.target
              ) &&
              e.target !==
                menuToggleBtn
            ) {
              closeMenu();
            }
          }
        );

        /* ============================================================
           EXPAND
        ============================================================ */

        function setExpanded(isExpanded) {

          container.classList.toggle(
            'ilf-expanded',
            isExpanded
          );

          menuExpandBtn.textContent =
            isExpanded
              ? '⛶  Collapse window'
              : '⛶  Expand window';
        }

        setExpanded(false);

        menuExpandBtn.addEventListener(
          'click',
          () => {

            closeMenu();

            setExpanded(
              !container.classList.contains(
                'ilf-expanded'
              )
            );
          }
        );

        expandBackdrop.addEventListener(
          'click',
          () => {
            setExpanded(false);
          }
        );

        /* ============================================================
           VIDEO
        ============================================================ */

        function openVideoModal(card) {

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

          const closeBtn =
            document.createElement(
              'button'
            );

          closeBtn.className =
            'ilf-video-modal-close';

          closeBtn.type =
            'button';

          closeBtn.textContent =
            '×';

          let player;

          if (
            /\\.(mp4|webm|ogg)(\\?|$)/i.test(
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
            closeBtn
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

          function close() {
            backdrop.remove();
          }

          closeBtn.addEventListener(
            'click',
            close
          );

          backdrop.addEventListener(
            'click',
            (e) => {

              if (
                e.target ===
                backdrop
              ) {
                close();
              }
            }
          );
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
                fill="rgba(0,0,0,.4)"
              />
              <path
                d="M10 8l6 4-6 4V8z"
                fill="white"
              />
            </svg>
          `;
        }

        function siteLogoUrl(pageUrl) {

          try {

            const host =
              new URL(
                pageUrl
              ).hostname;

            return `
              https://www.google.com/s2/favicons?sz=128&domain=${host}
            `;

          } catch (err) {

            return null;
          }
        }

        function buildCardEl(card) {

          const el =
            document.createElement(
              card.type === 'video'
                ? 'div'
                : 'a'
            );

          el.className =
            card.type === 'video'
              ? 'ilf-card ilf-card-video'
              : 'ilf-card';

          if (
            card.type === 'page'
          ) {

            el.href =
              card.url;

            el.target =
              '_blank';

            el.rel =
              'noopener noreferrer';
          }

          const imgWrap =
            document.createElement(
              'div'
            );

          imgWrap.className =
            'ilf-card-img-wrap';

          const hasPreviewImage =
            !!card.image;

          const logoFallback =
            siteLogoUrl(
              card.url
            );

          const initialSrc =
            card.image ||
            logoFallback;

          if (initialSrc) {

            const img =
              document.createElement(
                'img'
              );

            img.alt =
              card.title || '';

            img.loading =
              'lazy';

            img.src =
              initialSrc;

            if (!hasPreviewImage) {
              imgWrap.classList.add(
                'ilf-card-logo-fallback'
              );
            }

            img.addEventListener(
              'error',
              () => {

                if (
                  hasPreviewImage &&
                  logoFallback &&
                  img.src !==
                    logoFallback
                ) {

                  img.src =
                    logoFallback;

                  imgWrap.classList.add(
                    'ilf-card-logo-fallback'
                  );

                } else {

                  img.remove();
                }
              }
            );

            imgWrap.appendChild(
              img
            );
          }

          if (
            card.type === 'video'
          ) {

            const overlay =
              document.createElement(
                'div'
              );

            overlay.className =
              'ilf-play-overlay';

            overlay.innerHTML =
              playIconSvg();

            imgWrap.appendChild(
              overlay
            );

            el.addEventListener(
              'click',
              () => {
                openVideoModal(card);
              }
            );
          }

          const titleEl =
            document.createElement(
              'div'
            );

          titleEl.className =
            'ilf-card-title';

          titleEl.textContent =
            card.title ||
            card.url;

          el.appendChild(
            imgWrap
          );

          el.appendChild(
            titleEl
          );

          return el;
        }

        function renderCards(cards) {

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
            (card) => {

              wrap.appendChild(
                buildCardEl(card)
              );
            }
          );

          messagesContainer.appendChild(
            wrap
          );
        }

        /* ============================================================
           RENDER MESSAGES
        ============================================================ */

        function renderBotMessage(
          text,
          options,
          clickable,
          cards
        ) {

          const wrap =
            document.createElement(
              'div'
            );

          const bubble =
            document.createElement(
              'div'
            );

          bubble.className =
            'ilf-msg-bot';

          bubble.innerHTML =
            formatMessage(text);

          wrap.appendChild(
            bubble
          );

          if (
            options &&
            options.length &&
            clickable
          ) {

            const optWrap =
              document.createElement(
                'div'
              );

            optWrap.className =
              'ilf-reply-options';

            options.forEach(
              (opt) => {

                const btn =
                  document.createElement(
                    'button'
                  );

                btn.className =
                  'ilf-option-btn';

                btn.type =
                  'button';

                btn.textContent =
                  opt;

                btn.addEventListener(
                  'click',
                  () => {

                    optWrap.style.display =
                      'none';

                    if (
                      isContactTrigger(
                        opt
                      )
                    ) {

                      renderUserMessage(
                        opt
                      );

                      showLeadForm();

                    } else {

                      sendMessage(opt);
                    }
                  }
                );

                optWrap.appendChild(
                  btn
                );
              }
            );

            wrap.appendChild(
              optWrap
            );
          }

          messagesContainer.appendChild(
            wrap
          );

          if (
            cards &&
            cards.length
          ) {
            renderCards(cards);
          }
        }

        function renderUserMessage(
          text
        ) {

          const el =
            document.createElement(
              'div'
            );

          el.className =
            'ilf-msg-user';

          el.textContent =
            text;

          messagesContainer.appendChild(
            el
          );
        }

        /* ============================================================
           QUICK OPTIONS
        ============================================================ */

        function renderQuickOptions() {

          if (!hasOptions) return;

          const existing =
            document.getElementById(
              `ilf-options-container-${botId}`
            );

          if (existing) {
            existing.remove();
          }

          const allOptions = [
            ...quickOptions,
            {
              label:
                'Something else',
              answer:
                'custom',
            },
          ];

          const optBox =
            document.createElement(
              'div'
            );

          optBox.id =
            `ilf-options-container-${botId}`;

          optBox.style.cssText =
            `
              display:flex;
              flex-direction:column;
              gap:6px;
              margin-bottom:12px;
            `;

          allOptions.forEach(
            (opt) => {

              const btn =
                document.createElement(
                  'button'
                );

              btn.className =
                'ilf-option-btn';

              btn.textContent =
                opt.label;

              btn.setAttribute(
                'data-answer',
                opt.answer
              );

              optBox.appendChild(
                btn
              );
            }
          );

          messagesContainer.appendChild(
            optBox
          );

          Array.from(
            optBox.querySelectorAll(
              '.ilf-option-btn'
            )
          ).forEach(
            (btn) => {

              btn.addEventListener(
                'click',
                () => {

                  const label =
                    btn.textContent;

                  const answer =
                    btn.getAttribute(
                      'data-answer'
                    );

                  optBox.style.display =
                    'none';

                  renderUserMessage(
                    label
                  );

                  state.messages.push({
                    role: 'user',
                    text: label,
                  });

                  saveState();

                  if (
                    isContactTrigger(
                      label
                    ) ||
                    isContactTrigger(
                      answer
                    )
                  ) {

                    showLeadForm();

                  } else if (
                    answer ===
                    'custom'
                  ) {

                    inputField.focus();

                    setTimeout(
                      () => {

                        const followUp =
                          'How can I help you today? Please type your request below.';

                        renderBotMessage(
                          followUp,
                          [],
                          false
                        );

                        state.messages.push({
                          role: 'bot',
                          text: followUp,
                        });

                        saveState();

                        messagesContainer.scrollTop =
                          messagesContainer.scrollHeight;
                      },
                      250
                    );

                  } else {

                    setTimeout(
                      () => {

                        renderBotMessage(
                          answer,
                          [],
                          false
                        );

                        state.messages.push({
                          role: 'bot',
                          text: answer,
                        });

                        saveState();

                        messagesContainer.scrollTop =
                          messagesContainer.scrollHeight;
                      },
                      250
                    );
                  }

                  messagesContainer.scrollTop =
                    messagesContainer.scrollHeight;
                }
              );
            }
          );
        }

        /* ============================================================
           HISTORY
        ============================================================ */

        function renderConversationHistory() {

          state.messages.forEach(
            (msg, i) => {

              const isLast =
                i ===
                state.messages.length - 1;

              if (
                msg.role === 'user'
              ) {

                renderUserMessage(
                  msg.text
                );

              } else {

                renderBotMessage(
                  msg.text,
                  msg.options,
                  isLast,
                  msg.cards
                );
              }
            }
          );

          if (state.ended) {
            renderEndedBlock();
          }

          if (
            isFreshSession &&
            hasOptions
          ) {
            renderQuickOptions();
          }

          messagesContainer.scrollTop =
            messagesContainer.scrollHeight;
        }

        /* ============================================================
           PHONE
        ============================================================ */

        function formatPhoneAsTyped(
          value
        ) {

          const cleaned =
            value.replace(
              /[^\\d+]/g,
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
              /\\+/g,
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

        /* ============================================================
           PRE CHAT
        ============================================================ */

        function renderPreChatForm() {

          const wrap =
            document.createElement(
              'div'
            );

          wrap.className =
            'ilf-pre-chat-form';

          wrap.innerHTML = `
            <p>
              Before we get started, could you share a few details?
            </p>

            <input
              type="text"
              class="ilf-lead-input"
              id="ilf-pre-name-${botId}"
              placeholder="Your name"
            />

            <input
              type="email"
              class="ilf-lead-input"
              id="ilf-pre-email-${botId}"
              placeholder="Your email"
            />

            <input
              type="tel"
              class="ilf-lead-input"
              id="ilf-pre-phone-${botId}"
              placeholder="Phone number"
            />

            <button
              type="button"
              class="ilf-lead-submit"
              id="ilf-pre-submit-${botId}"
            >
              Start chat
            </button>
          `;

          messagesContainer.appendChild(
            wrap
          );

          const nameInput =
            document.getElementById(
              `ilf-pre-name-${botId}`
            );

          const emailInput =
            document.getElementById(
              `ilf-pre-email-${botId}`
            );

          const phoneInput =
            document.getElementById(
              `ilf-pre-phone-${botId}`
            );

          const submitBtn =
            document.getElementById(
              `ilf-pre-submit-${botId}`
            );

          phoneInput.addEventListener(
            'input',
            (e) => {

              const atEnd =
                e.target.selectionStart ===
                e.target.value.length;

              e.target.value =
                formatPhoneAsTyped(
                  e.target.value
                );

              if (atEnd) {
                e.target.setSelectionRange(
                  e.target.value.length,
                  e.target.value.length
                );
              }
            }
          );

          submitBtn.addEventListener(
            'click',
            async () => {

              const name =
                nameInput.value.trim();

              const email =
                emailInput.value.trim();

              const phone =
                phoneInput.value.trim();

              if (
                !name ||
                !email ||
                !phone
              ) {

                alert(
                  'Please fill in your name, email, and phone to continue.'
                );

                return;
              }

              submitBtn.disabled =
                true;

              submitBtn.textContent =
                'Starting...';

              state.visitorIdentity = {
                name,
                email,
                phone,
              };

              state.messages[0].text =
                substituteName(
                  welcomeMessage
                );

              saveState();

              try {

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
                      name,
                      email,
                      phone,

                      message:
                        '(Captured automatically when the visitor started a chat)',

                      sourceUrl:
                        window.location.href,
                    }),
                  }
                );

              } catch (err) {}

              wrap.remove();

              renderConversationHistory();
            }
          );
        }

        const needsPreChatForm =
          preChatFormEnabled &&
          !state.visitorIdentity;

        if (needsPreChatForm) {
          renderPreChatForm();
        } else {
          renderConversationHistory();
        }

        /* ============================================================
           END CHAT
        ============================================================ */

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
              id="ilf-restart-${botId}"
              type="button"
              class="ilf-restart-btn"
            >
              Start New Chat
            </button>
          `;

          messagesContainer.appendChild(
            block
          );

          document
            .getElementById(
              `ilf-restart-${botId}`
            )
            .addEventListener(
              'click',
              restartChat
            );

          messagesContainer.scrollTop =
            messagesContainer.scrollHeight;
        }

        function buildTranscriptText() {

          const botLabel =
            config.botName ||
            'Assistant';

          const lines =
            state.messages.map(
              (m) => {

                const speaker =
                  m.role === 'user'
                    ? 'You'
                    : botLabel;

                let entry =
                  `${speaker}: ${m.text}`;

                if (
                  m.cards &&
                  m.cards.length
                ) {

                  entry +=
                    '\\n' +
                    m.cards
                      .map(
                        (c) =>
                          `  • ${c.title}: ${c.url}`
                      )
                      .join('\\n');
                }

                return entry;
              }
            );

          const header =
            `Chat Transcript — ${botLabel}\\n` +
            `${new Date().toLocaleString()}\\n` +
            `${'='.repeat(40)}\\n\\n`;

          return (
            header +
            lines.join('\\n\\n') +
            '\\n'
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

            a.href =
              url;

            a.download =
              `chat-transcript-${botId}-${Date.now()}.txt`;

            document.body.appendChild(
              a
            );

            a.click();

            a.remove();

            setTimeout(
              () =>
                URL.revokeObjectURL(
                  url
                ),
              1000
            );

          } catch (err) {

            console.error(
              'Transcript download failed:',
              err
            );
          }
        }

        function endChat() {

          if (state.ended) return;

          const proceed =
            confirm(
              'Are you sure you want to end this chat?'
            );

          if (!proceed) return;

          const wantsTranscript =
            confirm(
              'Would you like to download a transcript of this chat?'
            );

          if (wantsTranscript) {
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

          renderEndedBlock();
        }

        function resetConversationState() {

          try {

            localStorage.removeItem(
              STORAGE_KEY
            );

          } catch (err) {}

          sessionId =
            createSessionId();

          state.sessionId =
            sessionId;

          state.messages = [
            {
              role: 'bot',
              text:
                substituteName(
                  welcomeMessage
                ),
              cards: [],
            },
          ];

          state.visitorMessageCount =
            0;

          state.leadPromptResolved =
            false;

          state.ended =
            false;

          state.persistChat =
            true;

          state.testingPromptAnswered =
            false;

          messagesContainer.innerHTML =
            '';

          renderBotMessage(
            state.messages[0].text,
            [],
            false,
            []
          );

          renderQuickOptions();

          messagesContainer.scrollTop =
            messagesContainer.scrollHeight;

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

        menuEndBtn.addEventListener(
          'click',
          () => {

            closeMenu();

            endChat();
          }
        );

        menuTranscriptBtn.addEventListener(
          'click',
          () => {

            closeMenu();

            downloadTranscript();
          }
        );

        menuTicketBtn.addEventListener(
          'click',
          () => {

            closeMenu();

            showLeadForm();
          }
        );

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

        /* ============================================================
           LEAD FORM
        ============================================================ */

        function showLeadForm() {

          if (
            state.leadPromptResolved
          ) {
            return;
          }

          if (
            document.getElementById(
              `ilf-lead-form-${botId}`
            )
          ) {
            return;
          }

          const formWrapper =
            document.createElement(
              'div'
            );

          formWrapper.className =
            'ilf-lead-form';

          formWrapper.id =
            `ilf-lead-form-${botId}`;

          formWrapper.innerHTML = `
            <p>
              ${escapeHtml(
                leadCapturePrompt
              )}
            </p>

            <input
              type="text"
              class="ilf-lead-input"
              id="ilf-lead-name-${botId}"
              placeholder="Your name"
            />

            <input
              type="email"
              class="ilf-lead-input"
              id="ilf-lead-email-${botId}"
              placeholder="Your email"
            />

            <input
              type="tel"
              class="ilf-lead-input"
              id="ilf-lead-phone-${botId}"
              placeholder="Phone number (optional)"
            />

            <textarea
              class="ilf-lead-textarea"
              id="ilf-lead-message-${botId}"
              placeholder="Anything else we should know? (optional)"
              rows="2"
            ></textarea>

            <button
              type="button"
              class="ilf-lead-submit"
              id="ilf-lead-submit-${botId}"
            >
              Send request
            </button>

            <button
              type="button"
              class="ilf-lead-cancel"
              id="ilf-lead-cancel-${botId}"
            >
              No thanks
            </button>
          `;

          messagesContainer.appendChild(
            formWrapper
          );

          messagesContainer.scrollTop =
            messagesContainer.scrollHeight;

          const nameInput =
            document.getElementById(
              `ilf-lead-name-${botId}`
            );

          const emailInput =
            document.getElementById(
              `ilf-lead-email-${botId}`
            );

          const phoneInput =
            document.getElementById(
              `ilf-lead-phone-${botId}`
            );

          const messageInput =
            document.getElementById(
              `ilf-lead-message-${botId}`
            );

          const submitBtn =
            document.getElementById(
              `ilf-lead-submit-${botId}`
            );

          const cancelBtn =
            document.getElementById(
              `ilf-lead-cancel-${botId}`
            );

          phoneInput.addEventListener(
            'input',
            (e) => {

              const cursorAtEnd =
                e.target.selectionStart ===
                e.target.value.length;

              e.target.value =
                formatPhoneAsTyped(
                  e.target.value
                );

              if (cursorAtEnd) {

                e.target.setSelectionRange(
                  e.target.value.length,
                  e.target.value.length
                );
              }
            }
          );

          cancelBtn.addEventListener(
            'click',
            () => {

              formWrapper.remove();

              state.leadPromptResolved =
                true;

              saveState();
            }
          );

          submitBtn.addEventListener(
            'click',
            async () => {

              const name =
                nameInput.value.trim();

              const email =
                emailInput.value.trim();

              const phone =
                phoneInput.value.trim();

              const message =
                messageInput.value.trim();

              if (
                !name ||
                !email
              ) {

                alert(
                  'Please enter your name and email.'
                );

                return;
              }

              submitBtn.disabled =
                true;

              submitBtn.textContent =
                'Sending...';

              try {

                const res =
                  await fetch(
                    `${baseUrl}/api/leads`,
                    {
                      method: 'POST',

                      headers: {
                        'Content-Type':
                          'application/json',
                      },

                      body:
                        JSON.stringify({
                          botId,

                          name,

                          email,

                          phone:
                            phone ||
                            undefined,

                          message:
                            message ||
                            undefined,

                          sourceUrl:
                            window.location.href,
                        }),
                    }
                  );

                if (res.ok) {

                  state.leadPromptResolved =
                    true;

                  saveState();

                  formWrapper.innerHTML = `
                    <p>
                      Thanks, ${escapeHtml(
                        name
                      )}! We'll be in touch soon.
                    </p>
                  `;

                } else {

                  const data =
                    await res
                      .json()
                      .catch(
                        () => ({})
                      );

                  alert(
                    data.error ||
                      'Could not submit — please try again.'
                  );

                  submitBtn.disabled =
                    false;

                  submitBtn.textContent =
                    'Send request';
                }

              } catch (err) {

                alert(
                  'Network error — please try again.'
                );

                submitBtn.disabled =
                  false;

                submitBtn.textContent =
                  'Send request';
              }

              messagesContainer.scrollTop =
                messagesContainer.scrollHeight;
            }
          );
        }

        /* ============================================================
           CONTACT / TESTING
        ============================================================ */

        const TESTING_RE =
          /^(test|testing)([\s.!]+(test|testing))*[\s.!]*$/i;

        const CONTACT_RE =
          /contact\s*(us|support)|talk\s*to\s*(a\s*|our\s*)?(support|human|team|agent|someone)|speak\s*(to|with)\s*(a\s*|our\s*)?(support|human|team|agent|someone)|open\s*a\s*ticket|get\s*in\s*touch|customer\s*support/i;

        function isContactTrigger(
          text
        ) {

          return !!text &&
            CONTACT_RE.test(
              text
            );
        }

        /* ============================================================
           SEND MESSAGE
        ============================================================ */

        async function sendMessage(
          presetText
        ) {

          if (state.ended) return;

          const text =
            presetText !== undefined
              ? presetText
              : inputField.value.trim();

          if (!text) return;

          if (
            isContactTrigger(text)
          ) {

            renderUserMessage(
              text
            );

            state.messages.push({
              role: 'user',
              text,
            });

            saveState();

            if (
              presetText ===
              undefined
            ) {
              inputField.value =
                '';
            }

            const optBox =
              document.getElementById(
                `ilf-options-container-${botId}`
              );

            if (optBox) {
              optBox.style.display =
                'none';
            }

            showLeadForm();

            return;
          }

          const isFirstRealMessage =
            state.messages.filter(
              (m) =>
                m.role === 'user'
            ).length === 0;

          if (
            isFirstRealMessage &&
            !state.testingPromptAnswered &&
            TESTING_RE.test(text)
          ) {

            state.testingPromptAnswered =
              true;

            saveState();

            const optBox =
              document.getElementById(
                `ilf-options-container-${botId}`
              );

            if (optBox) {
              optBox.style.display =
                'none';
            }

            renderUserMessage(
              text
            );

            state.messages.push({
              role: 'user',
              text,
            });

            saveState();

            if (
              presetText ===
              undefined
            ) {
              inputField.value =
                '';
            }

            const askText =
              "Looks like you might just be testing things out — want me to save this conversation afterward?";

            const wrap =
              document.createElement(
                'div'
              );

            const bubble =
              document.createElement(
                'div'
              );

            bubble.className =
              'ilf-msg-bot';

            bubble.innerHTML =
              formatMessage(
                askText
              );

            wrap.appendChild(
              bubble
            );

            const optWrap =
              document.createElement(
                'div'
              );

            optWrap.className =
              'ilf-reply-options';

            [
              'Yes, save it',
              "No, don't save it",
            ].forEach(
              (label) => {

                const btn =
                  document.createElement(
                    'button'
                  );

                btn.className =
                  'ilf-option-btn';

                btn.type =
                  'button';

                btn.textContent =
                  label;

                btn.addEventListener(
                  'click',
                  () => {

                    optWrap.style.display =
                      'none';

                    state.persistChat =
                      label.startsWith(
                        'Yes'
                      );

                    state.visitorMessageCount +=
                      1;

                    saveState();

                    renderUserMessage(
                      label
                    );

                    sendMessageToApi(
                      text
                    );
                  }
                );

                optWrap.appendChild(
                  btn
                );
              }
            );

            wrap.appendChild(
              optWrap
            );

            messagesContainer.appendChild(
              wrap
            );

            messagesContainer.scrollTop =
              messagesContainer.scrollHeight;

            return;
          }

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

          if (
            presetText ===
            undefined
          ) {
            inputField.value =
              '';
          }

          messagesContainer.scrollTop =
            messagesContainer.scrollHeight;

          const optBox =
            document.getElementById(
              `ilf-options-container-${botId}`
            );

          if (optBox) {
            optBox.style.display =
              'none';
          }

          await sendMessageToApi(
            text
          );
        }

        /* ============================================================
           API
        ============================================================ */

        async function sendMessageToApi(
          text
        ) {

          const loadingMsg =
            document.createElement(
              'div'
            );

          loadingMsg.className =
            'ilf-typing';

          loadingMsg.innerHTML = `
            <span></span>
            <span></span>
            <span></span>
          `;

          messagesContainer.appendChild(
            loadingMsg
          );

          messagesContainer.scrollTop =
            messagesContainer.scrollHeight;

          const history =
            state.messages
              .slice(0, -1)
              .slice(-8)
              .map(
                (m) => ({
                  role:
                    m.role ===
                    'user'
                      ? 'user'
                      : 'assistant',

                  content:
                    m.text,
                })
              );

          let replyText =
            'Sorry, something went wrong processing your request.';

          let replyOptions =
            [];

          let replyCards =
            [];

          try {

            const res =
              await fetch(
                `${baseUrl}/api/chat`,
                {
                  method: 'POST',

                  headers: {
                    'Content-Type':
                      'application/json',
                  },

                  body:
                    JSON.stringify({
                      botId,

                      message:
                        text,

                      history,

                      sessionId:
                        state.sessionId,

                      visitorName:
                        state.visitorIdentity
                          ? state.visitorIdentity
                              .name
                          : undefined,

                      visitorEmail:
                        state.visitorIdentity
                          ? state.visitorIdentity
                              .email
                          : undefined,

                      visitorPhone:
                        state.visitorIdentity
                          ? state.visitorIdentity
                              .phone
                          : undefined,

                      persist:
                        state.persistChat,
                    }),
                }
              );

            const data =
              await res.json();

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

            replyText =
              'Network error. Could not reach AI engine.';
          }

          loadingMsg.remove();

          renderBotMessage(
            replyText,
            replyOptions,
            true,
            replyCards
          );

          state.messages.push({
            role: 'bot',

            text:
              replyText,

            options:
              replyOptions,

            cards:
              replyCards,
          });

          saveState();

          messagesContainer.scrollTop =
            messagesContainer.scrollHeight;

          if (
            leadCaptureEnabled &&
            leadCaptureTriggerCount > 0 &&
            state.visitorMessageCount >=
              leadCaptureTriggerCount
          ) {

            showLeadForm();
          }
        }

        /* ============================================================
           EVENTS
        ============================================================ */

        sendBtn.addEventListener(
          'click',
          () => {
            sendMessage();
          }
        );

        inputField.addEventListener(
          'keydown',
          (e) => {

            if (
              e.key ===
              'Enter'
            ) {

              e.preventDefault();

              sendMessage();
            }
          }
        );

        /* ============================================================
           RESTORE OPEN STATE
        ============================================================ */

        if (state.isOpen) {
          setTimeout(
            () => {
              setOpen(true);
            },
            100
          );
        }

        /* ============================================================
           STORAGE SYNC
        ============================================================ */

        window.addEventListener(
          'storage',
          (e) => {

            if (
              e.key !==
                STORAGE_KEY ||
              !e.newValue
            ) {
              return;
            }

            try {

              const updated =
                JSON.parse(
                  e.newValue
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
      })
      .catch((err) => {
        console.error(
          'Chatbot widget initialization failed:',
          err
        );
      });
  }

  /* ================================================================
     INITIALIZE
  ================================================================ */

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