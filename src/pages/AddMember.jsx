import { useState, useEffect } from "react";
import BackButton from "../components/BackButton";
import {
  collection,
  addDoc,
  getDocs,
  query,
  where,
  deleteDoc,
  doc,
  updateDoc,
  orderBy,
} from "firebase/firestore";
import { auth, db } from "../firebase/firebase";

export default function Members() {
  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [members, setMembers] = useState([]);
  const [editingId, setEditingId] = useState(null);

  // 👇 fetch members
  const fetchMembers = async () => {
    try {
      const q = query(
        collection(db, "members"),
        where("teamId", "==", auth.currentUser.uid),
        orderBy("createdAt", "asc")
      );

      const snapshot = await getDocs(q);

      const data = snapshot.docs.map((d) => ({
        id: d.id,
        ...d.data(),
      }));

      setMembers(data);
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    fetchMembers();
  }, []);

  // 👇 generate next M ID
  const getNextMemberId = () => {
    if (members.length === 0) return "M1";
    return `M${members.length + 1}`;
  };

  // 👇 add / update
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      if (editingId) {
        await updateDoc(doc(db, "members", editingId), {
          name,
          mobile,
        });

        alert("Member Updated");
        setEditingId(null);
      } else {
        const memberId = getNextMemberId();

        await addDoc(collection(db, "members"), {
          memberId,
          teamId: auth.currentUser.uid,
          name,
          mobile,
          createdAt: new Date(),
        });

        alert(`Member Added: ${memberId}`);
      }

      setName("");
      setMobile("");

      fetchMembers();
    } catch (error) {
      alert(error.message);
    }
  };

  // 👇 edit
  const handleEdit = (member) => {
    setName(member.name);
    setMobile(member.mobile);
    setEditingId(member.id);
  };

  // 👇 delete
  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this member?"
    );

    if (!confirmDelete) return;

    try {
      await deleteDoc(doc(db, "members", id));
      alert("Member Deleted");
      fetchMembers();
    } catch (error) {
      alert(error.message);
    }
  };

  return (
    <div className="container">
      <BackButton />
      <div className="card" style={{ width: "800px" }}>
        <h1>{editingId ? "Edit Member" : "Add Member"}</h1>

        <form onSubmit={handleSubmit}>
          <input
            type="text"
            placeholder="Member Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />

          <input
            type="text"
            placeholder="Mobile Number"
            value={mobile}
            onChange={(e) => setMobile(e.target.value)}
            required
          />

          <button className="btn" type="submit">
            {editingId ? "Update Member" : "Add Member"}
          </button>
        </form>

        <hr style={{ margin: "25px 0" }} />

        <h2>Team Members</h2>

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
            {members.length > 0 ? (
              members.map((member) => (
                <tr key={member.id}>
                  <td>{member.memberId}</td>
                  <td>{member.name}</td>
                  <td>{member.mobile}</td>

                  <td>
                    <button onClick={() => handleEdit(member)}>
                      Edit
                    </button>

                    <button onClick={() => handleDelete(member.id)}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="4">No Members Found</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}