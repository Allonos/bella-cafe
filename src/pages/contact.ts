import { sendContactMessage } from '../services/api.js';
import { contactDraftStore } from '../services/stores.js';
import type { ContactMessage, ContactReason } from '../types.js';
import { showToast } from '../ui/toast.js';
import { debounce } from '../utils/debounce.js';
import { createTimeSlots, formatTime, isPastSlot, toDateInputValue } from '../utils/timeSlots.js';
import {
  email,
  inRange,
  maxLength,
  minLength,
  required,
  sameAs,
  validate,
  type Validator,
} from '../utils/validation.js';

type FieldControl = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;

const MESSAGE_LIMIT = 500;
const REASONS: readonly ContactReason[] = ['question', 'reservation', 'event', 'feedback'];

function isContactReason(value: string): value is ContactReason {
  return REASONS.some((reason) => reason === value);
}

function isFieldControl(element: unknown): element is FieldControl {
  return (
    element instanceof HTMLInputElement ||
    element instanceof HTMLTextAreaElement ||
    element instanceof HTMLSelectElement
  );
}

function isActive(field: FieldControl): boolean {
  return !(field.closest('fieldset')?.disabled ?? false);
}

function showFieldError(field: FieldControl, message: string | null): void {
  const group = field.closest('.contact__form-group');
  const errorElement = group?.querySelector('.contact__error');
  if (errorElement) errorElement.textContent = message ?? '';
  field.classList.toggle('contact__input--error', message !== null);
  field.setAttribute('aria-invalid', String(message !== null));
}

export function fillTimeOptions(select: HTMLSelectElement, dateValue: string, now: Date): void {
  const previous = select.value;
  select.length = 1;

  for (const slot of createTimeSlots()) {
    const option = new Option(slot.label, slot.value);
    option.disabled = dateValue !== '' && isPastSlot(slot.value, dateValue, now);
    select.add(option);
  }

  select.value = previous;
  if (select.selectedIndex < 0 || select.options[select.selectedIndex].disabled) {
    select.selectedIndex = 0;
  }
}

function successMessage(message: ContactMessage, reference: string): string {
  const { name, email: address, reservation } = message;

  if (reservation) {
    const [hours, minutes] = reservation.time.split(':').map(Number);
    const day = new Date(`${reservation.date}T00:00`).toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
    });
    const guests = reservation.guests === 1 ? '1 guest' : `${reservation.guests} guests`;
    return `Thank you, ${name}! Your table for ${guests} on ${day} at ${formatTime(hours, minutes)} is requested (${reference}). We'll confirm by email.`;
  }

  return `Thank you, ${name}! We received your message (${reference}) and will reply to ${address} soon.`;
}

export function initContactPage(now: Date = new Date()): void {
  const form = document.querySelector<HTMLFormElement>('#contactForm');
  const status = document.querySelector<HTMLElement>('#form-status');
  const reservation = document.querySelector<HTMLFieldSetElement>('#reservationFields');
  const counter = document.querySelector<HTMLElement>('#messageCounter');
  const submitButton = form?.querySelector<HTMLButtonElement>('button[type="submit"]');
  if (!form || !status || !reservation || !counter || !submitButton) return;

  const field = (name: string): FieldControl | null => {
    const element = form.elements.namedItem(name);
    return isFieldControl(element) ? element : null;
  };

  const fields = (): FieldControl[] => Array.from(form.elements).filter(isFieldControl);

  const reasonField = field('reason');
  const dateField = field('date');
  const timeField = field('time');
  const messageField = field('message');
  const confirmEmailField = field('confirmEmail');
  if (
    !(reasonField instanceof HTMLSelectElement) ||
    !(timeField instanceof HTMLSelectElement) ||
    !(dateField instanceof HTMLInputElement) ||
    !(messageField instanceof HTMLTextAreaElement) ||
    !confirmEmailField
  ) {
    return;
  }

  const today = toDateInputValue(now);
  dateField.min = today;

  const rules: Record<string, Validator[]> = {
    name: [required('Please enter your name.'), minLength(2, 'Your name looks too short.')],
    email: [required('Please enter your email.'), email('Please enter a valid email.')],
    confirmEmail: [
      required('Please type your email again.'),
      sameAs(() => field('email')?.value ?? '', 'The two emails do not match.'),
    ],
    reason: [required('Please choose a reason.')],
    date: [
      required('Please pick a date.'),
      (value) => (value < today ? 'Please pick today or a later date.' : null),
    ],
    time: [required('Please pick a time.')],
    guests: [required('How many guests?'), inRange(1, 12, 'We can seat 1 to 12 guests.')],
    message: [
      required('Please enter a message.'),
      maxLength(MESSAGE_LIMIT, `Please keep it under ${MESSAGE_LIMIT} characters.`),
    ],
  };

  const validateField = (control: FieldControl): boolean => {
    const validators = rules[control.name];
    if (!validators || !isActive(control)) return true;

    const error = validate(control.value, ...validators);
    showFieldError(control, error);
    return error === null;
  };

  const updateReservation = (): void => {
    const isReservation = reasonField.value === 'reservation';
    reservation.hidden = !isReservation;
    reservation.disabled = !isReservation;
  };

  const updateCounter = (): void => {
    const length = messageField.value.length;
    counter.textContent = `${length} / ${MESSAGE_LIMIT}`;
    counter.classList.toggle('is-near-limit', length >= MESSAGE_LIMIT * 0.9);
  };

  const readDraft = (): Record<string, string> => {
    const draft: Record<string, string> = {};
    for (const [name, value] of new FormData(form)) {
      if (typeof value === 'string') draft[name] = value;
    }
    return draft;
  };

  const hasUnsentChanges = (): boolean => {
    return Object.values(readDraft()).some((value) => value.trim() !== '');
  };

  const saveDraft = debounce(() => {
    if (hasUnsentChanges()) {
      contactDraftStore.write(readDraft());
    } else {
      contactDraftStore.clear();
    }
  }, 300);

  const restoreDraft = (): void => {
    const draft = contactDraftStore.read();
    const entries = Object.entries(draft);
    if (entries.length === 0) return;

    for (const [name, value] of entries) {
      const control = field(name);
      if (control) control.value = value;
    }
    showToast('We restored the message you had not sent yet.');
  };

  const readMessage = (): ContactMessage => {
    const data = readDraft();
    const reason: ContactReason = isContactReason(data.reason) ? data.reason : 'question';
    const message: ContactMessage = {
      name: data.name.trim(),
      email: data.email.trim(),
      reason,
      message: data.message.trim(),
    };

    if (reason === 'reservation') {
      message.reservation = { date: data.date, time: data.time, guests: Number(data.guests) };
    }
    return message;
  };

  const showStatus = (text: string, type: 'success' | 'error'): void => {
    status.textContent = text;
    status.classList.add('is-visible');
    status.classList.toggle('contact__status--error', type === 'error');
  };

  fillTimeOptions(timeField, '', now);
  restoreDraft();
  updateReservation();
  fillTimeOptions(timeField, dateField.value, now);
  updateCounter();

  for (const control of fields()) {
    control.addEventListener('focus', () => {
      control.closest('.contact__form-group')?.classList.add('is-focused');
    });
    control.addEventListener('blur', () => {
      control.closest('.contact__form-group')?.classList.remove('is-focused');
      if (control.value !== '' || control.classList.contains('contact__input--error')) {
        validateField(control);
      }
    });
  }

  form.addEventListener('input', (event) => {
    const control = event.target;
    if (!isFieldControl(control)) return;

    if (control.classList.contains('contact__input--error')) validateField(control);
    if (control === messageField) updateCounter();
    saveDraft();
  });

  form.addEventListener('change', (event) => {
    if (event.target === reasonField) updateReservation();
    if (event.target === dateField) fillTimeOptions(timeField, dateField.value, now);
    saveDraft();
  });

  confirmEmailField.addEventListener('paste', (event) => {
    event.preventDefault();
    showToast('Please type your email again instead of pasting it.', 'error');
  });

  form.addEventListener('copy', () => showToast('Copied to clipboard.'));
  form.addEventListener('cut', () => showToast('Cut to clipboard.'));

  messageField.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
      event.preventDefault();
      form.requestSubmit();
    }
  });

  window.addEventListener('beforeunload', (event) => {
    if (hasUnsentChanges()) event.preventDefault();
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();

    const invalid = fields().filter((control) => !validateField(control));
    if (invalid.length > 0) {
      invalid[0].focus();
      showStatus(
        `Please fix ${invalid.length === 1 ? 'the highlighted field' : `the ${invalid.length} highlighted fields`}.`,
        'error'
      );
      return;
    }

    const message = readMessage();
    submitButton.disabled = true;
    submitButton.textContent = 'Sending…';
    status.classList.remove('is-visible');

    try {
      const reference = await sendContactMessage(message);
      showStatus(successMessage(message, reference), 'success');
      form.reset();
      contactDraftStore.clear();
      updateReservation();
      updateCounter();
    } catch {
      showStatus('Sorry, your message could not be sent. Please try again.', 'error');
    } finally {
      submitButton.disabled = false;
      submitButton.textContent = 'Send Message';
      status.focus();
    }
  });
}
