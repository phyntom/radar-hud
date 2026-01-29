import { useState } from "react";
import "./App.css";
import Radar from "./Radar";

function App() {
  const [count, setCount] = useState(0);

  return (
    <div className="container">
      <Radar />
    </div>
  );
}

export default App;
