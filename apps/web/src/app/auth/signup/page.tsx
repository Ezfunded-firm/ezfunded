import { redirect } from 'next/navigation';

// Passwordless auth — sign-up and sign-in use the same flow.
export default function SignupRedirect() { redirect('/login'); }
