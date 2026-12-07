//imports
//useState: allows component to remeber a value and re draw it when it changes
//useEffect: runs code after the component appears on screen 
import { useEffect, useState} from "react";

//React component is a function that returns what to show
export default function App(){
  const [status, setStatus] = useState<string>("loading...");

  //useEffect runs once the page first loads
  useEffect(() => {
    //Get request to FastApi endpoint
    fetch("http://localhost:8000/api/health")
    //.json to js object
    .then((res) => res.json())
    .then((data) => setStatus(data.status)) //{ status: "ok" }
    .catch(() => setStatus("backend unreachable")); //the backend is off or something failed
  }, []);

  // JSX: looks like HTML, but {status} inserts the current value.
  return <h1>Backend says: {status}</h1>;
}