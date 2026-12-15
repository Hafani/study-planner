//useState: allows component to remember a value and re draw it when it changes
//useEffect: runs code after the component appears on screen 
import { useEffect, useState } from "react";

interface HealthResponse {
  status: string;
}

//shows whether the FastApi backend is reachable
export default function BackendStatus(){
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
        setStatus("offline");
      }
    }
    
    checkHealth();
  }, []);

  return <p className="muted">Backend: {status}</p>;
}