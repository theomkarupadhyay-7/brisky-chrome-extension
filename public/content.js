
function getFieldDescription(field) {
  const labels = Array.from(field.labels || [])
    .map(label => label.innerText)
    .join(" ");

  return [
    field.name,
    field.id,
    field.placeholder,
    field.getAttribute("aria-label"),
    field.getAttribute("autocomplete"),
    labels
  ].filter(Boolean).join(" ").toLowerCase();
}

function identifyField(field) {
  const description = getFieldDescription(field);
  const type = field.type?.toLowerCase();

  if (type === "email" || /email|e-mail/.test(description)) {
    return "email";
  }

  if (type === "tel" || /phone|mobile|contact number/.test(description)) {
    return "phone";
  }

  if (/college|university|institution/.test(description)) {
    return "college";
  }

  if (/degree|qualification|course/.test(description)) {
    return "degree";
  }

  if (/address|street|location/.test(description)) {
    return "address";
  }

  if (/full.?name|your.?name|first.?name|last.?name/.test(description)) {
    return "name";
  }

  return null;
}

function fillForm(profile) {
  const fields = document.querySelectorAll("input, textarea, select");

  let filled = 0;

  fields.forEach(field => {
    if (
      field.disabled ||
      field.readOnly ||
      !field.getClientRects().length ||
      ["hidden", "password", "submit", "button",
       "reset", "file", "checkbox", "radio"].includes(field.type)
    ) {
      return;
    }

    const key = identifyField(field);
    const value = key ? profile[key] : "";

    if (!value) return;

    if (field.tagName === "SELECT") {
      const option = Array.from(field.options).find(option =>
        option.value.toLowerCase() === value.toLowerCase() ||
        option.text.trim().toLowerCase() === value.toLowerCase()
      );

      if (!option) return;
      field.value = option.value;
    } else {
      const setter = Object.getOwnPropertyDescriptor(
        Object.getPrototypeOf(field), "value"
      )?.set;

      if (setter) {
        setter.call(field, value);
      } else {
        field.value = value;
      }
    }

    field.dispatchEvent(new Event("input", { bubbles: true }));
    field.dispatchEvent(new Event("change", { bubbles: true }));

    filled++;
  });

  return filled;
}

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === "BRISKYFORMS_AUTOFILL") {
    const count = fillForm(message.profile);
    sendResponse({ success: true, filled: count });
  }
});
