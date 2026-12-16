import type {Module} from "../types";
import { Link } from "react-router";

//Props = inputs a component receives from its parent
//interface describes which props are allowed
interface ModuleCardProps {
    mod: Module;
    //each module card knows its own module's id so delete button belongs on card itself
    onDelete: (id: number) => void;
}

//{mod} destructures the props object: pulls out props.mod directly.
//component acts as a function that returns JSX
export default function ModuleCard({ mod, onDelete }: ModuleCardProps){
    return(
        <div className="card">
            <h3>
                <Link to={`/modules/${mod.id}`}>{mod.code}</Link>
            </h3>
            <p>{mod.name}</p>
            <p className="muted">
                Semester {mod.semester} .{" "}

                {mod.examDate ? `Exam: ${mod.examDate}` : "No exam date yet"}
            </p>

            {/*button to remove module */}
            <button onClick={() => onDelete(mod.id)}>
                Delete
            </button>

        </div>
        
    );
}


