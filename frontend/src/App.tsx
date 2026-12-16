import { useState } from "react";
import { Routes, Route } from "react-router";
import type { Module, NewModule } from "./types";
import Layout from "./components/Layout";
import DashboardPage from "./pages/DashboardPage";
import ModulesPage from "./pages/ModulesPage";
import ModuleDetailPage from "./pages/ModuleDetailPage";
import TimerPage from "./pages/TimerPage";
import NotFoundPage from "./pages/NotFoundPage";

// Some starting data so the page isn't empty (in memory only for now)
const STARTING_MODULES: Module[] = [
  { id: 1, userId: 1, code: "COS 301", name: "Software Engineering", semester: 1, examDate: null },
  { id: 2, userId: 1, code: "COS 314", name: "Artificial Intelligence", semester: 1, examDate: null },
];

export default function App(){
  //list of modules listed here in parent
  // components need it: the form adds to it, the cards display it.
  const [modules, setModules] = useState<Module[]>(STARTING_MODULES);

  //pass new module to the form
  function addModule(newModule: NewModule) {
    // "...newModule" copies all its fields, then we add id and userId
    const mod: Module = { ...newModule, id: Date.now(), userId: 1 };
    // NEW array (old items + the new one) to add new additional modules
    setModules([...modules, mod]);
  }

  //remove module with id from setlist
  function deleteModule(id: number){
    setModules(modules.filter((m) => m.id !== id));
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
          element={<ModulesPage modules={modules} onAdd={addModule} onDelete={deleteModule} />}
        />
        {/* ":moduleId" is a URL parameter: matches /modules/1, /modules/2, ... */}
        <Route path="modules/:moduleId" element={<ModuleDetailPage modules={modules} onDelete={deleteModule} />} />
        <Route path="timer" element={<TimerPage />} />
        {/* "*" matches anything else: the 404 page */}
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}