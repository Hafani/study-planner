import type { Module, NewModule } from "../types";
import AddModuleForm from "../components/AddModuleForm";
import ModuleCard from "../components/ModuleCard";

interface ModulesPageProps {
  modules: Module[];
  onAdd: (newModule: NewModule) => void;
  onDelete: (id: number) => void;
}

export default function ModulesPage({ modules, onAdd, onDelete}: ModulesPageProps){
    return (
        <>
            <h1>Modules</h1>
            <AddModuleForm onAdd={onAdd} />

            <h2>My modules ({modules.length})</h2>
            {modules.length === 0 ? (
                <p className="muted"> No modules added </p>
            ):(
                <div className="grid">
                    {modules.map((m) => (
                        <ModuleCard key={m.id} mod={m} onDelete={onDelete} />
                    ))}
                </div>
            )
            } 
        </>
    );
}