import { useEffect, useState } from "react";
import { db, auth } from "../firebase/firebase";
import BackButton from "../components/BackButton";
import {
  collection,
  addDoc,
  getDocs,
  serverTimestamp,
  query,
  where,
} from "firebase/firestore";
import { useNavigate } from "react-router-dom";

export default function AddEntry() {
  const [date, setDate] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [link, setLink] = useState("");

  const [members, setMembers] = useState([]);
  const [selectedMembers, setSelectedMembers] = useState([]);

  const [loading, setLoading] = useState(false);
  const [openDropdown, setOpenDropdown] = useState(false);

  const navigate = useNavigate();

  // 🔥 fetch members
  useEffect(() => {
    const fetchMembers = async () => {
      const q = query(
        collection(db, "members"),
        where("teamId", "==", auth.currentUser.uid)
      );

      const snap = await getDocs(q);
      setMembers(snap.docs.map((d) => d.data()));
    };

    fetchMembers();
  }, []);

  // 🔥 toggle select
  const toggleMember = (member) => {
    const exists = selectedMembers.find(
      (m) => m.memberId === member.memberId
    );

    if (exists) {
      setSelectedMembers(
        selectedMembers.filter(
          (m) => m.memberId !== member.memberId
        )
      );
    } else {
      setSelectedMembers([...selectedMembers, member]);
    }
  };

  // 🔥 submit
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!date || !title || !description) {
      return alert("Fill required fields");
    }

    try {
      setLoading(true);

      await addDoc(collection(db, "entries"), {
        date,
        title,
        description,
        link: link || "",
        members: selectedMembers,
        teamId: auth.currentUser.uid,
        createdAt: serverTimestamp(),
      });

      navigate("/dashboard");
    } catch (err) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
        <BackButton />
      <div className="card">

        <h2>Add Entry</h2>

        <form onSubmit={handleSubmit}>

          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />

          <input
            type="text"
            placeholder="Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />

          <textarea
            placeholder="Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />

          <input
            type="url"
            placeholder="Link (optional)"
            value={link}
            onChange={(e) => setLink(e.target.value)}
          />

          {/* =========================
              MULTI SELECT DROPDOWN
          ========================= */}

          <h3>Member</h3>

          <div className="dropdown">

            {/* Selected chips */}
            <div
              className="dropdown-box"
              onClick={() => setOpenDropdown(!openDropdown)}
              style={{
                padding: "10px",
                border: "1px solid #ccc",
                borderRadius: "8px",
                cursor: "pointer",
                background: "#fff"
              }}
            >
              {selectedMembers.length === 0
                ? "Select Members"
                : selectedMembers
                    .map((m) => `${m.memberId}`)
                    .join(", ")
              }
            </div>

            {/* Dropdown list */}
            {openDropdown && (
              <div
                style={{
                  border: "1px solid #ddd",
                  borderRadius: "8px",
                  marginTop: "5px",
                  background: "white",
                  maxHeight: "200px",
                  overflowY: "auto",
                }}
              >
                {members.map((m, i) => (
                  <div
                    key={i}
                    onClick={() => toggleMember(m)}
                    style={{
                      padding: "10px",
                      cursor: "pointer",
                      background: selectedMembers.find(
                        (x) => x.memberId === m.memberId
                      )
                        ? "#e0fdfa"
                        : "white",
                    }}
                  >
                    {m.memberId} - {m.name}
                  </div>
                ))}
              </div>
            )}

          </div>

          <button disabled={loading}>
            {loading ? "Saving..." : "Add Entry"}
          </button>

        </form>

      </div>
    </div>
  );
}