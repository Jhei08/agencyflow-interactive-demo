export const initialLocale = 'en';
export type Locale = 'en' | 'es';

const english = {
  language: 'Language',
  notice: 'Simulation only · Synthetic data',
  title: 'Lead management',
  description: 'This preview runs in your browser. It does not send or save leads.',
  stage: 'Technical preview',
};

export const messages: Record<Locale, typeof english> = {
  en: english,
  es: {
    language: 'Idioma',
    notice: 'Solo simulación · Datos sintéticos',
    title: 'Gestión de prospectos',
    description: 'Esta vista previa funciona en tu navegador. No envía ni guarda prospectos.',
    stage: 'Vista previa técnica',
  },
};
