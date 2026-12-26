import { useState } from "react";
import { api } from "../lib/api";
import type { User } from "../types";

interface LoginPageProps{
    onLoggedIn: (user: User) => void;
}

export default function LoginPage({ onLoggedIn}: LoginPageProps){
    const [mode, setMode] = useState<"login" | "register">("login");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState<string | null>(null);

    async function handleSubmit(){
        setBusy(true);
        setError(null);
        try{
            if (mode === "register"){
                await api.register(email, password); //create account
            }
            
            await api.login(email, password);
            onLoggedIn(await api.me());
        }catch (err){
            //incorrect email or email already exists
            setError(err instanceof Error ? err.message : "Something went wrong");
        }finally{
            setBusy(false);
        }
    }

    return (
    <main className="page auth">
      <h1>{mode === "login" ? "Log in" : "Create an account"}</h1>

      {mode === "register" && (
        <p className="muted">Passwords need at least 8 characters.</p>
      )}

      <form className="card form" onSubmit={(e) => { e.preventDefault(); handleSubmit(); }}>
        {/* type="email" and required: the browser checks the basics before sending */}
        <input type="email" placeholder="Email" autoComplete="email" required
               value={email} onChange={(e) => setEmail(e.target.value)} />
        {/* type="password" hides the typing; autoComplete lets password managers help */}
        <input type="password" placeholder="Password (8+ characters)" minLength={8} required
               autoComplete={mode === "login" ? "current-password" : "new-password"}
               value={password} onChange={(e) => setPassword(e.target.value)} />
        <button type="submit" disabled={busy}>
          {busy ? "Please wait..." : mode === "login" ? "Log in" : "Sign up"}
        </button>
        {error && <p className="error">{error}</p>}
      </form>

      {/* Switch between the two modes */}
      <button className="link" onClick={() => { setMode(mode === "login" ? "register" : "login"); setError(null); }}>
        {mode === "login" ? "No account? Sign up" : "Already have an account? Log in"}
      </button>
    </main>
  );
}