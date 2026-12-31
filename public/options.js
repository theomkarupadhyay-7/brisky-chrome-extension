const profileForm = document.getElementById("profileForm");
const status = document.getElementById("status");

const FIELD_IDS = [
  "firstName",
  "middleName",
  "lastName",
  "email",
  "phone",
  "alternatePhone",
  "dob",
  "gender",
  "addressLine",
  "city",
  "state",
  "pinCode",
  "country",
  "college",
  "university",
  "degree",
  "branch",
  "rollNumber",
  "currentYear",
  "semester",
  "graduationYear",
  "cgpa"
];

// Load previously saved profile
chrome.storage.local.get("userProfile", (result) => {
  const profile = result.userProfile;
  if (!profile) return;

  FIELD_IDS.forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.value = profile[id] || "";
  });

  // Fallback for profiles saved with older schema
  if (!profile.firstName && profile.name) {
    const parts = profile.name.trim().split(/\s+/);
    document.getElementById("firstName").value = parts[0] || "";
    if (parts.length === 2) {
      document.getElementById("lastName").value = parts[1];
    } else if (parts.length > 2) {
      document.getElementById("middleName").value = parts.slice(1, -1).join(" ");
      document.getElementById("lastName").value = parts[parts.length - 1];
    }
  }

  if (!profile.addressLine && profile.address) {
    document.getElementById("addressLine").value = profile.address;
  }
});

// Save profile
profileForm.addEventListener("submit", (event) => {
  event.preventDefault();
  status.classList.remove("error");

  const profile = {};
  FIELD_IDS.forEach((id) => {
    profile[id] = document.getElementById(id).value.trim();
  });

  // Derived full name & full address for forms with single combined inputs
  profile.name = [profile.firstName, profile.middleName, profile.lastName]
    .filter(Boolean)
    .join(" ");
  profile.address = [
    profile.addressLine,
    profile.city,
    profile.state,
    profile.pinCode,
    profile.country
  ]
    .filter(Boolean)
    .join(", ");

  chrome.storage.local.set({ userProfile: profile }, () => {
    if (chrome.runtime.lastError) {
      status.classList.add("error");
      status.textContent = "Error saving profile!";
      return;
    }

    status.textContent = "Profile saved successfully!";
  });
});
