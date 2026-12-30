
document.getElementById("fillBtn").addEventListener("click", () => {
  console.log("Autofill button clicked!");
});

document.getElementById("settingsBtn").addEventListener("click", () => {
  chrome.runtime.openOptionsPage();
});
