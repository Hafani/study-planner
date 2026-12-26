import { useEffect, useState } from "react";
import { Routes, Route } from "react-router";
import type { Module, NewModule, User } from "./types";
import { api, setUnauthorizedHandler, tokenStore } from "./lib/api";
import Layout from "./components/Layout";
import LoginPage from "./pages/LoginPage";
import DashboardPage from "./pages/DashboardPage";
import ModulesPage from "./pages/ModulesPage";
import ModuleDetailPage from "./pages/ModuleDetailPage";
import TimerPage from "./pages/TimerPage";
import NotFoundPage from "./pages/NotFoundPage";


export default function App(){
  const [user, setUser] = useState<User | null>(null);    // null = not logged in
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [modules, setModules] = useState<Module[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Load the modules once, when the app first appears
  useEffect(() => {
    setUnauthorizedHandler (() => {
      setUser(null); //back to login
      setModules([]); //forget previous user's data
    });

    async function checkSavedLogin(){
      if (tokenStore.get()){
        try{
          setUser(await api.me());
        }catch{
          tokenStore.clear();
        }
      }
      setCheckingAuth(false);
    }
    checkSavedLogin();
  }, []);


  useEffect(() => {
    if (!user) return;

    async function loadModules() {
      setLoading(true);
      setError(null);
      try {
        setModules(await api.listModules());
      } catch (err) {
        setError(err instanceof Error ? err.message : "Could not load modules");
      } finally {
        setLoading(false);   // runs whether it worked or not
      }
    }
    loadModules();
  }, [user]);

  function logout(){
    tokenStore.clear();
    setUser(null);
    setModules([]);
  }

  //pass new module to the form
  async function addModule(newModule: NewModule) {
    const created = await api.createModule(newModule);
    setModules((prev) => [...prev, created]);
  }

  //remove module with id from setlist
  async function deleteModule(id: number){
    try{
      await api.deleteModule(id);
      setModules((prev) => prev.filter((m) => m.id !== id));
    }catch(err){
      setError(err instanceof Error ? err.message : "Could not delete the module");
    }
  }

  //update exam date and updates state
  async function updateExamDate(id: number, examDate: string | null){
    const updated = await api.updateExamDate(id, examDate);
    setModules((prev) => prev.map((m) => (m.id === updated.id ? updated : m)));
  }

  // Three app-wide states: still checking, logged out, logged in
  if (checkingAuth) return <p className="page muted">Loading...</p>;
  if (!user) return <LoginPage onLoggedIn={setUser} />;

  return (
    // <Routes> picks the FIRST <Route> whose path matches the current URL
    <Routes>
      {/* A "layout route": no path of its own; it wraps every page inside it */}
      <Route element={<Layout user={user} onLogout={logout} />}>
        {/* "index" = the page for "/" itself */}
        <Route index element={<DashboardPage modules={modules} />} />
        <Route
          path="modules"
          element={
            <ModulesPage modules={modules} loading={loading} error={error}
                         onAdd={addModule} onDelete={deleteModule} />
          }
        />
        {/* ":moduleId" is a URL parameter: matches /modules/1, /modules/2, ... */}
        <Route 
            path="modules/:moduleId" 
            element={
              <ModuleDetailPage modules={modules} loading={loading}
                                onDelete={deleteModule} onUpdate={updateExamDate}/>
            } 
        />

        <Route path="timer" element={<TimerPage />} />
        {/* "*" matches anything else: the 404 page */}
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}