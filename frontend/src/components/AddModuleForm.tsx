import { useState } from "react";
import type { NewModule } from "../types";

//interface that passes in function as prop
//that adds module and hands it back to its parent
interface AddModuleFormProps{
    onAdd: (newModule: NewModule) => void;
}

export default function AddModuleForm({ onAdd }: AddModuleFormProps) {
    const [code, setCode] = useState("");
    const [name, setName] = useState("");
    const [semester, setSemester] = useState<1 | 2>(1);
    const [examDate, setExamDate] = useState("");

    function handleAdd() {
    // Basic validation: don't add a module with no code or name
    if (code.trim() === "" || name.trim() === "") return;

    // Hand the data to the parent (App), which decides what to do with it
    onAdd({
      code: code.trim(),
      name: name.trim(),
      semester,
      examDate: examDate || null,   // empty string -> null ("no date yet")
    });

    // Reset the form for the next entry
    setCode("");
    setName("");
    setSemester(1);
    setExamDate("");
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
      <button type="submit">Add module</button>  
    </form>
  );
}