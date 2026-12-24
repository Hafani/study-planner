import { Link, useNavigate, useParams } from "react-router";
import type { Module } from "../types";

interface ModuleDetailPageProps {
  modules: Module[];
  onDelete: (id: number) => Promise<void>;
}

export default function ModuleDetailPage({ modules, onDelete }: ModuleDetailPageProps) {

  const { moduleId } = useParams();
  const mod = modules.find((m) => m.id === Number(moduleId));

  const navigate = useNavigate();

  //no module found
  if (!mod){
    return (
        <>
            <h1>Module not found</h1>
            <Link to="/modules">← Back to modules</Link>
        </>
    );
  }

  async function handleDelete() {
    await onDelete(mod!.id);  
    navigate("/modules");
  }

  return (
    <>
        <Link to="/modules">← Back to modules</Link>
        <h1>{mod.code}: {mod.name}</h1>

        <p className="muted">
        Semester {mod.semester} · {mod.examDate ? `Exam: ${mod.examDate}` : "No exam date yet"}
        </p>

        <button onClick={handleDelete}>Delete module</button>

        <h2>Topics</h2>
        <p className="muted">Coming soon: this is where the module's topics will go.</p>
    </>
  );
}