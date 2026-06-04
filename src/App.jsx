import { BrowserRouter, Routes, Route } from "react-router-dom";

import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";

import Dashboard from "./pages/Dashboard.jsx";
import AddEntry from "./pages/AddEntry.jsx";
import EditEntry from "./pages/EditEntry.jsx";
import EntryView from "./pages/EntryView.jsx";
import Members from "./pages/Members.jsx";
import AddMember from "./pages/AddMember.jsx";




function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* AUTH */}
        <Route path="/" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* MAIN APP */}
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/add-entry" element={<AddEntry />} />
        <Route path="/edit/:id" element={<EditEntry />} />
        <Route path="/entry/:id" element={<EntryView />} />

        {/* MEMBERS */}
        <Route path="/members" element={<Members />} />
        <Route path="/add-member" element={<AddMember />} />
        

      </Routes>
    </BrowserRouter>
  );
}


export default App;