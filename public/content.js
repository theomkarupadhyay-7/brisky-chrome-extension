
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

  if (/alt.*phone|alternate.*phone|secondary.*phone|other.*phone|alt.*mobile/.test(description)) {
    return "alternatePhone";
  }

  if (type === "tel" || /phone|mobile|contact number/.test(description)) {
    return "phone";
  }

  if (type === "date" || /dob|date.?of.?birth|birth.?date/.test(description)) {
    return "dob";
  }

  if (/\bgender\b|\bsex\b/.test(description)) {
    return "gender";
  }

  if (/first.?name|given.?name|\bfname\b/.test(description)) {
    return "firstName";
  }

  if (/middle.?name|\bmname\b/.test(description)) {
    return "middleName";
  }

  if (/last.?name|surname|family.?name|\blname\b/.test(description)) {
    return "lastName";
  }

  if (/full.?name|your.?name|\bname\b/.test(description)) {
    return "name";
  }

  if (/pin.?code|postal.?code|zip.?code|\bpincode\b|\bzip\b/.test(description)) {
    return "pinCode";
  }

  if (/\bcity\b|\btown\b/.test(description)) {
    return "city";
  }

  if (/\bstate\b|\bprovince\b/.test(description)) {
    return "state";
  }

  if (/\bcountry\b|\bnation\b/.test(description)) {
    return "country";
  }

  if (/address.?line|street.?address/.test(description)) {
    return "addressLine";
  }

  if (/address|street|location/.test(description)) {
    return "address";
  }

  if (/university/.test(description)) {
    return "university";
  }

  if (/college|institution/.test(description)) {
    return "college";
  }

  if (/degree|qualification|course/.test(description)) {
    return "degree";
  }

  if (/branch|department|specialization|major|stream/.test(description)) {
    return "branch";
  }

  if (/roll.?no|roll.?number|enrollment|registration.?no|\busn\b|\bprn\b/.test(description)) {
    return "rollNumber";
  }

  if (/grad.*year|passing.*year|year.*of.*passing/.test(description)) {
    return "graduationYear";
  }

  if (/current.*year|year.*of.*study|academic.*year/.test(description)) {
    return "currentYear";
  }

  if (/semester|\bsem\b/.test(description)) {
    return "semester";
  }

  if (/\bcgpa\b|\bgpa\b|grade.?point/.test(description)) {
    return "cgpa";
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
