import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { db } from "../firebase/firebase";
import { doc, getDoc } from "firebase/firestore";
import BackButton from "../components/BackButton";
export default function EntryView() {
  const { id } = useParams();
  const [entry, setEntry] = useState(null);

  useEffect(() => {
    const fetchEntry = async () => {
      const ref = doc(db, "entries", id);
      const snap = await getDoc(ref);

      if (snap.exists()) {
        setEntry({ id: snap.id, ...snap.data() });
      }
    };

    fetchEntry();
  }, [id]);

  // 🔥 format timestamp safely
  const formatDateTime = (timestamp) => {
    if (!timestamp) return "N/A";

    const date = timestamp.toDate(); // Firestore timestamp → JS Date

    return date.toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  if (!entry) return <p>Loading...</p>;

  return (
    <div className="container">
        <BackButton />
      <div className="card">

        <h2>{entry.title}</h2>

        {/* 🔥 TIMESTAMP */}
        <p>
          <strong>Created At:</strong>{" "}
          {formatDateTime(entry.createdAt)}
        </p>

        <p>
          <strong>Date:</strong> {entry.date}
        </p>

        <p>
          <strong>Description:</strong> {entry.description}
        </p>

        {entry.link && (
          <p>
            <a href={entry.link} target="_blank">
              Open Link
            </a>
          </p>
        )}

        {/* 🔥 MEMBERS */}
        <h3>Team Members</h3>
       

{entry.members?.length ? (
  entry.members.map((m, i) => (
    <p key={i}>
      {m.memberId} - {m.name}
    </p>
  ))
) : (
  <p>No members assigned</p>
)}

      </div>
    </div>
  );
}