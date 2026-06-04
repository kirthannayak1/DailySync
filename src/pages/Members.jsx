import { useState, useEffect } from "react";
import {
  collection,
  addDoc,
  getDocs,
  query,
  where,
  deleteDoc,
  doc,
  onSnapshot,
} from "firebase/firestore";
import BackButton from "../components/BackButton";

import { auth, db } from "../firebase/firebase";


export default function Members() {
  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [email, setEmail] = useState("");

  const [members, setMembers] = useState([]);
  const [editingId, setEditingId] = useState(null);

  const user = auth.currentUser;

  // =========================
  // FETCH MEMBERS (REALTIME)
  // =========================
  useEffect(() => {
    if (!user) return;

    const q = query(
      collection(db, "members"),
      where("teamId", "==", user.uid)
    );

    const unsub = onSnapshot(q, (snap) => {
      setMembers(
        snap.docs.map((d) => ({
          id: d.id,
          ...d.data(),
        }))
      );
    });

    return () => unsub();
  }, [user]);

  // =========================
  // ADD MEMBER
  // =========================
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const memberId =
        members.length === 0 ? "M1" : `M${members.length + 1}`;

      await addDoc(collection(db, "members"), {
        memberId,
        teamId: user.uid,
        name,
        mobile,
        role: "member",
        createdAt: new Date(),
      });

      setName("");
      setMobile("");

      alert("Member Added");
    } catch (err) {
      alert(err.message);
    }
  };

  // =========================
  // INVITE MEMBER (EMAILJS)
  // =========================
  const sendInvite = async () => {
    if (!email) return alert("Enter email first");

    try {
      const token = crypto.randomUUID();

      const inviteLink = `${window.location.origin}/accept-invite?token=${token}`;

      // save invite in firestore
      await addDoc(collection(db, "invites"), {
        email,
        teamId: user.uid,
        token,
        status: "pending",
        createdAt: new Date(),
      });

      // send email via EmailJS
      const sent = await sendInviteEmail(
        email,
        user.displayName || "Team Leader",
        user.email,
        inviteLink
      );

      if (sent) {
        alert("Invite sent successfully!");
        setEmail("");
      } else {
        alert("Email failed to send");
      }
    } catch (err) {
      alert(err.message);
    }
  };

  // =========================
  // DELETE MEMBER
  // =========================
  const handleDelete = async (id) => {
    if (!window.confirm("Delete member?")) return;

    await deleteDoc(doc(db, "members", id));
  };

  return (
    <div className="container">
          <BackButton />
      <div className="card">

        <h2>Team Members</h2>

        {/* ================= ADD MEMBER ================= */}
        <form onSubmit={handleSubmit}>
          <input
            placeholder="Member Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />

          <input
            placeholder="Mobile Number"
            value={mobile}
            onChange={(e) => setMobile(e.target.value)}
            required
          />

          <button type="submit">Add Member</button>
        </form>

        <hr />

       

        

        <hr />

        {/* ================= MEMBER LIST ================= */}
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Mobile</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {members.map((m) => (
              <tr key={m.id}>
                <td>{m.memberId}</td>
                <td>{m.name}</td>
                <td>{m.mobile}</td>
                <td>
                  <button onClick={() => handleDelete(m.id)}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

      </div>
    </div>
  );
}