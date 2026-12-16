import { Link } from "react-router";
import type { Module } from "../types";

interface DashboardPageProps {
    modules: Module[];
}

export default function DashboardPage({ modules}: DashboardPageProps){

    const missingDates = modules.filter((m) => m.examDate === null);
    //build string for missing modules
    const missingCodes = missingDates.map((m) => m.code).join(", ");

    return(
        <>
            <h1>Dashboard</h1>
            <p>
                You're tracking <strong>{modules.length}</strong> modules.{" "}
                <Link to="/modules">Manage modules →</Link>
            </p>

            {missingDates.length > 0 && (
                <p className="muted">Set exam dates for: {missingCodes}</p>
            )}
        </>
    );
}