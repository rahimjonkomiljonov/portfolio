import { useEffect, useRef, useState } from 'react';

// A controlled contact form. This site has no server, so a valid message is handed to the
// visitor's own email app (a mailto: link with the subject and text filled in).
const TO = 'rahimjon4753@gmail.com';
const MAX = 1000; // mailto: links get cut off by some email apps when they are very long
const EMPTY = { name: '', topic: 'Internship', message: '' };
const TOPICS = ['Internship', 'Collaboration', 'Project question', 'Something else'];

function validate(f) {
  const errors = {};
  if (f.name.trim().length < 2) errors.name = 'Please enter your name.';
  if (f.message.trim().length < 10) errors.message = 'Please write at least 10 characters.';
  return errors;
}

export default function Contact() {
  const [form, setForm] = useState(EMPTY);
  const [touched, setTouched] = useState({});
  const [status, setStatus] = useState('');
  const [ready, setReady] = useState(false); // the button works only once React is running
  const nameRef = useRef(null);
  const messageRef = useRef(null);

  useEffect(() => setReady(true), []);

  const errors = validate(form);
  const shown = (name) => (touched[name] ? errors[name] : undefined);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setStatus('');
  }

  function handleSubmit(e) {
    e.preventDefault();
    setTouched({ name: true, message: true });
    if (errors.name) return nameRef.current.focus();
    if (errors.message) return messageRef.current.focus();
    const subject = `${form.topic} (from ${form.name.trim()})`;
    const body = `${form.message.trim()}\n\n${form.name.trim()}`;
    window.location.href = `mailto:${TO}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setStatus('Your email app should open with the message ready to send. If nothing opens, use “Copy my email” above.');
  }

  const bind = (name) => ({
    id: 'cf-' + name,
    name,
    value: form[name],
    onChange: handleChange,
    onBlur: () => setTouched((t) => ({ ...t, [name]: true })),
    'aria-invalid': !!shown(name),
    'aria-describedby': shown(name) ? `cf-${name}-error` : undefined,
    required: true,
  });
  const error = (name) => shown(name) && <p className="cf-error" id={`cf-${name}-error`}>{shown(name)}</p>;

  return (
    <form className="contact-form" onSubmit={handleSubmit} noValidate aria-labelledby="cf-title">
      <h3 id="cf-title">Or write it here</h3>
      <div className="cf-row">
        <div>
          <label htmlFor="cf-name">Your name</label>
          <input {...bind('name')} ref={nameRef} autoComplete="name" maxLength="80" />
          {error('name')}
        </div>
        <div>
          <label htmlFor="cf-topic">Topic</label>
          <select id="cf-topic" name="topic" value={form.topic} onChange={handleChange}>
            {TOPICS.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>
      </div>
      <label htmlFor="cf-message">Message</label>
      <textarea {...bind('message')} ref={messageRef} rows="4" maxLength={MAX} />
      <p className="cf-count">{form.message.length} / {MAX}</p>
      {error('message')}
      <button type="submit" className="btn btn-primary" disabled={!ready}>Open in my email app</button>
      <p className="cf-status" role="status">{status}</p>
    </form>
  );
}
