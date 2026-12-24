import { useState } from "react";
import type { NewModule } from "../types";

//interface that passes in function as prop
//that adds module and hands it back to its parent
interface AddModuleFormProps{
    onAdd: (newModule: NewModule) => Promise<void>;
}

export default function AddModuleForm({ onAdd }: AddModuleFormProps) {
    const [code, setCode] = useState("");
    const [name, setName] = useState("");
    const [semester, setSemester] = useState<1 | 2>(1);
    const [examDate, setExamDate] = useState("");
    const [saving, setSaving] = useState(false);           
    const [error, setError] = useState<string | null>(null); 

    async function handleAdd() {
    if (code.trim() === "" || name.trim() === "") return;
    setSaving(true);
    setError(null);
    try {
      await onAdd({ code: code.trim(), name: name.trim(), semester, examDate: examDate || null });
      // Only reached if the server accepted it, so clear the form
      setCode("");
      setName("");
      setSemester(1);
      setExamDate("");

    } catch (err) {
      
      setError(err instanceof Error ? err.message : "Could not add the module");

    } finally {
      setSaving(false);
    }
  }

  return (
    <form
        className="card form"
        onSubmit={(e) => {
        e.preventDefault();   // stop the browser's default "reload the page" on submit
        handleAdd();
        }}
    >
      {/* value = what the box shows (from state)
          onChange = runs on every keystroke and updates the state */}
      <input placeholder="Code, e.g. COS 314" value={code} onChange={(e) => setCode(e.target.value)} />
      <input placeholder="Module name" value={name} onChange={(e) => setName(e.target.value)} />

      {/* Form values always arrive as STRINGS, so convert "2" -> 2 */}
      <select value={semester} onChange={(e) => setSemester(Number(e.target.value) as 1 | 2)}>
        <option value={1}>Semester 1</option>
        <option value={2}>Semester 2</option>
      </select>

      <input type="date" value={examDate} onChange={(e) => setExamDate(e.target.value)} />
      <button type="submit" disabled={saving}>{saving ? "Adding..." : "Add module"}</button>
      {error && <p className="error">{error}</p>}
       
    </form>
  );
}