import { Redirect } from 'expo-router';

/** Unknown links (old deep links, odd web URLs) land on the home screen instead of an error page. */
export default function NotFound() {
  return <Redirect href="/" />;
}
