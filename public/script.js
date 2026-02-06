const typingForm = document.querySelector(".typing-form");
const chatList = document.querySelector(".chat-list");
const typingInput = document.querySelector(".typing-input");

// 🔹 suggestion cards
const suggestions = document.querySelectorAll(".suggestion");

// 🔹 buttons (CLASS selector — HTML ke according FIX)
const clearChatBtn = document.querySelector(".delete-chat-button");
const themeBtn = document.querySelector(".theme-toggle-button");

let isResponseGenerating = false;
const API_URL = "/api/chat";

// ===============================
// create message div
// ===============================
const createMessageElement = (html, className) => {
  const div = document.createElement("div");
  div.className = `message ${className}`;
  div.innerHTML = html;
  return div;
};

// ===============================
// format AI response (code ++ line breaks)
// ===============================
const formatResponse = (text) => {
  return text
    // code blocks
    .replace(/```([\s\S]*?)```/g, "<pre><code>$1</code></pre>")
    
    // markdown links → clickable links
    .replace(
      /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g,
      '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>'
    )

    // line breaks
    .replace(/\n/g, "<br>");
};

// ===============================
// typing effect (RESTORED)
// ===============================
const showTypingEffect = (text, element) => {
  element.classList.remove("thinking"); // 🔥 STOP thinking dots
  element.innerHTML = "";
  let i = 0;

  const cursor = `<span class="typing-cursor">▍</span>`;

  const interval = setInterval(() => {
    element.innerHTML =
      formatResponse(text.slice(0, i)) + cursor;

    i++;
    chatList.scrollTop = chatList.scrollHeight;
if (i > text.length) {
  clearInterval(interval);
  element.innerHTML = formatResponse(text);
  addCopyButtons(); // 🔥 COPY BUTTON ENABLE
  isResponseGenerating = false;
}

    
    
  }, 15);
};

// ===============================
// fetch AI reply
// ===============================
const generateResponse = async (incomingDiv, userMessage) => {
  const textEl = incomingDiv.querySelector(".text");

  try {
    const res = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: userMessage }),
    });

    const data = await res.json();
    showTypingEffect(data.reply, textEl);

  } catch (err) {
    textEl.textContent = "❌ Server se response nahi aaya";
    isResponseGenerating = false;
  }
};

// ===============================
// loading bubble
// ===============================
const showLoading = (userMessage) => {
  const html = `
    <div class="message-content">
      <img src="images/gemini.png" class="avatar">
      <p class="text thinking">Thinking</p>
    </div>`;

  const incomingDiv = createMessageElement(html, "incoming");
  chatList.appendChild(incomingDiv);
  chatList.scrollTop = chatList.scrollHeight;

  generateResponse(incomingDiv, userMessage);
};


// ===============================
// submit handler (UPDATED & SAFE)
// ===============================

// Enter = send | Shift+Enter = new line
typingInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && !e.shiftKey) {
    e.preventDefault();
    typingForm.dispatchEvent(new Event("submit"));
  }
});

typingForm.addEventListener("submit", (e) => {
  e.preventDefault();

  const userMessage = typingInput.value.trim();
  if (!userMessage || isResponseGenerating) return;

  isResponseGenerating = true;

  // ⏰ LOCAL TIME HANDLING (NO AI CALL)
  const isTimeQuery = /time|current time|what time/i.test(userMessage);

  if (isTimeQuery) {
    const now = new Date();
    const time = now.toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit"
    });

    const html = `
      <div class="message-content">
        <img src="images/gemini.png" class="avatar">
        <p class="text">🕒 Current time is ${time} (IST)</p>
      </div>`;

    chatList.appendChild(createMessageElement(html, "incoming"));
    typingInput.value = "";
    isResponseGenerating = false;
    chatList.scrollTop = chatList.scrollHeight;
    return; // 🔥 VERY IMPORTANT
  }

  // 👤 USER MESSAGE
  const html = `
    <div class="message-content">
      <img src="images/user.jpg" class="avatar">
      <p class="text">${userMessage}</p>
    </div>`;

  chatList.appendChild(createMessageElement(html, "outgoing"));
  typingInput.value = "";
  document.body.classList.add("hide-header");
  chatList.scrollTop = chatList.scrollHeight;

  setTimeout(() => showLoading(userMessage), 300);
});

// ===============================
// suggestion cards click
// ===============================
suggestions.forEach(card => {
  card.addEventListener("click", () => {
    if (isResponseGenerating) return;

    const text = card.querySelector(".text").innerText;
    isResponseGenerating = true;

    const html = `
      <div class="message-content">
        <img src="images/user.jpg" class="avatar">
        <p class="text">${text}</p>
      </div>`;

    chatList.appendChild(createMessageElement(html, "outgoing"));
    document.body.classList.add("hide-header");
    chatList.scrollTop = chatList.scrollHeight;

    setTimeout(() => showLoading(text), 300);
  });
});

// ===============================
// clear chat (FIXED)
// ===============================
clearChatBtn.addEventListener("click", (e) => {
  e.preventDefault(); // 🔥 VERY IMPORTANT
  chatList.innerHTML = "";
  document.body.classList.remove("hide-header");
});

// ===============================
// light / dark mode (FIXED)
// ===============================
themeBtn.addEventListener("click", (e) => {
  e.preventDefault(); // 🔥 VERY IMPORTANT
  document.body.classList.toggle("light_mode");

  localStorage.setItem(
    "theme",
    document.body.classList.contains("light_mode") ? "light" : "dark"
  );
});

// restore theme
if (localStorage.getItem("theme") === "light") {
  document.body.classList.add("light_mode");
}
// ===============================
// add copy buttons to code blocks
// ===============================
const addCopyButtons = () => {
  const codeBlocks = document.querySelectorAll(".chat-list pre");

  codeBlocks.forEach(pre => {
    // avoid duplicate buttons
    if (pre.querySelector(".copy-btn")) return;

    const button = document.createElement("button");
    button.className = "copy-btn";
    button.innerText = "Copy";

    button.addEventListener("click", async () => {
      const code = pre.querySelector("code")?.innerText || "";
      await navigator.clipboard.writeText(code);

      button.innerText = "Copied ✓";
      setTimeout(() => (button.innerText = "Copy"), 1500);
    });

    pre.appendChild(button);
  });
};
