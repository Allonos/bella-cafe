import { readFileSync } from 'fs';
import { join } from 'path';
import { initContactPage } from '../src/pages/contact.js';
import { contactDraftStore } from '../src/services/stores.js';

const pageHtml = readFileSync(join(__dirname, '..', 'pages', 'contact.html'), 'utf8');
const mainHtml = pageHtml.slice(pageHtml.indexOf('<main>'), pageHtml.indexOf('</main>') + 7);
const NOW = new Date(2026, 11, 18, 14, 10);

type Control = HTMLInputElement & HTMLSelectElement & HTMLTextAreaElement;

const form = (): HTMLFormElement => document.getElementById('contactForm') as HTMLFormElement;
const field = (name: string): Control => form().elements.namedItem(name) as Control;
const errorOf = (name: string): string =>
  document.getElementById(`${name}Error`)?.textContent ?? '';
const status = (): HTMLElement => document.getElementById('form-status')!;

function type(name: string, value: string): void {
  const control = field(name);
  control.dispatchEvent(new FocusEvent('focus'));
  control.value = value;
  control.dispatchEvent(new Event('input', { bubbles: true }));
  control.dispatchEvent(new Event('change', { bubbles: true }));
  control.dispatchEvent(new FocusEvent('blur'));
}

function submit(): void {
  form().dispatchEvent(new Event('submit', { cancelable: true }));
}

function fillValidMessage(): void {
  type('name', 'Anna');
  type('email', 'anna@cafe.com');
  type('confirmEmail', 'anna@cafe.com');
  type('reason', 'question');
  type('message', 'Do you have oat milk?');
}

describe('contact form', () => {
  const unloadListeners: EventListenerOrEventListenerObject[] = [];
  const addWindowListener = window.addEventListener.bind(window);

  beforeEach(() => {
    jest.spyOn(window, 'addEventListener').mockImplementation((type, listener, options) => {
      if (type === 'beforeunload') unloadListeners.push(listener);
      addWindowListener(type, listener, options);
    });
    jest.useFakeTimers({ now: NOW });
    sessionStorage.clear();
    document.body.innerHTML = mainHtml;
    initContactPage(NOW);
  });

  afterEach(() => {
    jest.runOnlyPendingTimers();
    jest.useRealTimers();
    unloadListeners.splice(0).forEach((listener) => {
      window.removeEventListener('beforeunload', listener);
    });
    jest.restoreAllMocks();
  });

  test('the time list is built with new Option and past times today are disabled', () => {
    const time = field('time');
    expect(time.options).toHaveLength(28);
    expect(time.options[1].textContent).toBe('8:00 am');

    type('reason', 'reservation');
    type('date', '2026-12-18');
    const disabled = Array.from(time.options).filter((option) => option.disabled);
    expect(disabled.map((option) => option.value).slice(-1)).toEqual(['14:00']);

    type('date', '2026-12-19');
    expect(Array.from(time.options).some((option) => option.disabled)).toBe(false);
    expect(field('date').min).toBe('2026-12-18');
  });

  test('reservation fields only appear for a table reservation', () => {
    const reservation = document.getElementById('reservationFields') as HTMLFieldSetElement;
    expect(reservation.hidden).toBe(true);

    type('reason', 'reservation');
    expect(reservation.hidden).toBe(false);
    expect(reservation.disabled).toBe(false);

    type('reason', 'feedback');
    expect(reservation.hidden).toBe(true);
  });

  test('a field is checked when you leave it, and the error clears while typing', () => {
    type('email', 'anna@');
    expect(errorOf('email')).toBe('Please enter a valid email.');
    expect(field('email').getAttribute('aria-invalid')).toBe('true');

    field('email').value = 'anna@cafe.com';
    field('email').dispatchEvent(new Event('input', { bubbles: true }));
    expect(errorOf('email')).toBe('');
  });

  test('confirm email must match and pasting into it is blocked', () => {
    type('email', 'anna@cafe.com');
    type('confirmEmail', 'ana@cafe.com');
    expect(errorOf('confirmEmail')).toBe('The two emails do not match.');

    const paste = new Event('paste', { cancelable: true });
    field('confirmEmail').dispatchEvent(paste);
    expect(paste.defaultPrevented).toBe(true);
    expect(document.querySelector('.toast')?.textContent).toContain('instead of pasting');
  });

  test('the message counter follows the text length', () => {
    type('message', 'Hello');
    expect(document.getElementById('messageCounter')?.textContent).toBe('5 / 500');

    type('message', 'x'.repeat(460));
    expect(document.getElementById('messageCounter')?.classList).toContain('is-near-limit');
  });

  test('submitting an empty form shows every error and focuses the first field', () => {
    submit();
    expect(errorOf('name')).toBe('Please enter your name.');
    expect(errorOf('reason')).toBe('Please choose a reason.');
    expect(errorOf('date')).toBe('');
    expect(document.activeElement).toBe(field('name'));
    expect(status().textContent).toBe('Please fix the 5 highlighted fields.');
  });

  test('a reservation also needs date, time and a guest count from 1 to 12', () => {
    fillValidMessage();
    type('reason', 'reservation');
    type('date', '2026-12-18');
    type('guests', '20');
    submit();

    expect(errorOf('time')).toBe('Please pick a time.');
    expect(errorOf('guests')).toBe('We can seat 1 to 12 guests.');
  });

  test('a valid reservation is sent, then the form and draft are cleared', async () => {
    fillValidMessage();
    type('reason', 'reservation');
    type('date', '2026-12-19');
    type('time', '19:30');
    type('guests', '4');

    submit();
    const button = form().querySelector('button[type="submit"]') as HTMLButtonElement;
    expect(button.disabled).toBe(true);
    expect(button.textContent).toBe('Sending…');

    await jest.advanceTimersByTimeAsync(1200);

    expect(status().textContent).toMatch(
      /^Thank you, Anna! Your table for 4 guests on Saturday, December 19 at 7:30 pm is requested \(RES-\w+\)/
    );
    expect(button.disabled).toBe(false);
    expect(document.activeElement).toBe(status());
    expect(field('name').value).toBe('');
    expect(contactDraftStore.read()).toEqual({});
  });

  test('the draft is saved to sessionStorage and restored after a reload', () => {
    type('name', 'Anna');
    type('reason', 'reservation');
    type('date', '2026-12-20');
    type('time', '09:00');
    jest.advanceTimersByTime(300);
    expect(contactDraftStore.read()).toMatchObject({ name: 'Anna', time: '09:00' });

    document.body.innerHTML = mainHtml;
    initContactPage(NOW);

    expect(field('name').value).toBe('Anna');
    expect(field('time').value).toBe('09:00');
    expect((document.getElementById('reservationFields') as HTMLFieldSetElement).hidden).toBe(
      false
    );
  });

  test('leaving the page with unsent text asks for confirmation', () => {
    const empty = new Event('beforeunload', { cancelable: true });
    window.dispatchEvent(empty);
    expect(empty.defaultPrevented).toBe(false);

    type('message', 'Half written…');
    const withText = new Event('beforeunload', { cancelable: true });
    window.dispatchEvent(withText);
    expect(withText.defaultPrevented).toBe(true);
  });

  test('Ctrl + Enter in the message sends the form', () => {
    const onSubmit = jest.fn((event: Event) => event.preventDefault());
    form().addEventListener('submit', onSubmit);

    field('message').dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Enter', ctrlKey: true, cancelable: true })
    );
    expect(onSubmit).toHaveBeenCalled();
  });
});
