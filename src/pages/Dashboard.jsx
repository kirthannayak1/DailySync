import { useEffect, useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { signOut } from "firebase/auth";
import { auth, db } from "../firebase/firebase";
import BackButton from "../components/BackButton";

import {
  collection,
  query,
  orderBy,
  onSnapshot,
  deleteDoc,
  doc,
  getDoc
} from "firebase/firestore";

export default function Dashboard() {
  const navigate = useNavigate();

  const [entries, setEntries] = useState([]);
  const [membersList, setMembersList] = useState([]);
  const [filter, setFilter] = useState("ALL");
  const [teamName, setTeamName] = useState("");
const [role, setRole] = useState("");

  const today = new Date().toISOString().split("T")[0];

  // 🔥 logout
  const handleLogout = async () => {
    await signOut(auth);
    navigate("/");
  };

useEffect(() => {
  const fetchTeam = async () => {
    if (!auth.currentUser) return;

    const ref = doc(db, "teams", auth.currentUser.uid);
    const snap = await getDoc(ref);

    if (snap.exists()) {
      setTeamName(snap.data().teamName);
      setRole(snap.data().role);
    }
  };

  fetchTeam();
}, []);

  // 🔥 fetch entries
  useEffect(() => {
    const q = query(collection(db, "entries"), orderBy("date", "desc"));

    const unsub = onSnapshot(q, (snap) => {
      setEntries(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });

    return () => unsub();
  }, []);

  // 🔥 fetch members
  useEffect(() => {
    const q = query(collection(db, "members"));

    const unsub = onSnapshot(q, (snap) => {
      setMembersList(snap.docs.map((d) => d.data()));
    });

    return () => unsub();
  }, []);

  // 🔥 delete entry
  const handleDelete = async (id) => {
    await deleteDoc(doc(db, "entries", id));
  };

  // 🔥 filtered entries
  const filteredEntries =
    filter === "ALL"
      ? entries
      : entries.filter((e) =>
          e.members?.some((m) => m.memberId === filter)
        );

  // 🔥 analytics
  const analytics = useMemo(() => {
    const totalEntries = entries.length;

    const todayEntries = entries.filter(
      (e) => e.date === today
    ).length;

    const map = {};

    entries.forEach((e) => {
      e.members?.forEach((m) => {
        map[m.memberId] = (map[m.memberId] || 0) + 1;
      });
    });

    let topMember = "N/A";
    let max = 0;

    Object.entries(map).forEach(([id, count]) => {
      if (count > max) {
        max = count;
        topMember = id;
      }
    });

    return { totalEntries, todayEntries, topMember };
  }, [entries]);

  return (
    <div className="container">

      {/* NAVBAR */}
      <nav className="navbar">
        <h2>
  DailySync {teamName && `- ${teamName}`} 
  <span style={{ fontSize: "12px", marginLeft: "10px" }}>
    
  </span>
</h2>

        <div className="nav-buttons">
          <button onClick={() => navigate("/add-entry")}>
            + Add Entry
          </button>

          <button onClick={() => navigate("/members")}>
            👥 Members
          </button>

          <button onClick={handleLogout} className="logout">
            Logout
          </button>
        </div>
      </nav>

      {/* ANALYTICS */}
      <div className="analytics-grid">

        <div className="analytics-card">
          <h4>Total Entries</h4>
          <h2>{analytics.totalEntries}</h2>
        </div>

        <div className="analytics-card">
          <h4>Today's Entries</h4>
          <h2>{analytics.todayEntries}</h2>
        </div>

        <div className="analytics-card">
          <h4>Top Member</h4>
          <h2>{analytics.topMember}</h2>
        </div>

      </div>

      {/* FILTER */}
      <div className="card filter-box">
        <h4>Filter by Member</h4>

        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        >
          <option value="ALL">All Members</option>

          {membersList.map((m, i) => (
            <option key={i} value={m.memberId}>
              {m.memberId} - {m.name}
            </option>
          ))}
        </select>
      </div>

      {/* TABLE VIEW */}
      <div className="card table-wrapper desktop-only">
        <table>
          <thead>
            <tr>
              <th>Date</th>
              <th>Members</th>
              <th>Title</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {filteredEntries.map((e) => (
              <tr key={e.id}>
                <td>{e.date}</td>

                <td>
                  {e.members?.map((m, i) => (
                    <div key={i}>
                      {m.memberId} - {m.name}
                    </div>
                  ))}
                </td>

                <td>{e.title}</td>

                <td>
                  <button onClick={() => navigate(`/entry/${e.id}`)}>
                    View
                  </button>

                  <button onClick={() => navigate(`/edit/${e.id}`)}>
                    Edit
                  </button>

                  <button onClick={() => handleDelete(e.id)}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* MOBILE CARDS */}
      <div className="mobile-only card-list">
        {filteredEntries.map((e) => (
          <div key={e.id} className="entry-card">

            <div className="entry-top">
              <strong>{e.title}</strong>
              <span>{e.date}</span>
            </div>

            <p className="member">
              {e.members?.map((m) => m.memberId).join(", ")}
            </p>

            <div className="entry-actions">
              <button onClick={() => navigate(`/entry/${e.id}`)}>
                View
              </button>

              <button onClick={() => navigate(`/edit/${e.id}`)}>
                Edit
              </button>

              <button onClick={() => handleDelete(e.id)}>
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>

    </div>
  );
}