import { email, required, validate, type Validator } from '../utils/validation.js';

type FieldControl = HTMLInputElement | HTMLTextAreaElement;

const RULES: Record<string, Validator[]> = {
  name: [required('Please enter your name.')],
  email: [required('Please enter your email.'), email('Please enter a valid email.')],
  message: [required('Please enter a message.')],
};

function showFieldError(field: FieldControl, message: string | null): void {
  const errorElement = field.parentElement?.querySelector('.contact__error');
  if (errorElement) errorElement.textContent = message ?? '';
  field.classList.toggle('contact__input--error', message !== null);
}

export function initContactPage(): void {
  const form = document.querySelector<HTMLFormElement>('#contactForm');
  const status = document.querySelector<HTMLElement>('#form-status');
  if (!form) return;

  form.addEventListener('submit', (event) => {
    event.preventDefault();

    let valid = true;
    for (const [name, validators] of Object.entries(RULES)) {
      const field = form.elements.namedItem(name) as FieldControl | null;
      if (!field) continue;
      const error = validate(field.value, ...validators);
      showFieldError(field, error);
      if (error !== null) valid = false;
    }

    if (!valid || !status) return;

    const nameField = form.elements.namedItem('name') as HTMLInputElement;
    status.textContent = `Thank you, ${nameField.value.trim()}! Your message has been received.`;
    status.classList.add('is-visible');
    form.reset();
  });
}
