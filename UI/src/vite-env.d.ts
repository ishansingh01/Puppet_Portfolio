/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** JSON endpoint that receives feedback form submissions. */
  readonly VITE_FEEDBACK_ENDPOINT?: string;
  /** Web3Forms access key for the contact form. */
  readonly VITE_WEB3FORMS_KEY?: string;
  /** Alternative JSON endpoint (Formspree, Spring Boot) for the contact form. */
  readonly VITE_CONTACT_ENDPOINT?: string;
}
