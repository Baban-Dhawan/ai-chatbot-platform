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

    const baseUrl = new URL(scriptTag.src, window.location.href).origin;

    const oldContainer = document.getElementById(
      `ilf-widget-container-${botId}`
    );

    if (oldContainer) oldContainer.remove();

    const oldStyle = document.getElementById(
      `ilf-custom-style-${botId}`
    );

    if (oldStyle) oldStyle.remove();

    fetch(`${baseUrl}/api/bot?botId=${encodeURIComponent(botId)}&t=${Date.now()}`)
      .then(async (res) => {
        if (!res.ok) {
          throw new Error(`Bot configuration request failed: ${res.status}`);
        }

        return res.json();
      })
      .then((config) => {
        if (!config || config.botActive === false) {
          return;
        }

        /* ============================================================
           CONFIG
        ============================================================ */

        const themeColor = config.themeColor || '#7C5CFF';
        const textColor = config.textColor || '#172033';
        const bgColor = config.bgColor || '#FFFFFF';

        const position = config.position || 'bottom-right';

        const padding = config.padding
          ? `${config.padding}px`
          : '0px';

        const iconPadding = config.iconPadding
          ? `${config.iconPadding}px`
          : '0px';

        const customCss = config.customCss || '';

        const welcomeMessage =
          config.welcomeMessage ||
          'Hello! How can I help you today?';

        const quickOptions =
          Array.isArray(config.quickOptions)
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

        const botName =
          config.botName || 'AI Assistant';

        const hasOptions = quickOptions.length > 0;

        /* ============================================================
           POSITION
        ============================================================ */

        let positionStyles = `
          right: 24px;
          bottom: 24px;
          align-items: flex-end;
        `;

        if (position === 'bottom-left') {
          positionStyles = `
            left: 24px;
            bottom: 24px;
            align-items: flex-start;
          `;
        }

        if (position === 'top-right') {
          positionStyles = `
            right: 24px;
            top: 24px;
            align-items: flex-end;
          `;
        }

        if (position === 'top-left') {
          positionStyles = `
            left: 24px;
            top: 24px;
            align-items: flex-start;
          `;
        }

        /* ============================================================
           PREMIUM CSS
        ============================================================ */

        const styleElement = document.createElement('style');

        styleElement.id = `ilf-custom-style-${botId}`;

        styleElement.textContent = `
          /* ==========================================================
             ROOT
          ========================================================== */

          .ilf-widget-wrapper {
            position: fixed !important;
            z-index: 2147483000 !important;

            ${positionStyles}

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

            font-size: 14px;

            box-sizing: border-box;

            isolation: isolate;
          }

          .ilf-widget-wrapper *,
          .ilf-widget-wrapper *::before,
          .ilf-widget-wrapper *::after {
            box-sizing: border-box;
          }

          /* ==========================================================
             CHAT WINDOW
          ========================================================== */

          .ilf-chat-window {
            position: relative;

            width: 365px;
            height: 560px;

            display: flex;
            flex-direction: column;

            overflow: visible;

            background:
              linear-gradient(
                145deg,
                rgba(255,255,255,.98),
                rgba(248,250,255,.96)
              ) !important;

            color: ${textColor} !important;

            border-radius: 24px !important;

            border: 1px solid rgba(255,255,255,.85) !important;

            box-shadow:
              0 30px 80px rgba(15,23,42,.20),
              0 12px 35px rgba(15,23,42,.12),
              inset 0 1px 0 rgba(255,255,255,.9) !important;

            backdrop-filter: blur(20px);

            opacity: 0;
            visibility: hidden;
            pointer-events: none;

            transform:
              translateY(18px)
              scale(.96);

            transform-origin: bottom right;

            transition:
              opacity .28s ease,
              transform .35s cubic-bezier(.2,.8,.2,1),
              visibility .28s ease;
          }

          .ilf-chat-window.open {
            opacity: 1;
            visibility: visible;
            pointer-events: auto;

            transform:
              translateY(0)
              scale(1);
          }

          /* ==========================================================
             HEADER
          ========================================================== */

          .ilf-chat-header {
            position: relative;

            flex-shrink: 0;

            height: 76px;

            padding: 14px 14px 14px 16px;

            display: flex;
            align-items: center;
            justify-content: space-between;

            color: #fff !important;

            border-radius: 23px 23px 0 0;

            overflow: visible;

            background:
              linear-gradient(
                135deg,
                ${themeColor},
                color-mix(
                  in srgb,
                  ${themeColor} 65%,
                  #101827
                )
              ) !important;

            box-shadow:
              inset 0 -1px 0 rgba(255,255,255,.12);
          }

          .ilf-chat-header::before {
            content: "";

            position: absolute;

            width: 170px;
            height: 170px;

            top: -100px;
            right: -50px;

            border-radius: 50%;

            background:
              radial-gradient(
                circle,
                rgba(255,255,255,.22),
                transparent 68%
              );

            pointer-events: none;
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
                rgba(255,255,255,.35),
                transparent
              );
          }

          /* ==========================================================
             BRAND
          ========================================================== */

          .ilf-header-brand {
            position: relative;
            z-index: 2;

            display: flex;
            align-items: center;

            gap: 11px;

            min-width: 0;
          }

          .ilf-brand-avatar {
            width: 42px;
            height: 42px;

            flex-shrink: 0;

            display: flex;
            align-items: center;
            justify-content: center;

            border-radius: 14px;

            background:
              linear-gradient(
                145deg,
                rgba(255,255,255,.28),
                rgba(255,255,255,.08)
              );

            border: 1px solid rgba(255,255,255,.28);

            box-shadow:
              0 8px 20px rgba(0,0,0,.12),
              inset 0 1px 0 rgba(255,255,255,.3);

            backdrop-filter: blur(10px);

            overflow: hidden;
          }

          .ilf-brand-avatar img {
            width: 100%;
            height: 100%;

            object-fit: cover;

            border-radius: 13px;
          }

          .ilf-brand-avatar svg {
            width: 21px;
            height: 21px;
          }

          .ilf-brand-info {
            min-width: 0;

            display: flex;
            flex-direction: column;

            gap: 3px;
          }

          .ilf-brand-name {
            color: #fff;

            font-size: 14px;
            font-weight: 700;

            letter-spacing: -.01em;

            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;

            max-width: 190px;
          }

          .ilf-brand-status {
            display: flex;
            align-items: center;
            gap: 5px;

            color: rgba(255,255,255,.75);

            font-size: 10.5px;
            font-weight: 500;
          }

          .ilf-online-dot {
            width: 7px;
            height: 7px;

            border-radius: 50%;

            background: #52E6A7;

            box-shadow:
              0 0 0 3px rgba(82,230,167,.13),
              0 0 12px rgba(82,230,167,.75);

            animation: ilf-pulse 2s infinite;
          }

          @keyframes ilf-pulse {
            0%, 100% {
              box-shadow:
                0 0 0 3px rgba(82,230,167,.13),
                0 0 10px rgba(82,230,167,.55);
            }

            50% {
              box-shadow:
                0 0 0 6px rgba(82,230,167,.05),
                0 0 18px rgba(82,230,167,.85);
            }
          }

          /* ==========================================================
             HEADER ACTIONS
          ========================================================== */

          .ilf-header-actions {
            position: relative;
            z-index: 100;

            display: flex;
            align-items: center;

            gap: 4px;
          }

          .ilf-icon-btn {
            width: 32px;
            height: 32px;

            display: flex;
            align-items: center;
            justify-content: center;

            border: 1px solid rgba(255,255,255,.12);

            border-radius: 10px;

            background: rgba(255,255,255,.09);

            color: #fff;

            cursor: pointer;

            font-size: 17px;
            line-height: 1;

            transition:
              transform .18s ease,
              background .18s ease,
              box-shadow .18s ease;
          }

          .ilf-icon-btn:hover {
            transform: translateY(-1px);

            background: rgba(255,255,255,.18);

            box-shadow:
              0 5px 14px rgba(0,0,0,.12);
          }

          .ilf-icon-btn:active {
            transform: scale(.93);
          }

          /* ==========================================================
             MENU
          ========================================================== */

          .ilf-menu-dropdown {
            position: absolute;

            top: calc(100% + 10px);
            right: 0;

            z-index: 999999999 !important;

            min-width: 205px;

            padding: 6px;

            background:
              rgba(255,255,255,.98);

            color: #182033;

            border:
              1px solid rgba(15,23,42,.08);

            border-radius: 15px;

            box-shadow:
              0 22px 55px rgba(15,23,42,.20),
              0 5px 18px rgba(15,23,42,.10);

            backdrop-filter: blur(20px);

            opacity: 0;
            visibility: hidden;
            pointer-events: none;

            transform:
              translateY(-5px)
              scale(.96);

            transform-origin: top right;

            transition:
              opacity .18s ease,
              transform .18s ease,
              visibility .18s ease;
          }

          .ilf-menu-dropdown.open {
            opacity: 1;

            visibility: visible;

            pointer-events: auto;

            transform:
              translateY(0)
              scale(1);
          }

          .ilf-menu-item {
            width: 100%;

            display: flex;
            align-items: center;

            gap: 10px;

            padding: 10px 11px;

            border: none;

            border-radius: 10px;

            background: transparent;

            color: #263047;

            text-align: left;

            font-size: 12px;
            font-weight: 600;

            cursor: pointer;

            transition:
              background .16s ease,
              color .16s ease,
              transform .16s ease;
          }

          .ilf-menu-item:hover {
            background: #f3f5fb;

            color: ${themeColor};

            transform: translateX(2px);
          }

          .ilf-menu-item + .ilf-menu-item {
            margin-top: 2px;
          }

          /* ==========================================================
             MESSAGES
          ========================================================== */

          .ilf-messages {
            position: relative;

            flex: 1;

            min-height: 0;

            overflow-y: auto;

            overflow-x: hidden;

            padding: 18px 15px 14px;

            background:
              radial-gradient(
                circle at 10% 0%,
                rgba(124,92,255,.045),
                transparent 35%
              ),
              linear-gradient(
                180deg,
                rgba(248,250,255,.65),
                rgba(255,255,255,.96)
              );
          }

          .ilf-messages::-webkit-scrollbar {
            width: 5px;
          }

          .ilf-messages::-webkit-scrollbar-track {
            background: transparent;
          }

          .ilf-messages::-webkit-scrollbar-thumb {
            background: rgba(100,116,139,.20);

            border-radius: 99px;
          }

          /* ==========================================================
             MESSAGE BUBBLES
          ========================================================== */

          .ilf-message-wrap {
            animation:
              ilf-message-in .32s cubic-bezier(.2,.8,.2,1);
          }

          @keyframes ilf-message-in {
            from {
              opacity: 0;
              transform:
                translateY(9px)
                scale(.98);
            }

            to {
              opacity: 1;
              transform:
                translateY(0)
                scale(1);
            }
          }

          .ilf-msg-user {
            position: relative;

            width: fit-content;

            max-width: 82%;

            margin-left: auto;
            margin-bottom: 9px;

            padding: 10px 13px;

            border-radius:
              15px
              15px
              5px
              15px;

            background:
              linear-gradient(
                135deg,
                ${themeColor},
                color-mix(
                  in srgb,
                  ${themeColor} 72%,
                  #182033
                )
              );

            color: #fff;

            font-size: 13px;

            line-height: 1.5;

            word-break: break-word;

            box-shadow:
              0 8px 20px color-mix(
                in srgb,
                ${themeColor} 22%,
                transparent
              );

            animation:
              ilf-message-in .28s ease;
          }

          .ilf-msg-bot {
            width: fit-content;

            max-width: 90%;

            margin-right: auto;
            margin-bottom: 9px;

            padding: 11px 13px;

            border-radius:
              15px
              15px
              15px
              5px;

            background:
              rgba(255,255,255,.94);

            color: ${textColor};

            border:
              1px solid rgba(15,23,42,.065);

            box-shadow:
              0 5px 16px rgba(15,23,42,.045);

            font-size: 13px;

            line-height: 1.5;

            word-break: break-word;

            animation:
              ilf-message-in .28s ease;
          }

          .ilf-msg-bot p {
            margin: 0 0 7px;
          }

          .ilf-msg-bot p:last-child {
            margin-bottom: 0;
          }

          .ilf-msg-bot strong {
            font-weight: 750;
          }

          .ilf-inline-link {
            color: ${themeColor} !important;

            font-weight: 650 !important;

            text-decoration: none !important;

            border-bottom:
              1px solid color-mix(
                in srgb,
                ${themeColor} 30%,
                transparent
              );
          }

          .ilf-msg-bot ul,
          .ilf-msg-bot ol {
            margin: 5px 0 7px;

            padding-left: 20px;
          }

          .ilf-msg-bot li {
            margin-bottom: 3px;
          }

          /* ==========================================================
             TYPING
          ========================================================== */

          .ilf-typing {
            display: flex;

            align-items: center;

            gap: 4px;

            width: fit-content;

            padding: 11px 14px;

            border-radius:
              15px
              15px
              15px
              5px;

            background: #fff;

            border:
              1px solid rgba(15,23,42,.06);

            box-shadow:
              0 5px 16px rgba(15,23,42,.05);
          }

          .ilf-typing span {
            width: 5px;
            height: 5px;

            border-radius: 50%;

            background: ${themeColor};

            animation:
              ilf-typing 1.2s infinite ease-in-out;
          }

          .ilf-typing span:nth-child(2) {
            animation-delay: .15s;
          }

          .ilf-typing span:nth-child(3) {
            animation-delay: .30s;
          }

          @keyframes ilf-typing {
            0%, 60%, 100% {
              transform: translateY(0);

              opacity: .45;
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

            gap: 7px;

            margin:
              3px
              0
              12px;
          }

          .ilf-option-btn {
            width: 100%;

            padding: 9px 12px;

            border-radius: 12px;

            border:
              1px solid color-mix(
                in srgb,
                ${themeColor} 28%,
                #fff
              );

            background:
              linear-gradient(
                135deg,
                #fff,
                #fafaff
              );

            color: ${themeColor};

            font-size: 12px;
            font-weight: 650;

            text-align: left;

            cursor: pointer;

            box-shadow:
              0 4px 12px rgba(15,23,42,.04);

            transition:
              transform .18s ease,
              box-shadow .18s ease,
              background .18s ease,
              color .18s ease;
          }

          .ilf-option-btn:hover:not(:disabled) {
            transform:
              translateY(-2px);

            background:
              linear-gradient(
                135deg,
                ${themeColor},
                color-mix(
                  in srgb,
                  ${themeColor} 70%,
                  #182033
                )
              );

            color: #fff;

            box-shadow:
              0 9px 20px color-mix(
                in srgb,
                ${themeColor} 22%,
                transparent
              );
          }

          .ilf-option-btn:active {
            transform: scale(.98);
          }

          /* ==========================================================
             INPUT AREA
          ========================================================== */

          .ilf-input-area {
            flex-shrink: 0;

            padding: 10px 11px 11px;

            border-top:
              1px solid rgba(15,23,42,.07);

            background:
              rgba(255,255,255,.96);

            border-radius:
              0
              0
              23px
              23px;

            box-shadow:
              0 -6px 20px rgba(15,23,42,.025);
          }

          .ilf-input-shell {
            display: flex;

            align-items: center;

            gap: 7px;

            padding: 5px;

            border-radius: 15px;

            background: #f5f7fb;

            border:
              1px solid rgba(15,23,42,.07);

            transition:
              border-color .2s ease,
              box-shadow .2s ease,
              background .2s ease;
          }

          .ilf-input-shell:focus-within {
            background: #fff;

            border-color:
              color-mix(
                in srgb,
                ${themeColor} 40%,
                #fff
              );

            box-shadow:
              0 0 0 4px color-mix(
                in srgb,
                ${themeColor} 9%,
                transparent
              );
          }

          .ilf-input-field {
            flex: 1;

            min-width: 0;

            height: 38px;

            padding:
              0
              9px;

            border: none !important;

            outline: none !important;

            background: transparent !important;

            color: #182033 !important;

            font-size: 13px;

            font-family: inherit;
          }

          .ilf-input-field::placeholder {
            color: #9aa3b5;
          }

          .ilf-send-btn {
            width: 38px;
            height: 38px;

            flex-shrink: 0;

            display: flex;

            align-items: center;
            justify-content: center;

            padding: 0 !important;

            border: none;

            border-radius: 11px;

            background:
              linear-gradient(
                135deg,
                ${themeColor},
                color-mix(
                  in srgb,
                  ${themeColor} 68%,
                  #182033
                )
              ) !important;

            color: #fff;

            cursor: pointer;

            box-shadow:
              0 7px 16px color-mix(
                in srgb,
                ${themeColor} 25%,
                transparent
              );

            transition:
              transform .18s ease,
              box-shadow .18s ease;
          }

          .ilf-send-btn:hover:not(:disabled) {
            transform:
              translateY(-2px);

            box-shadow:
              0 10px 22px color-mix(
                in srgb,
                ${themeColor} 32%,
                transparent
              );
          }

          .ilf-send-btn:active {
            transform: scale(.92);
          }

          .ilf-send-btn svg {
            width: 17px;
            height: 17px;
          }

          .ilf-input-disabled {
            opacity: .45;
          }

          /* ==========================================================
             FLOATING BUTTON
          ========================================================== */

          .ilf-trigger-btn {
            position: relative;

            width: 62px !important;
            height: 62px !important;

            padding: ${iconPadding} !important;

            display: flex !important;

            align-items: center !important;
            justify-content: center !important;

            border:
              1px solid rgba(255,255,255,.32) !important;

            border-radius: 21px !important;

            background:
              linear-gradient(
                145deg,
                ${themeColor},
                color-mix(
                  in srgb,
                  ${themeColor} 62%,
                  #101827
                )
              ) !important;

            color: #fff !important;

            cursor: pointer !important;

            outline: none !important;

            box-shadow:
              0 18px 38px color-mix(
                in srgb,
                ${themeColor} 30%,
                transparent
              ),
              0 7px 18px rgba(15,23,42,.15),
              inset 0 1px 0 rgba(255,255,255,.28) !important;

            transition:
              transform .28s cubic-bezier(.2,.8,.2,1),
              box-shadow .28s ease,
              border-radius .28s ease;
          }

          .ilf-trigger-btn::before {
            content: "";

            position: absolute;

            inset: -5px;

            border-radius: 25px;

            border:
              1px solid color-mix(
                in srgb,
                ${themeColor} 30%,
                transparent
              );

            animation:
              ilf-orbit 3s infinite ease-in-out;

            pointer-events: none;
          }

          @keyframes ilf-orbit {
            0%, 100% {
              opacity: .15;

              transform: scale(.98);
            }

            50% {
              opacity: .65;

              transform: scale(1.04);
            }
          }

          .ilf-trigger-btn:hover {
            transform:
              translateY(-4px)
              scale(1.025);

            box-shadow:
              0 24px 48px color-mix(
                in srgb,
                ${themeColor} 35%,
                transparent
              ),
              0 9px 20px rgba(15,23,42,.16),
              inset 0 1px 0 rgba(255,255,255,.32);
          }

          .ilf-trigger-btn:active {
            transform:
              translateY(0)
              scale(.94);
          }

          .ilf-trigger-btn svg {
            position: relative;
            z-index: 2;

            width: 25px;
            height: 25px;
          }

          .ilf-close-icon {
            position: relative;
            z-index: 2;

            font-size: 21px;

            font-weight: 300;

            line-height: 1;

            animation:
              ilf-icon-in .2s ease;
          }

          @keyframes ilf-icon-in {
            from {
              opacity: 0;
              transform: rotate(-90deg) scale(.7);
            }

            to {
              opacity: 1;
              transform: rotate(0) scale(1);
            }
          }

          /* ==========================================================
             EXPANDED MODE
             Smaller than the old 760px design
          ========================================================== */

          .ilf-widget-wrapper.ilf-expanded .ilf-chat-window {
            position: fixed !important;

            top: 50% !important;
            left: 50% !important;

            right: auto !important;
            bottom: auto !important;

            width: min(610px, 92vw) !important;
            height: min(650px, 86vh) !important;

            max-width: 610px !important;
            max-height: 650px !important;

            transform:
              translate(-50%, -50%)
              scale(1) !important;

            border-radius: 24px !important;

            z-index: 2147483002 !important;
          }

          .ilf-expand-backdrop {
            position: fixed !important;

            inset: 0 !important;

            z-index: 2147483001 !important;

            background:
              rgba(10,15,28,.46);

            backdrop-filter:
              blur(5px);

            opacity: 0;

            visibility: hidden;

            pointer-events: none;

            transition:
              opacity .25s ease,
              visibility .25s ease;
          }

          .ilf-widget-wrapper.ilf-expanded
          .ilf-expand-backdrop {
            opacity: 1;

            visibility: visible;

            pointer-events: auto;
          }

          /* ==========================================================
             LEAD FORM
          ========================================================== */

          .ilf-lead-form,
          .ilf-pre-chat-form {
            padding: 13px;

            margin-bottom: 10px;

            display: flex;

            flex-direction: column;

            gap: 8px;

            background:
              linear-gradient(
                145deg,
                #fff,
                #f7f8fc
              );

            border:
              1px solid rgba(15,23,42,.07);

            border-radius: 15px;

            box-shadow:
              0 7px 20px rgba(15,23,42,.05);

            animation:
              ilf-message-in .3s ease;
          }

          .ilf-lead-form p,
          .ilf-pre-chat-form p {
            margin: 0 0 3px;

            color: ${textColor};

            font-size: 12px;

            line-height: 1.45;
          }

          .ilf-lead-input,
          .ilf-lead-textarea {
            width: 100%;

            padding: 9px 10px;

            border:
              1px solid #e1e5ed;

            border-radius: 10px;

            outline: none;

            background: #fff;

            color: #182033;

            font-size: 12px;

            font-family: inherit;

            transition:
              border-color .18s ease,
              box-shadow .18s ease;
          }

          .ilf-lead-input:focus,
          .ilf-lead-textarea:focus {
            border-color:
              color-mix(
                in srgb,
                ${themeColor} 55%,
                #fff
              );

            box-shadow:
              0 0 0 3px color-mix(
                in srgb,
                ${themeColor} 8%,
                transparent
              );
          }

          .ilf-lead-textarea {
            resize: vertical;

            min-height: 60px;
          }

          .ilf-lead-submit {
            width: 100%;

            padding: 9px 12px;

            border: none;

            border-radius: 10px;

            background:
              linear-gradient(
                135deg,
                ${themeColor},
                color-mix(
                  in srgb,
                  ${themeColor} 65%,
                  #182033
                )
              );

            color: #fff;

            font-size: 12px;

            font-weight: 700;

            cursor: pointer;

            box-shadow:
              0 7px 16px color-mix(
                in srgb,
                ${themeColor} 20%,
                transparent
              );

            transition:
              transform .18s ease,
              box-shadow .18s ease;
          }

          .ilf-lead-submit:hover {
            transform: translateY(-1px);

            box-shadow:
              0 10px 22px color-mix(
                in srgb,
                ${themeColor} 26%,
                transparent
              );
          }

          .ilf-lead-cancel {
            border: none;

            background: transparent;

            color: #8c96a8;

            font-size: 11px;

            cursor: pointer;
          }

          /* ==========================================================
             END CHAT
          ========================================================== */

          .ilf-ended-block {
            padding: 14px;

            margin-top: 10px;

            text-align: center;

            border-radius: 14px;

            background:
              linear-gradient(
                145deg,
                #f8fafc,
                #fff
              );

            border:
              1px solid rgba(15,23,42,.06);
          }

          .ilf-ended-block p {
            margin: 0 0 9px;

            color: #8b95a7;

            font-size: 11px;
          }

          .ilf-restart-btn {
            padding: 8px 14px;

            border: none;

            border-radius: 10px;

            background: ${themeColor};

            color: #fff;

            font-size: 11px;

            font-weight: 700;

            cursor: pointer;
          }

          /* ==========================================================
             CARDS
          ========================================================== */

          .ilf-cards-single {
            margin: 5px 0 10px;
          }

          .ilf-cards-slider {
            display: flex;

            gap: 8px;

            overflow-x: auto;

            margin: 5px 0 10px;

            padding-bottom: 5px;

            scroll-snap-type: x proximity;

            -webkit-overflow-scrolling: touch;
          }

          .ilf-cards-slider::-webkit-scrollbar {
            height: 4px;
          }

          .ilf-cards-slider::-webkit-scrollbar-thumb {
            background: rgba(0,0,0,.14);

            border-radius: 10px;
          }

          .ilf-card {
            display: block;

            flex-shrink: 0;

            width: 155px;

            overflow: hidden;

            text-decoration: none;

            background: #fff;

            border:
              1px solid rgba(15,23,42,.07);

            border-radius: 13px;

            box-shadow:
              0 6px 18px rgba(15,23,42,.05);

            cursor: pointer;

            transition:
              transform .2s ease,
              box-shadow .2s ease;
          }

          .ilf-cards-single .ilf-card {
            width: 100%;
          }

          .ilf-card:hover {
            transform:
              translateY(-3px);

            box-shadow:
              0 12px 28px rgba(15,23,42,.10);
          }

          .ilf-card-img-wrap {
            position: relative;

            width: 100%;

            aspect-ratio: 4 / 3;

            display: flex;

            align-items: center;
            justify-content: center;

            background: #eef1f6;

            overflow: hidden;
          }

          .ilf-card-img-wrap img {
            width: 100%;
            height: 100%;

            object-fit: cover;
          }

          .ilf-card-img-wrap.ilf-card-logo-fallback img {
            width: 42%;
            height: 42%;

            object-fit: contain;
          }

          .ilf-card-title {
            padding: 8px 9px;

            color: ${textColor};

            font-size: 11.5px;

            font-weight: 650;

            line-height: 1.35;
          }

          .ilf-play-overlay {
            position: absolute;

            inset: 0;

            display: flex;

            align-items: center;
            justify-content: center;

            background:
              rgba(0,0,0,.18);
          }

          .ilf-play-overlay svg {
            width: 42px;
            height: 42px;
          }

          /* ==========================================================
             VIDEO MODAL
          ========================================================== */

          .ilf-video-modal-backdrop {
            position: fixed;

            inset: 0;

            z-index: 2147483647;

            display: flex;

            align-items: center;
            justify-content: center;

            padding: 20px;

            background:
              rgba(0,0,0,.78);

            backdrop-filter: blur(7px);

            animation:
              ilf-fade-in .2s ease;
          }

          @keyframes ilf-fade-in {
            from {
              opacity: 0;
            }

            to {
              opacity: 1;
            }
          }

          .ilf-video-modal {
            position: relative;

            width: 100%;

            max-width: 650px;

            aspect-ratio: 16 / 9;

            overflow: hidden;

            background: #000;

            border-radius: 15px;

            box-shadow:
              0 30px 80px rgba(0,0,0,.45);
          }

          .ilf-video-modal iframe,
          .ilf-video-modal video {
            width: 100%;
            height: 100%;

            border: none;
          }

          .ilf-video-modal-close {
            position: absolute;

            top: -38px;
            right: 0;

            border: none;

            background: transparent;

            color: #fff;

            font-size: 23px;

            cursor: pointer;
          }

          /* ==========================================================
             MOBILE
          ========================================================== */

          @media (max-width: 520px) {
            .ilf-widget-wrapper {
              left: 12px !important;
              right: 12px !important;

              bottom: 12px !important;
              top: auto !important;

              align-items: stretch !important;
            }

            .ilf-chat-window {
              width: 100% !important;

              height:
                min(
                  600px,
                  calc(100vh - 95px)
                ) !important;

              border-radius: 21px !important;
            }

            .ilf-trigger-btn {
              align-self: flex-end;

              width: 58px !important;
              height: 58px !important;
            }

            .ilf-widget-wrapper.ilf-expanded
            .ilf-chat-window {
              width: calc(100vw - 20px) !important;

              height: calc(100vh - 30px) !important;

              max-width: none !important;
              max-height: none !important;

              border-radius: 20px !important;
            }

            .ilf-menu-dropdown {
              right: -2px;
            }
          }

          ${customCss}
        `;

        document.head.appendChild(styleElement);

        /* ============================================================
           HELPERS
        ============================================================ */

        function escapeHtml(str) {
          const div = document.createElement('div');

          div.textContent = String(str ?? '');

          return div.innerHTML;
        }

        const LINK_RE =
          /(https?:\\/\\/[^\\s<]+)|([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,})|(\\+?\\d[\\d\\-.\\s()]{7,}\\d)/g;

        function linkify(text) {
          return text.replace(
            LINK_RE,
            function (match, url, email, phone) {
              if (url) {
                const trailMatch =
                  url.match(/[).,!?]+$/);

                const trail =
                  trailMatch
                    ? trailMatch[0]
                    : '';

                const clean =
                  trail
                    ? url.slice(0, -trail.length)
                    : url;

                let label = clean;

                try {
                  label =
                    new URL(clean)
                      .hostname
                      .replace(/^www\\./, '');
                } catch (e) {}

                return (
                  `<a href="${clean}" ` +
                  `target="_blank" ` +
                  `rel="noopener noreferrer" ` +
                  `class="ilf-inline-link">${label}</a>` +
                  trail
                );
              }

              if (email) {
                return (
                  `<a href="mailto:${email}" ` +
                  `class="ilf-inline-link">${email}</a>`
                );
              }

              if (phone) {
                const digits =
                  phone.replace(/[^\d+]/g, '');

                if (
                  digits.replace(/\D/g, '').length <
                  7
                ) {
                  return match;
                }

                return (
                  `<a href="tel:${digits}" ` +
                  `class="ilf-inline-link">${phone.trim()}</a>`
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

          let output = '';

          let listBuffer = [];

          let listType = null;

          function flushList() {
            if (!listBuffer.length) return;

            output +=
              `<${listType}>` +
              listBuffer
                .map(
                  (item) =>
                    `<li>${item}</li>`
                )
                .join('') +
              `</${listType}>`;

            listBuffer = [];

            listType = null;
          }

          lines.forEach((line) => {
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
              if (listType !== 'ul') {
                flushList();

                listType = 'ul';
              }

              listBuffer.push(
                bullet[1]
              );

              return;
            }

            if (numbered) {
              if (listType !== 'ol') {
                flushList();

                listType = 'ol';
              }

              listBuffer.push(
                numbered[1]
              );

              return;
            }

            flushList();

            if (trimmed) {
              output +=
                `<p>${trimmed}</p>`;
            }
          });

          flushList();

          return (
            output ||
            `<p>${html}</p>`
          );
        }

        /* ============================================================
           STORAGE
        ============================================================ */

        const STORAGE_KEY =
          `ilf_chat_${botId}`;

        function createSessionId() {
          if (
            window.crypto &&
            window.crypto.randomUUID
          ) {
            return window.crypto.randomUUID();
          }

          return (
            `sid_${Date.now()}_` +
            Math.random()
              .toString(36)
              .slice(2)
          );
        }

        function loadStoredState() {
          try {
            const raw =
              localStorage.getItem(
                STORAGE_KEY
              );

            if (!raw) return null;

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
          } catch (e) {
            return null;
          }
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

          leadPromptResolved:
            restored
              ? !!restored.leadPromptResolved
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
              ? restored.visitorIdentity ||
                null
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
          } catch (e) {}
        }

        function substituteName(text) {
          const first =
            state.visitorIdentity &&
            state.visitorIdentity.name
              ? state.visitorIdentity.name
                  .trim()
                  .split(/\s+/)[0]
              : '';

          return String(text)
            .replace(
              /\{name\}/g,
              first || 'there'
            );
        }

        if (!restored) {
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
            class="ilf-expand-backdrop">
          </div>

          <div
            id="ilf-chat-box-${botId}"
            class="ilf-chat-window">

            <div class="ilf-chat-header">

              <div class="ilf-header-brand">

                <div class="ilf-brand-avatar">
                  ${
                    config.logoUrl
                      ? `<img
                          src="${escapeHtml(
                            config.logoUrl
                          )}"
                          alt=""
                        />`
                      : `
                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="white"
                          stroke-width="1.8"
                        >
                          <path
                            d="M20 11.5a8 8 0 0 1-8 8
                            8.6 8.6 0 0 1-3.3-.65
                            L4 20l1.15-3.65
                            A8 8 0 1 1 20 11.5Z"
                          />
                          <path
                            d="M8 12h.01M12 12h.01M16 12h.01"
                            stroke-linecap="round"
                          />
                        </svg>
                      `
                  }
                </div>

                <div class="ilf-brand-info">

                  <div class="ilf-brand-name">
                    ${escapeHtml(botName)}
                  </div>

                  <div class="ilf-brand-status">
                    <span class="ilf-online-dot"></span>
                    Online · Usually replies instantly
                  </div>

                </div>

              </div>

              <div class="ilf-header-actions">

                <button
                  id="ilf-menu-toggle-${botId}"
                  class="ilf-icon-btn"
                  type="button"
                  aria-label="More options"
                  title="More options"
                >
                  ⋯
                </button>

                <button
                  id="ilf-minimize-${botId}"
                  class="ilf-icon-btn"
                  type="button"
                  aria-label="Close chat"
                  title="Close"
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

            <div class="ilf-input-area">

              <div class="ilf-input-shell">

                <input
                  id="ilf-input-${botId}"
                  class="ilf-input-field"
                  type="text"
                  placeholder="Ask me anything..."
                  autocomplete="off"
                  aria-label="Message"
                />

                <button
                  id="ilf-send-${botId}"
                  class="ilf-send-btn"
                  type="button"
                  aria-label="Send message"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  >
                    <path d="M22 2L11 13"></path>
                    <path d="M22 2l-7 20-4-9-9-4Z"></path>
                  </svg>
                </button>

              </div>

            </div>

          </div>

          <button
            id="ilf-trigger-${botId}"
            class="ilf-trigger-btn"
            type="button"
            title="Open chat"
            aria-label="Open chat"
          >

            <svg
              id="ilf-icon-chat-${botId}"
              viewBox="0 0 24 24"
              fill="none"
              stroke="white"
              stroke-width="1.9"
            >
              <path
                d="M20 11.5a8 8 0 0 1-8 8
                8.6 8.6 0 0 1-3.3-.65
                L4 20l1.15-3.65
                A8 8 0 1 1 20 11.5Z"
              />

              <path
                d="M8 12h.01M12 12h.01M16 12h.01"
                stroke-linecap="round"
              />
            </svg>

            <span
              id="ilf-icon-close-${botId}"
              class="ilf-close-icon"
              style="display:none;"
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

        function setOpen(open) {
          chatBox.classList.toggle(
            'open',
            open
          );

          chatIcon.style.display =
            open
              ? 'none'
              : 'block';

          closeIcon.style.display =
            open
              ? 'block'
              : 'none';

          state.isOpen = open;

          saveState();

          if (open) {
            setTimeout(() => {
              inputField.focus();
            }, 250);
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
          () => {
            setOpen(false);
          }
        );

        /* ============================================================
           MENU
        ============================================================ */

        menuToggleBtn.addEventListener(
          'click',
          function (e) {
            e.stopPropagation();

            menuDropdown.classList.toggle(
              'open'
            );
          }
        );

        menuDropdown.addEventListener(
          'click',
          function (e) {
            e.stopPropagation();
          }
        );

        document.addEventListener(
          'click',
          function (e) {
            if (
              !menuDropdown.contains(
                e.target
              ) &&
              e.target !==
                menuToggleBtn
            ) {
              menuDropdown.classList.remove(
                'open'
              );
            }
          }
        );

        /* ============================================================
           EXPAND
        ============================================================ */

        function setExpanded(expanded) {
          container.classList.toggle(
            'ilf-expanded',
            expanded
          );

          menuExpandBtn.textContent =
            expanded
              ? 'Collapse window'
              : 'Expand window';
        }

        menuExpandBtn.addEventListener(
          'click',
          function () {
            menuDropdown.classList.remove(
              'open'
            );

            setExpanded(
              !container.classList.contains(
                'ilf-expanded'
              )
            );
          }
        );

        expandBackdrop.addEventListener(
          'click',
          function () {
            setExpanded(false);
          }
        );

        /* ============================================================
           RENDER BOT MESSAGE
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

          wrap.className =
            'ilf-message-wrap';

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

                btn.type = 'button';

                btn.className =
                  'ilf-option-btn';

                btn.textContent =
                  opt;

                btn.addEventListener(
                  'click',
                  function () {
                    optWrap.style.display =
                      'none';

                    if (
                      isContactTrigger(opt)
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

          scrollToBottom();
        }

        function renderUserMessage(
          text
        ) {
          const wrap =
            document.createElement(
              'div'
            );

          wrap.className =
            'ilf-message-wrap';

          const el =
            document.createElement(
              'div'
            );

          el.className =
            'ilf-msg-user';

          el.textContent = text;

          wrap.appendChild(el);

          messagesContainer.appendChild(
            wrap
          );

          scrollToBottom();
        }

        function scrollToBottom() {
          requestAnimationFrame(
            () => {
              messagesContainer.scrollTop =
                messagesContainer.scrollHeight;
            }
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
              label: 'Something else',
              answer: 'custom',
            },
          ];

          const optBox =
            document.createElement(
              'div'
            );

          optBox.id =
            `ilf-options-container-${botId}`;

          optBox.className =
            'ilf-reply-options';

          allOptions.forEach(
            (opt) => {
              const btn =
                document.createElement(
                  'button'
                );

              btn.type = 'button';

              btn.className =
                'ilf-option-btn';

              btn.textContent =
                opt.label;

              btn.addEventListener(
                'click',
                function () {
                  optBox.style.display =
                    'none';

                  renderUserMessage(
                    opt.label
                  );

                  state.messages.push({
                    role: 'user',
                    text: opt.label,
                  });

                  saveState();

                  if (
                    isContactTrigger(
                      opt.label
                    ) ||
                    isContactTrigger(
                      opt.answer
                    )
                  ) {
                    showLeadForm();
                  } else if (
                    opt.answer ===
                    'custom'
                  ) {
                    inputField.focus();

                    setTimeout(
                      () => {
                        const text =
                          'How can I help you today? Please type your request below.';

                        renderBotMessage(
                          text,
                          [],
                          false
                        );

                        state.messages.push({
                          role: 'bot',
                          text,
                        });

                        saveState();
                      },
                      250
                    );
                  } else {
                    setTimeout(
                      () => {
                        renderBotMessage(
                          opt.answer,
                          [],
                          false
                        );

                        state.messages.push({
                          role: 'bot',
                          text: opt.answer,
                        });

                        saveState();
                      },
                      250
                    );
                  }
                }
              );

              optBox.appendChild(
                btn
              );
            }
          );

          messagesContainer.appendChild(
            optBox
          );
        }

        /* ============================================================
           HISTORY
        ============================================================ */

        function renderConversationHistory() {
          messagesContainer.innerHTML =
            '';

          state.messages.forEach(
            (msg, index) => {
              const isLast =
                index ===
                state.messages.length -
                  1;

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

          if (
            !restored &&
            hasOptions
          ) {
            renderQuickOptions();
          }

          if (state.ended) {
            renderEndedBlock();
          }

          scrollToBottom();
        }

        /* ============================================================
           PRE CHAT
        ============================================================ */

        function formatPhoneAsTyped(
          value
        ) {
          const cleaned =
            value.replace(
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
            return (
              `(${digits.slice(
                0,
                3
              )}) ${digits.slice(3)}`
            );
          }

          return (
            `(${digits.slice(
              0,
              3
            )}) ${digits.slice(
              3,
              6
            )}-${digits.slice(6, 10)}`
          );
        }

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
            function (e) {
              e.target.value =
                formatPhoneAsTyped(
                  e.target.value
                );
            }
          );

          submitBtn.addEventListener(
            'click',
            async function () {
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

              state.visitorIdentity =
                {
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
              } catch (e) {}

              wrap.remove();

              renderConversationHistory();
            }
          );
        }

        if (
          preChatFormEnabled &&
          !state.visitorIdentity
        ) {
          renderPreChatForm();
        } else {
          renderConversationHistory();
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

          const wrapper =
            document.createElement(
              'div'
            );

          wrapper.className =
            'ilf-lead-form';

          wrapper.id =
            `ilf-lead-form-${botId}`;

          wrapper.innerHTML = `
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
              placeholder="Phone (optional)"
            />

            <textarea
              class="ilf-lead-textarea"
              id="ilf-lead-message-${botId}"
              placeholder="Anything else? (optional)"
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
            wrapper
          );

          scrollToBottom();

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
            function (e) {
              e.target.value =
                formatPhoneAsTyped(
                  e.target.value
                );
            }
          );

          cancelBtn.addEventListener(
            'click',
            function () {
              wrapper.remove();

              state.leadPromptResolved =
                true;

              saveState();
            }
          );

          submitBtn.addEventListener(
            'click',
            async function () {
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

                      body: JSON.stringify({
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

                if (!res.ok) {
                  throw new Error(
                    'Lead submission failed'
                  );
                }

                state.leadPromptResolved =
                  true;

                state.visitorIdentity =
                  {
                    name,
                    email,
                    phone,
                  };

                saveState();

                wrapper.innerHTML = `
                  <p>
                    Thanks,
                    <strong>
                      ${escapeHtml(name)}
                    </strong>
                    — we'll be in touch soon.
                  </p>
                `;
              } catch (e) {
                alert(
                  'Could not submit your request. Please try again.'
                );

                submitBtn.disabled =
                  false;

                submitBtn.textContent =
                  'Send request';
              }

              scrollToBottom();
            }
          );
        }

        /* ============================================================
           CONTACT / TEST
        ============================================================ */

        const CONTACT_RE =
          /contact\s*(us|support)|talk\s*to\s*(a\s*|our\s*)?(support|human|team|agent|someone)|speak\s*(to|with)\s*(a\s*|our\s*)?(support|human|team|agent|someone)|open\s*a\s*ticket|get\s*in\s*touch|customer\s*support/i;

        const TESTING_RE =
          /^(test|testing)([\s.!]+(test|testing))*[\s.!]*$/i;

        function isContactTrigger(
          text
        ) {
          return (
            !!text &&
            CONTACT_RE.test(text)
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
            renderUserMessage(text);

            state.messages.push({
              role: 'user',
              text,
            });

            saveState();

            inputField.value = '';

            showLeadForm();

            return;
          }

          const isFirst =
            state.messages.filter(
              (m) =>
                m.role === 'user'
            ).length === 0;

          if (
            isFirst &&
            !state.testingPromptAnswered &&
            TESTING_RE.test(text)
          ) {
            state.testingPromptAnswered =
              true;

            saveState();

            renderUserMessage(
              text
            );

            state.messages.push({
              role: 'user',
              text,
            });

            inputField.value = '';

            const wrap =
              document.createElement(
                'div'
              );

            wrap.className =
              'ilf-message-wrap';

            const bubble =
              document.createElement(
                'div'
              );

            bubble.className =
              'ilf-msg-bot';

            bubble.innerHTML =
              formatMessage(
                "Looks like you might just be testing things out — want me to save this conversation afterward?"
              );

            wrap.appendChild(
              bubble
            );

            const options =
              document.createElement(
                'div'
              );

            options.className =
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

                btn.type = 'button';

                btn.textContent =
                  label;

                btn.addEventListener(
                  'click',
                  function () {
                    options.style.display =
                      'none';

                    state.persistChat =
                      label.startsWith(
                        'Yes'
                      );

                    state.visitorMessageCount +=
                      1;

                    renderUserMessage(
                      label
                    );

                    saveState();

                    sendMessageToApi(
                      text
                    );
                  }
                );

                options.appendChild(
                  btn
                );
              }
            );

            wrap.appendChild(
              options
            );

            messagesContainer.appendChild(
              wrap
            );

            scrollToBottom();

            return;
          }

          renderUserMessage(text);

          state.messages.push({
            role: 'user',
            text,
          });

          state.visitorMessageCount +=
            1;

          saveState();

          inputField.value = '';

          const optionBox =
            document.getElementById(
              `ilf-options-container-${botId}`
            );

          if (optionBox) {
            optionBox.style.display =
              'none';
          }

          await sendMessageToApi(
            text
          );
        }

        /* ============================================================
           API CHAT
        ============================================================ */

        async function sendMessageToApi(
          text
        ) {
          const typing =
            document.createElement(
              'div'
            );

          typing.className =
            'ilf-message-wrap';

          typing.innerHTML = `
            <div class="ilf-typing">
              <span></span>
              <span></span>
              <span></span>
            </div>
          `;

          messagesContainer.appendChild(
            typing
          );

          scrollToBottom();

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

          let replyOptions = [];

          let replyCards = [];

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
          } catch (e) {
            replyText =
              'Network error. Could not reach the AI engine.';
          }

          typing.remove();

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

          if (
            leadCaptureEnabled &&
            leadCaptureTriggerCount >
              0 &&
            state.visitorMessageCount >=
              leadCaptureTriggerCount
          ) {
            showLeadForm();
          }
        }

        /* ============================================================
           TRANSCRIPT
        ============================================================ */

        function buildTranscriptText() {
          const label =
            botName;

          const lines =
            state.messages.map(
              (m) => {
                const speaker =
                  m.role ===
                  'user'
                    ? 'You'
                    : label;

                return `${speaker}: ${m.text}`;
              }
            );

          return (
            `Chat Transcript — ${label}\n` +
            `${new Date().toLocaleString()}\n` +
            `${'='.repeat(40)}\n\n` +
            lines.join('\n\n')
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
              () =>
                URL.revokeObjectURL(
                  url
                ),
              1000
            );
          } catch (e) {
            console.error(
              'Transcript download failed',
              e
            );
          }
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
              class="ilf-restart-btn"
              type="button"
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

          scrollToBottom();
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

          state.ended = true;

          saveState();

          inputField.disabled =
            true;

          sendBtn.disabled =
            true;

          renderEndedBlock();
        }

        /* ============================================================
           RESTART
        ============================================================ */

        function resetConversationState() {
          try {
            localStorage.removeItem(
              STORAGE_KEY
            );
          } catch (e) {}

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

          inputField.disabled =
            false;

          sendBtn.disabled =
            false;

          saveState();

          inputField.focus();
        }

        function restartChat() {
          resetConversationState();
        }

        /* ============================================================
           MENU EVENTS
        ============================================================ */

        menuEndBtn.addEventListener(
          'click',
          function () {
            menuDropdown.classList.remove(
              'open'
            );

            endChat();
          }
        );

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

            showLeadForm();
          }
        );

        /* ============================================================
           VIDEO CARDS
        ============================================================ */

        function siteLogoUrl(url) {
          try {
            const host =
              new URL(url)
                .hostname;

            return (
              `https://www.google.com/s2/favicons` +
              `?sz=128&domain=${host}`
            );
          } catch (e) {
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

          const close =
            document.createElement(
              'button'
            );

          close.className =
            'ilf-video-modal-close';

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
            function (e) {
              if (
                e.target ===
                backdrop
              ) {
                closeModal();
              }
            }
          );
        }

        function buildCardEl(card) {
          const isVideo =
            card.type ===
            'video';

          const el =
            document.createElement(
              isVideo
                ? 'div'
                : 'a'
            );

          el.className =
            `ilf-card${
              isVideo
                ? ' ilf-card-video'
                : ''
            }`;

          if (
            card.type ===
            'page'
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

          const fallback =
            siteLogoUrl(
              card.url
            );

          const image =
            card.image ||
            fallback;

          if (image) {
            const img =
              document.createElement(
                'img'
              );

            img.src =
              image;

            img.alt =
              card.title ||
              '';

            img.loading =
              'lazy';

            if (!card.image) {
              imgWrap.classList.add(
                'ilf-card-logo-fallback'
              );
            }

            img.onerror =
              function () {
                img.remove();
              };

            imgWrap.appendChild(
              img
            );
          }

          if (isVideo) {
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
              function () {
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
            'View result';

          el.appendChild(
            imgWrap
          );

          el.appendChild(
            title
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
                buildCardEl(
                  card
                )
              );
            }
          );

          messagesContainer.appendChild(
            wrap
          );

          scrollToBottom();
        }

        /* ============================================================
           INPUT EVENTS
        ============================================================ */

        sendBtn.addEventListener(
          'click',
          function () {
            sendMessage();
          }
        );

        inputField.addEventListener(
          'keydown',
          function (e) {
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
           STORAGE SYNC
        ============================================================ */

        window.addEventListener(
          'storage',
          function (e) {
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
                'boolean'
              ) {
                if (
                  updated.isOpen !==
                  chatBox.classList.contains(
                    'open'
                  )
                ) {
                  setOpen(
                    updated.isOpen
                  );
                }
              }
            } catch (e) {}
          }
        );

        /* ============================================================
           RESTORE OPEN STATE
        ============================================================ */

        if (state.isOpen) {
          setTimeout(
            () => setOpen(true),
            100
          );
        }

        console.log(
          `[ILF Widget] ${botName} initialized successfully.`
        );
      })
      .catch((error) => {
        console.error(
          '[ILF Widget] Initialization failed:',
          error
        );
      });
  }

  /* ================================================================
     INITIALIZE SAFELY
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