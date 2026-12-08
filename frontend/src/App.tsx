//imports
//useState: allows component to remeber a value and re draw it when it changes
//useEffect: runs code after the component appears on screen 
import { useEffect, useState} from "react";

interface HealthResponse {
  status: string;
}

//React component is a function that returns what to show
export default function App(){
  const [status, setStatus] = useState<string>("loading...");

  //useEffect runs once the page first loads
  useEffect(() => {
    async function checkHealth(){
      try{
        //wait unti server replies
        const res = await fetch("http://localhost:8000/api/health");

        if (!res.ok) {
          throw new Error(`Server replied with ${res.status}`);
        }

        const data: HealthResponse = await res.json();
        setStatus(data.status);
      }catch (err){
        console.error(err);
        setStatus("backend unreachable");
      }
    }
    
    checkHealth();
  }, []);

  // JSX: looks like HTML, but {status} inserts the current value.
  return <h1>Backend says: {status}</h1>;
}