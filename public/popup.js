
const fillBtn = document.getElementById("fillBtn");
const settingsBtn = document.getElementById("settingsBtn");
const status = document.getElementById("status");

settingsBtn.addEventListener("click", () => {
  chrome.runtime.openOptionsPage();
});

fillBtn.addEventListener("click", async () => {
  status.textContent = "Looking for forms...";

  try {
    const result = await chrome.storage.local.get("userProfile");
    const profile = result.userProfile;

    if (!profile) {
      status.textContent = "Please save your profile first.";
      return;
    }

    const [tab] = await chrome.tabs.query({
      active: true,
      currentWindow: true
    });

    if (!tab?.id || !tab.url?.startsWith("http")) {
      status.textContent = "Open a normal website first.";
      return;
    }

    await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      files: ["content.js"]
    });

    const response = await chrome.tabs.sendMessage(tab.id, {
      type: "BRISKYFORMS_AUTOFILL",
      profile
    });

    status.textContent = response.filled > 0
      ? `Successfully filled ${response.filled} fields!`
      : "No matching fields found.";

  } catch (error) {
    console.error(error);
    status.textContent = "Unable to fill this page. Try another website.";
  }
});
