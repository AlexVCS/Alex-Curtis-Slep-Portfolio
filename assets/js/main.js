/*
	Miniport by HTML5 UP
	html5up.net | @ajlkn
	Free for personal and commercial use under the CCA 3.0 license (html5up.net/license)
*/

const successMessage = document.getElementById("success-msg");
const failMessage = document.getElementById("copy-fail-msg");
let hideMessageTimer;

function getContactEmail() {
  return ["dev", "alexcurtisslep.com"].join("@");
}

function showMessage(el, ms) {
  clearTimeout(hideMessageTimer);
  successMessage.style.display = "none";
  failMessage.style.display = "none";
  el.style.display = "block";
  if (ms) {
    hideMessageTimer = setTimeout(() => {
      el.style.display = "none";
    }, ms);
  }
}

async function copyEmail() {
  const email = getContactEmail();

  try {
    await navigator.clipboard.writeText(email);
  } catch (err) {
    console.warn("Could not copy email to clipboard", err);
    failMessage.querySelector(".email-text").textContent = email;
    showMessage(failMessage);
    return false;
  }

  showMessage(successMessage, 2500);
  return true;
}

(function ($) {
  var $window = $(window),
    $body = $("body"),
    $nav = $("#nav");

  // Breakpoints.
  breakpoints({
    xlarge: ["1281px", "1680px"],
    large: ["981px", "1280px"],
    medium: ["737px", "980px"],
    small: [null, "736px"],
  });

  // Play initial animations on page load.
  $window.on("load", function () {
    window.setTimeout(function () {
      $body.removeClass("is-preload");
    }, 100);
  });

  // Scrolly.
  $("#nav a, .scrolly").scrolly({
    speed: 1000,
    offset: function () {
      return $nav.height();
    },
  });
})(jQuery);
