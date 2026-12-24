import { useEffect, useState } from "react";
import { Routes, Route } from "react-router";
import type { Module, NewModule } from "./types";
import { api } from "./lib/api";
import Layout from "./components/Layout";
import DashboardPage from "./pages/DashboardPage";
import ModulesPage from "./pages/ModulesPage";
import ModuleDetailPage from "./pages/ModuleDetailPage";
import TimerPage from "./pages/TimerPage";
import NotFoundPage from "./pages/NotFoundPage";


export default function App(){
  //list of modules listed here in parent
  // components need it: the form adds to it, the cards display it.
  const [modules, setModules] = useState<Module[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Load the modules once, when the app first appears
  useEffect(() => {
    async function loadModules() {
      try {
        setModules(await api.listModules());
      } catch (err) {
        setError(err instanceof Error ? err.message : "Could not load modules");
      } finally {
        setLoading(false);   // runs whether it worked or not
      }
    }
    loadModules();
  }, []);

  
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


  return (
    // <Routes> picks the FIRST <Route> whose path matches the current URL
    <Routes>
      {/* A "layout route": no path of its own; it wraps every page inside it */}
      <Route element={<Layout />}>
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