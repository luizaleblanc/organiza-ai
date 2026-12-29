/*
 * Ponte do navegador: só o que o kof.ui ainda não faz (até o 0.8.1).
 *
 * - Voz: SpeechRecognition (pt-BR) preenche o input do chat; SpeechSynthesis lê a resposta.
 * - Anexo: seletor de arquivo, leitura em base64 e envio para /api/invoices/parse.
 * - Acrescenta documentId / source à próxima mensagem do chat.
 *
 * Todo o resto do chat (ondas, cards, confirmação, atualização das telas) é KOF.
 * O token fica apenas em memória e nunca é persistido em storage.
 */
(() => {
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  const spokenReplies = new Set();

  let recognition = null;
  let listening = false;
  let speakNextReply = false;
  let authorization = "";
  let uploadingInvoice = false;
  let lastUploadKey = "";
  let lastUploadTime = 0;

  // documentId e source anexados (uma vez) na próxima mensagem do chat.
  let chatDocumentIdOnce = "";
  let chatSourceOnce = null;
  let accountGeneration = 0;

  function resetBridgeAccount() {
    accountGeneration++;
    authorization = "";
    uploadingInvoice = false;
    lastUploadKey = "";
    lastUploadTime = 0;
    chatDocumentIdOnce = "";
    chatSourceOnce = null;
    speakNextReply = false;
    spokenReplies.clear();
    if (recognition) recognition.abort();
    recognition = null;
    listening = false;
    if (window.speechSynthesis) window.speechSynthesis.cancel();
    showWaiting("");
  }

  const nativeFetch = window.fetch.bind(window);
  window.fetch = (input, init) => {
    const options = init || {};
    if (options.headers) {
      try {
        const header = new Headers(options.headers).get("Authorization");
        if (header && header !== authorization) {
          resetBridgeAccount();
          authorization = header;
        }
      } catch (_) {}
    }

    const url = typeof input === "string" ? input : String((input && input.url) || input);
    const method = String(options.method || "GET").toUpperCase();

    if (method === "POST" && (url.endsWith("/api/auth/login") || url.endsWith("/api/auth/register"))) {
      resetBridgeAccount();
    }

    if (method === "POST" && url.endsWith("/api/chat/message") && typeof options.body === "string" &&
        (chatDocumentIdOnce || chatSourceOnce)) {
      try {
        const body = JSON.parse(options.body);
        if (chatDocumentIdOnce) body.documentId = chatDocumentIdOnce;
        if (chatSourceOnce) body.source = chatSourceOnce;
        chatDocumentIdOnce = "";
        chatSourceOnce = null;
        return nativeFetch(input, Object.assign({}, options, { body: JSON.stringify(body) }));
      } catch (_) {}
    }

    return nativeFetch(input, init);
  };

  // Submete o formulário do chat (KOF) com o texto informado.
  function submitChat(text) {
    const input = document.getElementById("chat-input");
    const form = document.getElementById("chat-form");
    if (!input || !form || input.disabled) return false;
    input.value = text;
    input.dispatchEvent(new Event("input", { bubbles: true }));
    if (typeof form.requestSubmit === "function") form.requestSubmit();
    else form.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
    return true;
  }

  // Bolha de espera enquanto o arquivo é lido ou a voz é captada.
  function showWaiting(text) {
    const current = document.getElementById("chat-ocr-thinking");
    if (current) current.remove();
    const list = document.getElementById("chat-messages");
    if (!text || !list) return;

    const form = document.getElementById("chat-form");
    const rgb = form && window.getComputedStyle(form).backgroundColor.match(/\d+/g);
    const light = Boolean(rgb) && (Number(rgb[0]) + Number(rgb[1]) + Number(rgb[2])) / 3 > 128;

    const bubble = document.createElement("div");
    bubble.id = "chat-ocr-thinking";
    bubble.className = light ? "organiza-thinking-bubble organiza-light" : "organiza-thinking-bubble";
    bubble.setAttribute("role", "status");
    bubble.setAttribute("aria-live", "polite");
    const waves = document.createElement("img");
    waves.src = `/assets/brand/organiza-ondas-carregando-${light ? "light" : "dark"}.svg`;
    waves.alt = "";
    waves.width = 46;
    waves.height = 20;
    const label = document.createElement("span");
    label.className = "organiza-thinking-text";
    label.textContent = text;
    bubble.append(waves, label);
    // A lista usa column-reverse: o primeiro filho aparece por último.
    list.insertBefore(bubble, list.firstChild);
  }

  // ---------------------------------------------------------------- Voz

  function setMicState(state) {
    const control = document.getElementById("chat-mic");
    if (!control) return;
    control.dataset.voiceState = state;
    control.setAttribute("aria-label", state === "listening" ? "Parar gravação de voz" : "Falar com Organiza AI");
    control.style.boxShadow = state === "listening" ? "0 0 0 4px rgba(0, 212, 255, .18)" : "none";
  }

  function unavailable(message) {
    const input = document.getElementById("chat-input");
    if (input) input.placeholder = message;
    setMicState("idle");
  }

  function sendTranscript(text) {
    const clean = (text || "").trim();
    if (!clean) return;
    speakNextReply = true;
    chatSourceOnce = "VOICE";
    submitChat(clean);
  }

  // "gastei X e Y" vira uma mensagem por gasto.
  function handleVoiceTranscript(text) {
    if (!text || !text.trim()) return;
    const parts = text
      .split(/\s+(?:e\s+também|e\s+mais|e\s+|também\s+|além\s+disso\s+|\n|;)\s*/i)
      .filter((part) => part.trim().length > 0);
    if (parts.length <= 1) {
      sendTranscript(text);
      return;
    }
    const lower = text.toLowerCase();
    const verb = ["gastei", "paguei", "comprei"].find((v) => lower.startsWith(v));
    let i = 0;
    function dispatchNext() {
      let part = parts[i].trim();
      if (verb && !/^(gastei|paguei|comprei)/i.test(part)) part = `${verb} ${part}`;
      sendTranscript(part);
      i += 1;
      if (i < parts.length) setTimeout(dispatchNext, 1200);
    }
    dispatchNext();
  }

  function startRecognition() {
    const control = document.getElementById("chat-mic");
    if (!control || control.disabled || control.getAttribute("disabled") !== null) return;
    if (!Recognition) {
      unavailable("Seu navegador não oferece reconhecimento de voz.");
      return;
    }
    if (listening) {
      try {
        recognition.stop();
      } catch (_) {}
      listening = false;
      setMicState("idle");
      showWaiting("");
      return;
    }
    recognition = new Recognition();
    recognition.lang = "pt-BR";
    recognition.interimResults = false;
    recognition.continuous = false;
    recognition.onstart = () => {
      listening = true;
      setMicState("listening");
      showWaiting("Entendendo o que você disse...");
    };
    recognition.onresult = (event) => {
      const result = event.results && event.results[0] && event.results[0][0];
      showWaiting("");
      handleVoiceTranscript(result ? result.transcript : "");
    };
    recognition.onerror = (event) => {
      showWaiting("");
      if (event.error === "not-allowed" || event.error === "service-not-allowed") {
        unavailable("Permita o microfone para falar com o Organiza AI.");
      } else if (event.error !== "aborted") {
        unavailable("Não consegui entender. Tente falar novamente.");
      }
    };
    recognition.onend = () => {
      listening = false;
      setMicState("idle");
      showWaiting("");
    };
    recognition.start();
  }

  function speak(text) {
    if (!("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "pt-BR";
    utterance.rate = 1;
    window.speechSynthesis.speak(utterance);
  }

  // Lê em voz alta a resposta de uma pergunta feita por voz.
  function readNewAssistantReplies() {
    if (document.getElementById("login-form") || document.getElementById("btn-login")) {
      if (authorization || uploadingInvoice || lastUploadKey || chatSourceOnce || speakNextReply || spokenReplies.size) resetBridgeAccount();
      const loginButton = document.getElementById("btn-login");
      if (loginButton && sessionStorage.getItem("organiza-upload-401") === "1") {
        sessionStorage.removeItem("organiza-upload-401");
        loginButton.click();
      }
      return;
    }
    document.querySelectorAll('[id^="chat-assistant-msg-"]').forEach((reply) => {
      const text = reply.textContent.trim();
      if (!text || spokenReplies.has(text)) return;
      spokenReplies.add(text);
      if (speakNextReply) {
        speakNextReply = false;
        speak(text);
      }
    });
  }

  // ---------------------------------------------------------------- Anexo

  function setAttachmentStatus(message, kind) {
    const form = document.getElementById("chat-form");
    if (!form || !form.parentElement) return;
    let status = document.getElementById("chat-attachment-status");
    if (!status) {
      status = document.createElement("div");
      status.id = "chat-attachment-status";
      form.parentElement.appendChild(status);
    }
    status.className = kind || "";
    status.setAttribute("role", kind === "error" ? "alert" : "status");
    status.setAttribute("aria-live", kind === "error" ? "assertive" : "polite");
    status.textContent = message;
  }

  function fileAsBase64(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error("Não foi possível ler o arquivo."));
      reader.onload = () => {
        const encoded = String(reader.result || "");
        resolve(encoded.substring(encoded.indexOf(",") + 1));
      };
      reader.readAsDataURL(file);
    });
  }

  const NOT_AN_INVOICE = "Esse arquivo não consta como uma fatura. Faça o upload de uma fatura para que eu organize a sua grana sem estresse.";
  const HTTP_ERRORS = {
    402: "Você atingiu o limite de mensagens deste mês.",
    408: "A leitura do arquivo demorou demais. Tente uma imagem menor ou mais nítida.",
    413: "O arquivo deve ter no máximo 3 MB para conseguir ser enviado. Escolha uma versão menor.",
    422: NOT_AN_INVOICE,
    503: "O serviço está indisponível no momento. Tente novamente em instantes."
  };

  async function uploadInvoice(file) {
    if (!file || uploadingInvoice) return;
    const uploadKey = `${file.name}:${file.size}`;
    const now = Date.now();
    if (uploadKey === lastUploadKey && now - lastUploadTime < 3000) return;

    if (!/\.(pdf|png|jpe?g|docx)$/i.test(file.name) && file.type !== "application/pdf" &&
        !file.type.startsWith("image/") && !file.type.includes("wordprocessingml")) {
      setAttachmentStatus("Esse formato de arquivo ainda não é aceito por aqui. Envie sua fatura ou extrato em PDF, PNG, JPEG ou DOCX, ou me conte seus gastos por texto ou por voz.", "error");
      return;
    }
    if (file.size > 3 * 1024 * 1024) {
      setAttachmentStatus(HTTP_ERRORS[413], "error");
      return;
    }

    uploadingInvoice = true;
    const uploadAccount = authorization;
    const uploadGeneration = accountGeneration;
    lastUploadKey = uploadKey;
    lastUploadTime = now;
    chatDocumentIdOnce = "";

    const draftInput = document.getElementById("chat-input");
    const draft = draftInput ? draftInput.value : "";
    const restoreDraft = () => {
      const field = document.getElementById("chat-input");
      if (!field) return;
      field.value = draft;
      field.dispatchEvent(new Event("input", { bubbles: true }));
    };

    setAttachmentStatus("Lendo sua fatura...", "loading");
    showWaiting("Lendo sua fatura...");

    try {
      const fileBase64 = await fileAsBase64(file);
      if (uploadGeneration !== accountGeneration || uploadAccount !== authorization) return;
      const response = await nativeFetch("/api/invoices/parse", {
        method: "POST",
        headers: { "Authorization": authorization, "Content-Type": "application/json" },
        body: JSON.stringify({ fileBase64, filename: file.name })
      });
      const payload = await response.json().catch(() => ({}));
      if (uploadGeneration !== accountGeneration || uploadAccount !== authorization) return;
      showWaiting("");

      if (response.status === 401) {
        resetBridgeAccount();
        sessionStorage.setItem("organiza-upload-401", "1");
        window.location.reload();
        return;
      }

      if (response.status === 422 && payload.code === "OCR_UNAVAILABLE") {
        restoreDraft();
        setAttachmentStatus(String(payload.error || "Não foi possível ler o texto da imagem. Nada foi gravado."), "error");
        return;
      }

      if (HTTP_ERRORS[response.status]) {
        restoreDraft();
        setAttachmentStatus(HTTP_ERRORS[response.status], "error");
        return;
      }

      const summary = payload.summary || {};
      const canonical = payload.canonicalTransactions || [];
      const legacy = payload.transactions || [];
      const extracted = Number.isInteger(summary.extractedCount) ? summary.extractedCount : (canonical.length || legacy.length);
      const total = Number.isInteger(summary.totalStatementRows) ? summary.totalStatementRows : extracted;
      const count = extracted > 0 ? extracted : total;
      const status = String(payload.status || "");

      if (!response.ok || status === "FALHA_EXTRACAO" || status === "EXTRACAO_FALHOU" || count === 0) {
        setAttachmentStatus(NOT_AN_INVOICE, "error");
        submitChat(`Arquivo ${file.name} enviado: falha na extração (0 lançamentos identificados).`);
        return;
      }

      const countText = total > extracted && extracted > 0
        ? `${extracted} de ${total} registros extraídos`
        : (count === 1 ? "1 registro extraído" : `${count} registros extraídos`);

      setAttachmentStatus("", "");
      chatDocumentIdOnce = payload.documentId ? String(payload.documentId) : "";
      submitChat(`Fatura ${file.name} enviada: ${countText}. Analise o documento.`);
    } catch (error) {
      if (uploadGeneration !== accountGeneration || uploadAccount !== authorization) return;
      showWaiting("");
      restoreDraft();
      setAttachmentStatus((error && error.message) || "Não foi possível analisar a fatura.", "error");
    } finally {
      if (uploadGeneration === accountGeneration) uploadingInvoice = false;
    }
  }

  function chooseInvoice() {
    if (uploadingInvoice) return;
    const control = document.getElementById("chat-attach");
    if (!control || control.disabled || control.getAttribute("disabled") !== null) return;
    const picker = document.createElement("input");
    picker.type = "file";
    picker.accept = ".pdf,.jpeg,.jpg,.png,.docx,application/pdf,image/jpeg,image/png,application/vnd.openxmlformats-officedocument.wordprocessingml.document";
    picker.hidden = true;
    picker.addEventListener("change", async () => {
      const selected = picker.files && picker.files[0];
      picker.remove();
      await uploadInvoice(selected);
    }, { once: true });
    document.body.appendChild(picker);
    picker.click();
  }

  document.addEventListener("click", (event) => {
    if (!event.target.closest) return;
    const action = event.target.closest("#chat-mic") ? startRecognition
      : (event.target.closest("#chat-attach") ? chooseInvoice : null);
    if (!action) return;
    event.preventDefault();
    event.stopPropagation();
    action();
  }, true);

  new MutationObserver(readNewAssistantReplies)
    .observe(document.documentElement, { childList: true, subtree: true });
  readNewAssistantReplies();
})();
