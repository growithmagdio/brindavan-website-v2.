export const CONTACT_SUBJECT_OPTIONS = [
  "General Enquiry",
  "Company Incorporation",
  "Tax Filing",
  "GST",
  "Payroll",
  "Other",
] as const;

export type ContactSubject = (typeof CONTACT_SUBJECT_OPTIONS)[number];

export const CONTACT_PAGE_DETAILS = {
  email: "ceo@brindavanaccounts.com",
  officePhone: "+65 6443 6635",
  whatsappPhone: "+65 8139 8215",
  whatsappHref: "https://wa.me/6581398215",
  addressLines: ["8 Ubi Road 2", "#08-10 Zervex", "Singapore 408538"],
  mapEmbedSrc:
    "https://www.google.com/maps?q=8%20Ubi%20Road%202%20%2308-10%20Zervex%20Singapore%20408538&output=embed",
} as const;

export type ContactFormValues = {
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
};

export type ContactFormErrors = Partial<Record<keyof ContactFormValues, string>>;

export type ValidContactPayload = {
  name: string;
  email: string;
  phone: string;
  subject: ContactSubject;
  message: string;
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function getEmptyContactFormValues(): ContactFormValues {
  return {
    name: "",
    email: "",
    phone: "",
    subject: "",
    message: "",
  };
}

export function validateContactPayload(input: ContactFormValues): {
  data?: ValidContactPayload;
  errors: ContactFormErrors;
} {
  const name = input.name.trim();
  const email = input.email.trim();
  const phone = input.phone.trim();
  const subject = input.subject.trim();
  const message = input.message.trim();

  const errors: ContactFormErrors = {};

  if (name.length < 2) {
    errors.name = "Please enter your full name.";
  }

  if (!EMAIL_PATTERN.test(email)) {
    errors.email = "Please enter a valid email address.";
  }

  if (subject.length === 0 || !CONTACT_SUBJECT_OPTIONS.includes(subject as ContactSubject)) {
    errors.subject = "Please choose a subject.";
  }

  if (message.length < 20) {
    errors.message = "Please enter at least 20 characters.";
  }

  if (Object.keys(errors).length > 0) {
    return { errors };
  }

  return {
    data: {
      name,
      email,
      phone,
      subject: subject as ContactSubject,
      message,
    },
    errors,
  };
}
