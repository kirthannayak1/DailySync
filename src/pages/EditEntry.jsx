import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { db } from "../firebase/firebase";
import BackButton from "../components/BackButton";

export default function EditEntry() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    date: "",
    title: "",
    description: "",
    link: "",
  });

  useEffect(() => {
    const load = async () => {
      const snap = await getDoc(doc(db, "entries", id));
      setForm(snap.data());
    };
    load();
  }, [id]);

  const handleUpdate = async () => {
    await updateDoc(doc(db, "entries", id), form);
    navigate("/dashboard");
  };

  return (
    <div>
        <BackButton />
      <h2>Edit Entry</h2>

      <input
        value={form.date}
        onChange={(e) => setForm({ ...form, date: e.target.value })}
      />

      <input
        value={form.title}
        onChange={(e) => setForm({ ...form, title: e.target.value })}
      />

      <textarea
        value={form.description}
        onChange={(e) =>
          setForm({ ...form, description: e.target.value })
        }
      />

      <input
        value={form.link}
        onChange={(e) => setForm({ ...form, link: e.target.value })}
      />

      <button onClick={handleUpdate}>Update</button>
    </div>
  );
}