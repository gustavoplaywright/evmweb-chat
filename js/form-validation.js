/**
 * ==========================================================================
 * VALIDACIÓN ACCESIBLE DE FORMULARIO DE CONTACTO (HTML5 + JS)
 * - Valida en tiempo real al perder foco y al enviar.
 * - Muestra estados claros por campo (aria-invalid + mensaje descriptivo).
 * - Genera feedback visual de envío exitoso + acceso rápido a WhatsApp con
 *   los datos precargados del formulario.
 * ==========================================================================
 */

document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('contact-form');
  if (!form) return;

  const statusBox = document.getElementById('form-status');
  const submitBtn = form.querySelector('[type="submit"]');
  const fields = Array.from(form.querySelectorAll('input, select, textarea'));

  const validators = {
    name(value) {
      const trimmed = value.trim();
      if (!trimmed) return 'Por favor, ingresa tu nombre o el de tu empresa.';
      if (trimmed.length < 2) return 'El nombre debe tener al menos 2 caracteres.';
      return '';
    },
    email(value) {
      const trimmed = value.trim();
      if (!trimmed) return 'Necesitamos un correo electrónico para responderte.';
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
      if (!emailRegex.test(trimmed)) return 'Ingresa un correo electrónico válido (ej. nombre@empresa.com).';
      return '';
    },
    phone(value) {
      const trimmed = value.trim();
      if (!trimmed) return ''; // Campo opcional
      const cleanDigits = trimmed.replace(/[\s\-()+]/g, '');
      if (!/^\d{7,15}$/.test(cleanDigits)) {
        return 'Ingresa un teléfono válido (entre 7 y 15 dígitos).';
      }
      return '';
    },
    service(value) {
      if (!value) return 'Selecciona el tipo de solución que te interesa.';
      return '';
    },
    message(value) {
      const trimmed = value.trim();
      if (!trimmed) return 'Cuéntanos brevemente qué necesitas construir o automatizar.';
      if (trimmed.length < 15) return 'Escribe al menos 15 caracteres para entender mejor tu proyecto.';
      return '';
    },
    consent(input) {
      if (!input.checked) return 'Debes aceptar el contacto para procesar tu consulta.';
      return '';
    }
  };

  function setFieldState(field, errorMessage) {
    const errorEl = form.querySelector(`[data-error-for="${field.name}"]`);
    if (errorMessage) {
      field.setAttribute('aria-invalid', 'true');
      field.classList.remove('is-valid');
      if (errorEl) errorEl.textContent = errorMessage;
      return false;
    }

    field.removeAttribute('aria-invalid');
    if (field.type !== 'checkbox' && field.value.trim() !== '') {
      field.classList.add('is-valid');
    } else {
      field.classList.remove('is-valid');
    }
    if (errorEl) errorEl.textContent = '';
    return true;
  }

  function validateField(field) {
    const validator = validators[field.name];
    if (!validator) return true;
    const errorMessage = field.type === 'checkbox' ? validator(field) : validator(field.value);
    return setFieldState(field, errorMessage);
  }

  // Validación progresiva al interactuar
  fields.forEach((field) => {
    const eventName = field.type === 'checkbox' || field.tagName === 'SELECT' ? 'change' : 'blur';
    field.addEventListener(eventName, () => validateField(field));

    if (field.type !== 'checkbox' && field.tagName !== 'SELECT') {
      field.addEventListener('input', () => {
        if (field.getAttribute('aria-invalid') === 'true') {
          validateField(field);
        }
      });
    }
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();

    let firstInvalidField = null;
    let allValid = true;

    fields.forEach((field) => {
      const ok = validateField(field);
      if (!ok) {
        allValid = false;
        if (!firstInvalidField) firstInvalidField = field;
      }
    });

    if (!allValid) {
      showStatus(
        'error',
        'Revisa los campos marcados en rojo antes de enviar tu consulta.'
      );
      if (firstInvalidField) firstInvalidField.focus();
      return;
    }

    // Estado de envío
    const originalBtnText = submitBtn.innerHTML;
    submitBtn.disabled = true;
    submitBtn.textContent = 'Enviando consulta...';

    const formData = {
      name: form.name.value.trim(),
      email: form.email.value.trim(),
      phone: form.phone.value.trim(),
      service: form.service.options[form.service.selectedIndex].text,
      message: form.message.value.trim(),
      consent: form.consent.checked ? 'yes' : 'no',
      _replyto: form.email.value.trim(),
      _subject: `Nueva consulta: ${form.service.options[form.service.selectedIndex].text}`
    };

    try {
      const endpoint = window.SITE_CONFIG.formspreeEndpoint.trim();
      if (!endpoint) {
        showStatus(
          'error',
          `El formulario todavía no está conectado. Configura el endpoint de Formspree para que las consultas lleguen a ${escapeHtml(window.SITE_CONFIG.email)}. Tus datos siguen en el formulario.`
        );
        return;
      }

      if (!/^https:\/\/formspree\.io\/f\/[A-Za-z0-9]+$/.test(endpoint)) {
        throw new Error('El endpoint configurado de Formspree no es válido.');
      }

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      });

      if (!response.ok) {
        throw new Error(`Formspree respondió con el estado ${response.status}.`);
      }

      const waSummary =
        `Hola ${window.SITE_CONFIG.brandName}, acabo de completar el formulario web.\n` +
        `• Nombre: ${formData.name}\n` +
        `• Servicio: ${formData.service}\n` +
        `• Consulta: ${formData.message}`;

      const waUrl = typeof window.buildWhatsAppUrl === 'function'
        ? window.buildWhatsAppUrl(waSummary)
        : '#';

      showStatus(
        'success',
        `<strong>¡Gracias, ${escapeHtml(formData.name)}!</strong> Tu consulta sobre <em>${escapeHtml(formData.service)}</em> fue enviada. Te responderemos a <strong>${escapeHtml(formData.email)}</strong> a la brevedad.` +
        `<div style="margin-top: 0.75rem;"><a class="btn btn--whatsapp btn--sm" href="${waUrl}" target="_blank" rel="noopener noreferrer">Enviar también por WhatsApp ahora</a></div>`
      );

      form.reset();
      fields.forEach((field) => {
        field.classList.remove('is-valid');
        field.removeAttribute('aria-invalid');
      });
    } catch (err) {
      showStatus(
        'error',
        'No se pudo enviar en este momento. Por favor, escríbenos directamente por WhatsApp.'
      );
    } finally {
      submitBtn.disabled = false;
      submitBtn.innerHTML = originalBtnText;
    }
  });

  function showStatus(type, htmlContent) {
    if (!statusBox) return;
    statusBox.className = `form-status is-visible form-status--${type}`;
    statusBox.innerHTML = htmlContent;
  }

  function escapeHtml(str) {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }
});
