import type { Module, NewModule } from "../types";
import AddModuleForm from "../components/AddModuleForm";
import ModuleCard from "../components/ModuleCard";

interface ModulesPageProps {
  modules: Module[];
  loading: boolean;
  error: string | null;
  onAdd: (newModule: NewModule) => Promise<void>;
  onDelete: (id: number) => void;
}

export default function ModulesPage({ modules, loading, error, onAdd, onDelete}: ModulesPageProps){
    return (
        <>
            <h1>Modules</h1>
            <AddModuleForm onAdd={onAdd} />

            <h2>My modules ({modules.length})</h2>

            {loading ? (
               <p className="muted">Loading modules...</p>
            ) : error ? (
                <p className="error">{error}</p>
            ) : modules.length === 0 ? (
                <p className="muted">No modules added yet: add your first one above</p>
            ) : (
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