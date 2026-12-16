// NotFoundPage.tsx: shown for any URL that doesn't match a route
import { Link } from "react-router";

export default function NotFoundPage() {
  return (
    <>
      <h1>404: page not found</h1>
      <Link to="/">Go to the dashboard</Link>
    </>
  );
}