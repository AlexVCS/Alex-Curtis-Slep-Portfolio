const successMessage = document.getElementById("success-msg");
const failMessage = document.getElementById("copy-fail-msg");
let hideMessageTimer;

// Shared by the contact button and the WebMCP tools.
function getContactEmail() {
  return ["dev", "alexcurtisslep.com"].join("@");
}

function showCopyResult(copied) {
  clearTimeout(hideMessageTimer);
  // Hide both first so screen readers announce a repeated result again.
  successMessage.hidden = true;
  failMessage.hidden = true;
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

document.querySelector(".copy-email").addEventListener("click", copyEmail);
