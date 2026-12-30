
const profileForm = document.getElementById("profileForm");
const status = document.getElementById("status");

// Load previously saved profile
chrome.storage.local.get("userProfile", (result) => {
  const profile = result.userProfile;

  if (profile) {
    document.getElementById("name").value = profile.name || "";
    document.getElementById("email").value = profile.email || "";
    document.getElementById("phone").value = profile.phone || "";
    document.getElementById("college").value = profile.college || "";
    document.getElementById("degree").value = profile.degree || "";
    document.getElementById("address").value = profile.address || "";
  }
});

// Save profile
profileForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const profile = {
    name: document.getElementById("name").value,
    email: document.getElementById("email").value,
    phone: document.getElementById("phone").value,
    college: document.getElementById("college").value,
    degree: document.getElementById("degree").value,
    address: document.getElementById("address").value
  };

  chrome.storage.local.set({ userProfile: profile }, () => {
    if (chrome.runtime.lastError) {
      status.textContent = "Error saving profile!";
      return;
    }

    status.textContent = "Profile saved successfully!";
  });
});
