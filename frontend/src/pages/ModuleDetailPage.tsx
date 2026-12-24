import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import type { Module } from "../types";

interface ModuleDetailPageProps {
  modules: Module[];
  loading: boolean;
  onDelete: (id: number) => Promise<void>;
  onUpdate: (id: number, examDate: string | null) => Promise<void>;
}

export default function ModuleDetailPage({ modules, loading, onDelete, onUpdate }: ModuleDetailPageProps) {

  const { moduleId } = useParams();
  const  navigate = useNavigate();
  const mod = modules.find((m) => m.id === Number(moduleId));

  if (loading) return <p className="muted">Loading...</p>;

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

        <ExamDateEditor mod={mod} onUpdate={onUpdate} />

        <button onClick={handleDelete}>Delete module</button>

        <h2>Topics</h2>
        <p className="muted">Coming soon: this is where the module's topics will go.</p>
    </>
  );
}

interface ExamDateEditorProps {
  mod: Module;
  onUpdate: (id: number, examDate: string | null) => Promise<void>;
}

function ExamDateEditor({ mod, onUpdate }: ExamDateEditorProps) {
  // Start with the module's current date, or empty if it has none
  const [dateInput, setDateInput] = useState(mod.examDate ?? "");
  const [saving, setSaving] = useState(false);

  async function handleSaveDate() {
    setSaving(true);
    try {
      await onUpdate(mod.id, dateInput || null);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="form">
      <input type="date" value={dateInput} onChange={(e) => setDateInput(e.target.value)} />
      <button onClick={handleSaveDate} disabled={saving}>
        {saving ? "Saving..." : "Save exam date"}
      </button>
    </div>
  );
}