(function () {
  "use strict";

  var CHAT_API_URL = "https://thepainters-chat-api.vercel.app/api/chat";

  var ERROR_TEXT = {
    es: "No hemos podido conectar con el asistente. Llámanos al 623 043 921 o escribe a ccfv135@gmail.com.",
    en: "We couldn't connect to the assistant. Call us on +34 623 043 921 or email ccfv135@gmail.com.",
    fr: "Impossible de se connecter à l'assistant. Appelez-nous au +34 623 043 921 ou écrivez à ccfv135@gmail.com.",
    de: "Verbindung zum Assistenten fehlgeschlagen. Ruf uns an unter +34 623 043 921 oder schreibe an ccfv135@gmail.com.",
    sv: "Vi kunde inte ansluta till assistenten. Ring oss på +34 623 043 921 eller mejla ccfv135@gmail.com.",
  };

  var $ = function (sel, scope) { return (scope || document).querySelector(sel); };

  function safe(fn, name) {
    try { fn(); } catch (e) { console.warn("[" + name + "] failed:", e); }
  }

  function initChatWidget() {
    var widget = $("[data-chat-widget]");
    var toggle = $("[data-chat-toggle]");
    var closeBtn = $("[data-chat-close]");
    var form = $("[data-chat-form]");
    var input = $("[data-chat-input]");
    var messagesEl = $("[data-chat-messages]");
    if (!widget || !toggle || !form || !input || !messagesEl) return;

    var history = [];
    var sending = false;

    function setOpen(open) {
      widget.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      if (open) setTimeout(function () { input.focus(); }, 250);
    }

    toggle.addEventListener("click", function () {
      setOpen(!widget.classList.contains("is-open"));
    });
    if (closeBtn) closeBtn.addEventListener("click", function () { setOpen(false); });

    function addBubble(role, text) {
      var div = document.createElement("div");
      div.className = "chat-msg chat-msg-" + role;
      div.textContent = text;
      messagesEl.appendChild(div);
      messagesEl.scrollTop = messagesEl.scrollHeight;
      return div;
    }

    function scrollToBottom() {
      messagesEl.scrollTop = messagesEl.scrollHeight;
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (sending) return;
      var text = input.value.trim();
      if (!text) return;

      input.value = "";
      addBubble("user", text);
      history.push({ role: "user", content: text });

      var assistantBubble = addBubble("assistant", "");
      assistantBubble.classList.add("is-typing");
      sending = true;

      var pageLang = (document.documentElement.lang || "es").slice(0, 2).toLowerCase();

      fetch(CHAT_API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history, lang: pageLang })
      })
        .then(function (res) {
          if (!res.ok || !res.body) throw new Error("bad response " + res.status);
          var reader = res.body.getReader();
          var decoder = new TextDecoder();
          var full = "";

          function pump() {
            return reader.read().then(function (result) {
              if (result.done) {
                assistantBubble.classList.remove("is-typing");
                history.push({ role: "assistant", content: full });
                sending = false;
                return;
              }
              var chunk = decoder.decode(result.value, { stream: true });
              full += chunk;
              assistantBubble.classList.remove("is-typing");
              assistantBubble.textContent = full;
              scrollToBottom();
              return pump();
            });
          }
          return pump();
        })
        .catch(function () {
          assistantBubble.classList.remove("is-typing");
          assistantBubble.className = "chat-msg chat-msg-error";
          assistantBubble.textContent = ERROR_TEXT[pageLang] || ERROR_TEXT.es;
          sending = false;
        });
    });
  }

  function boot() {
    safe(initChatWidget, "initChatWidget");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
