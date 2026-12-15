import { useState } from "react";
import type { Module, NewModule } from "./types";
import ModuleCard from "./components/ModuleCard";
import AddModuleForm from "./components/AddModuleForm";
import BackendStatus from "./components/BackendStatus";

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
    <main className="page">
      <h1>Study Planner</h1>
      <BackendStatus />

      {/* pass function down as prop */}
      <AddModuleForm onAdd={addModule} />

      <h2>My modules ({modules.length})</h2>
      
      {modules.length === 0 ? (
        <p className="muted"> No modules added </p>
      ):(
        <div className="grid">
          {/* Turn each Module into a ModuleCard. "key" helps React track
            which item is which when the list changes. */}
          {modules.map((m) => (
            <ModuleCard key={m.id} mod={m} onDelete={deleteModule} />
          ))}
        </div>
      )
      } 
    </main>
  );
}