const successMessage = document.getElementById("success-msg");
const failMessage = document.getElementById("copy-fail-msg");
const repeatMark = document.createTextNode("");
let hideMessageTimer;
let lastResult;

// Shared by the contact button and the WebMCP tools.
function getContactEmail() {
  return ["dev", "alexcurtisslep.com"].join("@");
}

function showCopyResult(copied) {
  clearTimeout(hideMessageTimer);
  successMessage.hidden = true;
  failMessage.hidden = true;
  // VoiceOver skips a message that matches the last one, so every other
  // repeat ends in a no-break space.
  repeatMark.data = copied === lastResult && !repeatMark.data ? "\u00A0" : "";
  lastResult = copied;
  (copied ? successMessage : failMessage).append(repeatMark);
  requestAnimationFrame(() => {
    successMessage.hidden = !copied;
    failMessage.hidden = copied;
    clearTimeout(hideMessageTimer);
    if (copied) {
      hideMessageTimer = setTimeout(() => {
        successMessage.hidden = true;
      }, 2500);
    }
  });
}

async function copyEmail() {
  const email = getContactEmail();
  try {
    await navigator.clipboard.writeText(email);
  } catch {
    failMessage.querySelector(".email-text").textContent = email;
    showCopyResult(false);
    return false;
  }

  showCopyResult(true);
  return true;
}

document.querySelector(".copy-email").addEventListener("click", async () => {
  await copyEmail();
  // On short screens the message can land below the fold.
  requestAnimationFrame(() => {
    successMessage.parentElement.scrollIntoView({ block: "nearest", behavior: "instant" });
  });
});
