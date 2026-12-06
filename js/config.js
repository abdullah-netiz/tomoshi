// Where reservations are sent.
//
// Leave this empty and the form tells visitors honestly that reservations are
// not open yet; nothing is collected. To go live, paste a form endpoint that
// accepts a POST with an `email` field and answers JSON, for example a free
// Formspree form: https://formspree.io/f/xxxxxxxx
export const RESERVE_ENDPOINT = 'https://formspree.io/f/xzegbgka';
